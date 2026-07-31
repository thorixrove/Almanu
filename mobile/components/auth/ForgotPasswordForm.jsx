import { useSignIn } from '@clerk/clerk-expo'
import { useState } from 'react'
import { View, Text, Alert, TextInput, TouchableOpacity } from 'react-native'
import { Ionicons } from "@expo/vector-icons"
import { COLORS } from "../../constants/colors"
import { authStyles } from "../../assets/styles/auth.styles"

export default function ForgotPasswordForm({ initialEmail = "", onBack }) {
  const { signIn, setActive, isLoaded } = useSignIn()

  const [step, setStep] = useState("requestReset") // "requestReset" | "resetPassword"
  const [email, setEmail] = useState(initialEmail)
  const [resetCode, setResetCode] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  // Tahap 1: kirim kode reset password ke email
  const handleRequestReset = async () => {
    if (!email) {
      Alert.alert("Error", "Mohon isi email terlebih dahulu")
      return
    }

    if (!isLoaded) return

    setLoading(true)

    try {
      await signIn.create({
        strategy: "reset_password_email_code",
        identifier: email,
      })
      Alert.alert("Berhasil", "Kode reset password telah dikirim ke email kamu.")
      setStep("resetPassword")
    } catch (err) {
      Alert.alert("Error", err.errors?.[0]?.message || "Gagal mengirim kode reset")
      console.error(JSON.stringify(err, null, 2))
    } finally {
      setLoading(false)
    }
  }

  // Tahap 2: verifikasi kode + set password baru
  const handleResetPassword = async () => {
    if (!resetCode || !newPassword) {
      Alert.alert("Error", "Mohon isi kode dan password baru")
      return
    }

    if (!isLoaded) return

    setLoading(true)

    try {
      const attempt = await signIn.attemptFirstFactor({
        strategy: "reset_password_email_code",
        code: resetCode,
        password: newPassword,
      })

      if (attempt.status === "complete") {
        await setActive({ session: attempt.createdSessionId })
        Alert.alert("Berhasil", "Password berhasil diubah. Kamu sudah login.")
      } else {
        Alert.alert("Error", "Gagal reset password. Mohon coba lagi.")
        console.error(JSON.stringify(attempt, null, 2))
      }
    } catch (err) {
      Alert.alert("Error", err.errors?.[0]?.message || "Kode salah atau kadaluarsa")
      console.error(JSON.stringify(err, null, 2))
    } finally {
      setLoading(false)
    }
  }

  if (step === "requestReset") {
    return (
      <>
        <Text style={authStyles.subtitle}>
          Masukkan email kamu, kami akan kirim kode reset password.
        </Text>

        <View style={authStyles.inputContainer}>
          <TextInput
            style={authStyles.textInput}
            placeholder="Enter email"
            placeholderTextColor={COLORS.textLight}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <TouchableOpacity
          style={[authStyles.authButton, loading && authStyles.buttonDisabled]}
          onPress={handleRequestReset}
          disabled={loading}
          activeOpacity={0.8}
        >
          <Text style={authStyles.buttonText}>
            {loading ? "Mengirim..." : "Kirim Kode Reset"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={authStyles.linkContainer} onPress={onBack}>
          <Text style={authStyles.linkText}>
            <Text style={authStyles.link}>Kembali ke Sign In</Text>
          </Text>
        </TouchableOpacity>
      </>
    )
  }

  return (
    <>
      <Text style={authStyles.subtitle}>
        Masukkan kode yang dikirim ke {email} dan password baru kamu.
      </Text>

      <View style={authStyles.inputContainer}>
        <TextInput
          style={authStyles.textInput}
          placeholder="Masukkan kode reset"
          placeholderTextColor={COLORS.textLight}
          value={resetCode}
          onChangeText={setResetCode}
          keyboardType="number-pad"
          autoCapitalize="none"
        />
      </View>

      <View style={authStyles.inputContainer}>
        <TextInput
          style={authStyles.textInput}
          placeholder="Password baru"
          placeholderTextColor={COLORS.textLight}
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry={!showNewPassword}
          autoCapitalize="none"
        />
        <TouchableOpacity
          style={authStyles.eyeButton}
          onPress={() => setShowNewPassword(!showNewPassword)}
        >
          <Ionicons
            name={showNewPassword ? "eye-outline" : "eye-off-outline"}
            size={20}
            color={COLORS.textLight}
          />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[authStyles.authButton, loading && authStyles.buttonDisabled]}
        onPress={handleResetPassword}
        disabled={loading}
        activeOpacity={0.8}
      >
        <Text style={authStyles.buttonText}>
          {loading ? "Memproses..." : "Reset Password"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={authStyles.linkContainer}
        onPress={handleRequestReset}
        disabled={loading}
      >
        <Text style={authStyles.linkText}>
          Tidak dapat kode? <Text style={authStyles.link}>Kirim ulang</Text>
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={authStyles.linkContainer} onPress={onBack}>
        <Text style={authStyles.linkText}>
          <Text style={authStyles.link}>Kembali ke Sign In</Text>
        </Text>
      </TouchableOpacity>
    </>
  )
}