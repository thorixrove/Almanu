// Utilitas translate menggunakan MyMemory Translation API (gratis, tanpa API key)
// Docs: https://mymemory.translated.net/doc/spec.php

const MYMEMORY_URL = "https://api.mymemory.translated.net/get"
// Ganti dengan email kamu supaya limit kuota naik dari 5.000 -> 50.000 kata/hari
// (gratis, MyMemory tidak mengirim apapun ke email ini, cuma dipakai untuk identifikasi kuota)
const CONTACT_EMAIL = "thoriqwajo@gmail.com"
const MAX_CHARS_PER_REQUEST = 450 // batas aman, API gratis max 500 karakter

// Decode HTML entity seperti &#xA0; (non-breaking space), &amp;, dll
// yang kadang dikirim balik oleh API terjemahan
const decodeHtmlEntities = (text) => {
  if (!text) return text
  return text
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\u00A0/g, " ") // non-breaking space asli -> spasi biasa
    .replace(/\s+/g, " ")   // rapikan spasi berlebih
    .trim()
}

// Pecah teks panjang jadi beberapa bagian di batas kalimat,
// supaya tiap bagian tetap di bawah limit karakter API
const splitTextIntoChunks = (text, maxLength = MAX_CHARS_PER_REQUEST) => {
  if (text.length <= maxLength) return [text]

  const sentences = text.match(/[^.!?]+[.!?]+|\S+$/g) || [text]
  const chunks = []
  let current = ""

  for (const sentence of sentences) {
    if ((current + sentence).length > maxLength) {
      if (current) chunks.push(current.trim())
      // Kalau satu kalimat aja udah lebih panjang dari limit, potong paksa
      if (sentence.length > maxLength) {
        for (let i = 0; i < sentence.length; i += maxLength) {
          chunks.push(sentence.slice(i, i + maxLength).trim())
        }
        current = ""
      } else {
        current = sentence
      }
    } else {
      current += sentence
    }
  }
  if (current.trim()) chunks.push(current.trim())

  return chunks
}

// Translate satu request ke MyMemory API
const translateChunk = async (text) => {
  try {
    const response = await fetch(
      `${MYMEMORY_URL}?q=${encodeURIComponent(text)}&langpair=en|id&de=${encodeURIComponent(CONTACT_EMAIL)}`
    )
    const data = await response.json()
    const translated = data?.responseData?.translatedText

    // Kalau API balikin pesan error (bukan hasil terjemahan asli), pakai teks asli
    if (!translated || /QUERY LENGTH LIMIT|INVALID|MYMEMORY WARNING/i.test(translated)) {
      return text
    }

    return decodeHtmlEntities(translated)
  } catch (error) {
    console.error("Error saat translate chunk", error)
    return text
  }
}

// Translate satu teks EN -> ID, otomatis dipecah kalau kepanjangan
export const translateToIndonesian = async (text) => {
  if (!text || !text.trim()) return text

  const chunks = splitTextIntoChunks(text)
  const translatedChunks = []

  for (const chunk of chunks) {
    const result = await translateChunk(chunk)
    translatedChunks.push(result)
  }

  return translatedChunks.join(" ")
}

// Translate array teks (ingredients/instructions) sekaligus
export const translateArrayToIndonesian = async (textArray) => {
  const results = []
  for (const text of textArray) {
    const translated = await translateToIndonesian(text)
    results.push(translated)
  }
  return results
}