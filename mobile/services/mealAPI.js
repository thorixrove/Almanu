const BASE_URL = "https://www.themealdb.com/api/json/v1/1";

export const MealAPI = {
    // Pancarian makanan berdasarkan nama
    searchMealsByName: async (query) => {
    try {
        const response = await fetch(`${BASE_URL}/search.php?s=${encodeURIComponent(query)}`)
        const data = await response.json()
        return data.meals || []
    } catch (error) {
        console.error("Erro saat mencari nama makanan", error)
        return []
        }
    },

    // Id makanan yang ingin dicari
    getMealBgId: async (id) => {
        try {
            const response = await fetch(`${BASE_URL}/lookup.php?i=${id}`)
            const data = await response.json()
            return data.meals ? data.meals[0] : null
        } catch (error) {
            console.error("Erro saat mengambil nama menggunakan id", error)
            return null
        }
    },

    //Cari satu hidangan secara acak
    getRandomMeal: async () => {
        try {
            const response = await fetch(`${BASE_URL}/random.php`)
            const data = await response.json()
            return data.meals ? data.meals[0] : null
        } catch (error) {
            console.error("Error saat mengambil nama secara acak: ", error)
            return null
        }
    },

    //Mendapatkan makanan ganda secara acak
    getRandomMeals: async (count = 6) => {
        try {
            const promise = Array(count)
            .fill()
            .map(() => MealAPI.getRandomMeal())
            const meals = await Promise.all(promise)
            return meals.filter((meal) => meal !== null)
        } catch (error) {
            console.error("Error saat mengambil nama secara acak: ", error)
            return []
        }
    },

    // Daftar semua kategori makanan
    getCategories: async () => {
        try {
            const response = await fetch(`${BASE_URL}/categories.php`)
            const data = await response.json()
            return data.categories || []
        } catch (error) {
            console.error("Error saat mengambil kategori:", error)
            return null
        }
    },

    // Pengarsiran berdasarkan komposisi utama
    filterByIngredients: async (ingredients) => {
        try {
            const response = await fetch(`${BASE_URL}/filter.php?i=${encodeURIComponent(ingredient)}`)
            const data = await response.json()
            return data.meals || []
        } catch (error) {
            console.error("Error saat pengarsiran komposisi:", error)
            return []
        }
    },

    // Pengarsiran berdasarkan kategori
    filterByCategory: async (category) => {
        try {
            const response = await fetch(`${BASE_URL}/filter.php?c=${encodeURIComponent(category)}`)
            const data = await response.json()
            return data.meals || []
        } catch (error) {
            console.error("Error saat pengarsiran kategori:", error)
            return []
        }
    },

    // Mengubah TheMealDb data mekanan menjadi format app
    transformMealData: (meal) => {
        if (!meal) return null

        // Extrak komposisi dari meal object
        const ingredients = []
        for (let i = 1; i <= 20; i++) {
            const  ingredient = meal[`strIngredient${i}`]
            const measure = meal[`strMeasure${i}`]
            if (ingredient && ingredient.trim()) {
                const measureText = measure && measure.trim() ? `${measure.trim()} ` : ""
                ingredients.push(`${measureText}${ingredient.trim()}`)
            }
        }

        // extract instructions
        const instructions = meal.strInstructions
        ? meal.strInstructions
            .split(/\r?\n/)
            .map((step) => step.trim())
            .filter((step) => step.length > 0)
            // buang baris yang cuma heading "STEP 1", "Step 2." dst tanpa isi instruksi
            .filter((step) => !/^step\s*\d+\.?$/i.test(step))
        : []

        return{
        id: meal.idMeal,
        title: meal.strMeal,
        description: meal.strInstructions
        ? meal.strInstructions.substring(0, 120) + "..."
        : "Delicious meal from TheMealDB",
        image: meal.strMealThumb,
        cookTime: "30 minutes",
        servings: 4,
        category: meal.strCategory || "Main Course",
        area: meal.strArea,
        ingredients,
        instructions,
        originalData: meal,
        }
    },
}