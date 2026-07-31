import { View, Text, ScrollView, TouchableOpacity, FlatList, RefreshControl } from 'react-native'
import { useEffect, useState } from 'react'
import {useRouter} from "expo-router"
import { MealAPI  } from '../../services/mealAPI'
import {homeStyles} from "../../assets/styles/home.styles"
import {Image, ImageBackground} from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import {COLORS} from "../../constants/colors"
import {Ionicons} from "@expo/vector-icons"
import CategoryFilter from '../../components/CategoryFilter'
import RecipeCard from '../../components/RecipeCard'
import LoadingSpinner from '../../components/LoadingSpinner'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const HomeScreen = () => {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [featuredRecipe, setFeaturedRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);


  const loadData = async () => {
    try {
      setLoading(true)

      const [apiCategories, randomMeals, featuredMeal] = await Promise.all([
        MealAPI .getCategories(),
        MealAPI .getRandomMeals(12),
        MealAPI .getRandomMeal(),
      ]);

      const transformedCategories = apiCategories.map((cat, index) => ({
        id: index + 1,
        name: cat.strCategory,
        image: cat.strCategoryThumb,
        description: cat.strCategoryDescription,
      }))

      setCategories(transformedCategories)

      if (!selectedCategory) setSelectedCategory(transformedCategories[0].name)
        const transformedMeals = randomMeals
      .map((meal) => MealAPI .transformMealData(meal))
      .filter((meal) => meal !== null)

      setRecipes(transformedMeals)

      const transformedFeatured = MealAPI .transformMealData(featuredMeal)
      setFeaturedRecipe(transformedFeatured)
    } catch (error) {
      console.log("Error saat loading data", error)
    } finally {
      setLoading(false)
    }
  }


  const loadCategoryData = async (category) => {
    try {
      const meals = await MealAPI .filterByCategory(category)
      const transformedMeals = meals
      .map((meal) => MealAPI .transformMealData(meal))
      .filter((meal) => meal !== null)
      setRecipes(transformedMeals)
    } catch (error) {
      console.error("Error saat loading kategori data", error)
      setRecipes([])
    }
  }

  const handleCategorySelect = async (category) => {
    setSelectedCategory(category)
    await loadCategoryData(category)
  }

  const onRefresh = async () => {
    setRefreshing(true)
    // await sleep(2000)
    await loadData()
    setRefreshing(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  if (loading && !refreshing) return <LoadingSpinner message="Loading delicions recipes..." />

  return (
    <View style={homeStyles.container}>
      <ScrollView
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
        refreshing={refreshing}
        onRefresh={onRefresh}
        tintColor={COLORS.primary}
        />
      }
      contentContainerStyle={homeStyles.scrollContent}
      >

       {/*  ANIMAL ICONS */}
       <View style={homeStyles.welcomeSection}>
        <Image
        source={require("../../assets/images/lamb.png")}
        style={{
          width: 80,
          height: 80,
        }}
        />
        <Image
        source={require("../../assets/images/chicken.png")}
        style={{
          width: 70,
          height: 70,
        }}
        />
        <Image
        source={require("../../assets/images/cow.png")}
        style={{
          width: 100,
          height: 100,
        }}
        />
       </View>

        {/* FEATURED SECTION */}
        {featuredRecipe && (
          <View style={homeStyles.featuredSection}>
            <TouchableOpacity
              style={homeStyles.featuredCard}
              activeOpacity={0.9}
              onPress={() => router.push(`/recipe/${featuredRecipe.id}`)}
            >
              <ImageBackground
                source={{ uri: featuredRecipe.image }}
                style={homeStyles.featuredImageContainer}
                contentFit="cover"
                transition={500}
              >
                {/* Badge - berdiri sendiri di pojok kiri atas */}
                <View style={homeStyles.featuredBadge}>
                  <Text style={homeStyles.featuredBadgeText}>Featured</Text>
                </View>

                {/* Gradient - hanya menutupi bagian bawah gambar */}
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.85)']}
                  style={homeStyles.featuredGradient}
                >
                  <Text style={homeStyles.featuredTitle} numberOfLines={2}>
                    {featuredRecipe.title}
                  </Text>

                  <View style={homeStyles.featuredMeta}>
                    <View style={homeStyles.metaItem}>
                      <Ionicons name="time-outline" size={16} color={COLORS.white} />
                      <Text style={homeStyles.metaText}>{featuredRecipe.cookTime}</Text>
                    </View>
                    <View style={homeStyles.metaItem}>
                      <Ionicons name="people-outline" size={16} color={COLORS.white} />
                      <Text style={homeStyles.metaText}>{featuredRecipe.servings}</Text>
                    </View>
                    {featuredRecipe.area && (
                      <View style={homeStyles.metaItem}>
                        <Ionicons name="location-outline" size={16} color={COLORS.white} />
                        <Text style={homeStyles.metaText}>{featuredRecipe.area}</Text>
                      </View>
                    )}
                  </View>
                </LinearGradient>
              </ImageBackground>
            </TouchableOpacity>
          </View>
        )}

        {categories.length > 0 && (
          <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={handleCategorySelect}
          />
        )}

        <View style={homeStyles.recipesSection}>
        <View style={homeStyles.sectionHeader}>
          <Text style={homeStyles.sectionTitle}>{selectedCategory}</Text>
        </View>

        {recipes.length > 0 ? (
          <FlatList
          data={recipes}
          renderItem={({ item}) => <RecipeCard recipe={item}/>}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          columnWrapperStyle={homeStyles.row}
          contentContainerStyle={homeStyles.recipesGrid}
          scrollEnabled={false}
          // ListEmptyComponents={}
          />
        ) : (
          <View style={homeStyles.emptyState}>
             <Ionicons name="restaurant-outline" size={64} color={COLORS.textLight} />
             <Text style={homeStyles.emptyTitle}>Tidak ada resep yang ditemukan</Text>
             <Text style={homeStyles.emptyDescription}>Cobalah kategori lain</Text>
            </View>
        )}
        </View>
      </ScrollView>
    </View>
  )
}

export default HomeScreen