import { useAuth } from '@clerk/clerk-expo'
import { Redirect, Tabs } from 'expo-router'
import { Ionicons } from "@expo/vector-icons"
import { COLORS } from "../../constants/colors"

const TabsLayout = () => {
  const { isSignedIn, isLoaded } = useAuth()

  if (!isLoaded) return null

  if (!isSignedIn) return <Redirect href={"/(auth)/sign-in"} />

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textLight,
        tabBarStyle: {
          borderTopLeftRadius: 40,
          borderTopRightRadius: 40,
          borderBottomLeftRadius: 40,
          borderBottomRightRadius: 40,
          marginHorizontal: 24,
          height: 65,
          position: "absolute",
          bottom: 45,
          backgroundColor: "white",
          shadowColor: "#1a1a1a",
          shadowOffset: { width: 5, height: 5 },
          shadowOpacity: 0.1,
          shadowRadius: 3,
          elevation: 2,
          borderTopWidth: 0,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
        tabBarItemStyle: {
          borderRadius: 22,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Resep",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="restaurant" size={size ?? 18} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: "Pencarian",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="search" size={size ?? 18} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: "Favorites",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="heart" size={size ?? 18} color={color} />
          ),
        }}
      />
    </Tabs>
  )
}

export default TabsLayout