import { useSignIn } from '@clerk/clerk-expo'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { 
  View,
  Text,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from 'react-native'
import {Ionicons} from "@expo/vector-icons"
import { Image } from 'expo-image'
import {COLORS} from "../../constants/colors"
import { authStyles} from "../../assets/styles/auth.styles"
import ForgotPasswordForm from "../../components/auth/ForgotPasswordForm"


const SignInScreen = () => {
  const router = useRouter()
  const {signIn, setActive, isLoaded} = useSignIn()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showForgotPassword, setShowForgotPassword] = useState(false)

  const handleSignIn = async () => {
    if(!email || !password) {
      Alert.alert("Error", "Mohon isi semua kolom")
      return
    }

    if(!isLoaded) return

    setLoading(true)

    try {
      const SignInAttempt = await signIn.create({
        identifier: email,
        password,
      })

      if (SignInAttempt.status === "complete") {
        await setActive({ session: SignInAttempt.createdSessionId})
      } else {
        Alert.alert("Error", "Gagal sign in. Mohon coba lagi.")
        console.error(JSON.stringify(SignInAttempt, null, 2))
      }
    } catch (err) {
      Alert.alert("Error", err.errors?.[0]?.message || "Gagal sign in")
      console.error(JSON.stringify(err, null, 2))
    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={authStyles.container}>
      <KeyboardAvoidingView
      behavior={Platform.OS === "android" ? "padding" : "height"}
      style={authStyles.keyboardView}
      keyboardVerticalOffset={Platform.OS === "android" ? 64 : 0}
      >
        <ScrollView
        contentContainerStyle={authStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        >
          <View style={authStyles.imageContainer}>
            <Image
            source={require("../../assets/images/i1.png")}
            style={authStyles.image}
            contentFit='contain'
            />
          </View>

          <Text style={authStyles.title}>
            {showForgotPassword ? "Lupa Password" : "Selamat datang"}
          </Text>

         {/* FORM CONTAINER */}
          <View style={authStyles.formContainer}>

            {showForgotPassword ? (
              <ForgotPasswordForm
                initialEmail={email}
                onBack={() => setShowForgotPassword(false)}
              />
            ) : (
              <>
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

                {/* PASSWORD INPUT */}
                <View style={authStyles.inputContainer}>
                  <TextInput
                  style={authStyles.textInput}
                  placeholder='Enter Password'
                  placeholderTextColor={COLORS.textLight}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  />
                  <TouchableOpacity
                  style={authStyles.eyeButton}
                  onPress={() => setShowPassword(!showPassword)}
                  >
                    <Ionicons
                    name={showPassword ? "eye-outline" : "eye-off-outline"}
                    size={20}
                    color={COLORS.textLight}
                    />
                  </TouchableOpacity>
                </View>

                {/* FORGOT PASSWORD LINK */}
                <TouchableOpacity
                  style={authStyles.linkContainer}
                  onPress={() => setShowForgotPassword(true)}
                >
                  <Text style={authStyles.link}>Lupa password?</Text>
                </TouchableOpacity>

                <TouchableOpacity
                style={[authStyles.authButton, loading && authStyles.buttonDisabled]}
                onPress={handleSignIn}
                disabled={loading}
                activeOpacity={0.8}
                >
                  <Text style={authStyles.buttonText}>{loading ? "Signing In..." : "Sign In"}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={authStyles.linkContainer}
                  onPress={() => router.push("/(auth)/sign-up")}
                >
                  <Text style={authStyles.linkText}>
                    Don&apos;t have an account? <Text style={authStyles.link}>Sign up</Text>
                  </Text>
                </TouchableOpacity>
              </>
            )}

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  )
}

export default SignInScreen