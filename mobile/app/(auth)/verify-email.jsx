import { useSignUp } from "@clerk/clerk-expo"
import { useState } from "react"
import { 
  View,
  Text,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from "react-native"
import { authStyles } from "../../assets/styles/auth.styles"
import { Image } from "expo-image"
import { COLORS } from "../../constants/colors"


const VerifyEmail = ({ email, onBack}) => {
  const {isLoaded, signUp, setActive} = useSignUp()
  const [code, setCode] = useState("")
  const [loading, setLoading] = useState(false)

  const handleVerification = async () => {
    if(!isLoaded) return

    setLoading(true)
    try {
      const signUpAttempt = await signUp.attemptEmailAddressVerification({code})

      if (signUpAttempt.status === "complete"){
        await setActive({ session: signUpAttempt.createdSessionId})
      } else {
        Alert.alert("Error", "Verifikasi gagal. Mohon coba lagi.")
        console.error(JSON.stringify(signUpAttempt, null, 2))
      }
    } catch (err) {
      Alert.alert("Error", err.errors?.[0]?.message || "Verifikasi gagal.");
      console.error(JSON.stringify(err, null, 2));
    } finally {
      setLoading(false);
    }
  };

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
          {/* Image Container */}
          <View style={authStyles.imageContainer}>
            <Image
            source={require("../../assets/images/i3.png")}
            style={authStyles.image}
            contentFit="contain"
            />
          </View>

           {/* Title */}
           <Text style={authStyles.title}>Verify Your Email</Text>
           <Text style={authStyles.subtitle}>Kami&apos; mengirimkan verifikasi code ke {email}</Text>

           <View style={authStyles.formContainer}>
             {/* Verification Code Input */}
             <View style={authStyles.inputContainer}>
              <TextInput
              style={authStyles.textInput}
              placeholder="Masukkan verifikasi code"
              placeholderTextColor={COLORS.textLight}
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              autoCapitalize="none"
              />
             </View>

             {/* Verify Button */}
             <TouchableOpacity
             style={[authStyles.authButton, loading && authStyles.buttonDisabled]}
             onPress={handleVerification}
             disabled={loading}
             activeOpacity={0.8}
             >
              <Text style={authStyles.buttonText}>{loading ? "Verifying..." : "Verify Email"}</Text>
             </TouchableOpacity>

             {/* Back to Sign Up */}
             <TouchableOpacity style={authStyles.linkContainer} onPress={onBack}>
              <Text style={authStyles.linkText}>
                   <Text style={authStyles.link}>Back to Sign Up</Text>
              </Text>
             </TouchableOpacity>
           </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  )
}

export default VerifyEmail