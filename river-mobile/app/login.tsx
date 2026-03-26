import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

const BASE_URL = "https://swdriverapi.onrender.com/api/v1";

export default function LoginPage() {

  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [loading,setLoading] = useState(false);

  const onLogin = async () => {

    try{

      setLoading(true);

      console.log("📤 LOGIN REQUEST:",{
        email,
        password
      });

      const res = await fetch(`${BASE_URL}/auth/login`,{
        method:"POST",
        headers:{
          "Content-Type":"application/json"
        },
        body:JSON.stringify({
          email,
          password
        })
      });

      console.log("📥 LOGIN STATUS:",res.status);

      const raw = await res.text();

      console.log("📥 RAW RESPONSE:", raw);

      let data;

      try{
        data = JSON.parse(raw);
      }catch{
        data = { message: raw };
      }

      console.log("📥 PARSED DATA:", data);

      if(!res.ok){
        throw new Error(
          data?.message === "Bad credentials"
            ? "Email hoặc mật khẩu không đúng"
            : data?.message || "Login failed"
        );
      }

      // ===== TOKEN =====
      const token =
        data?.token ||
        data?.data?.token;

      if(!token){
        throw new Error("Token not found");
      }

      await AsyncStorage.setItem("token", token);

      console.log("✅ TOKEN SAVED");

      // ===== FULL NAME =====
      const fullName =
        data?.fullName ||
        data?.data?.fullName ||
        data?.user?.fullName ||
        email; // fallback

      await AsyncStorage.setItem("fullName", fullName);

      console.log("✅ FULLNAME SAVED:", fullName);

      // ===== EMAIL =====
      await AsyncStorage.setItem("userEmail", email);

      Alert.alert("Success","Login successful");

      router.replace("/");

    }catch(error:any){

      console.log("🔥 LOGIN ERROR:",error);

      Alert.alert("Error", error.message || "Login failed");

    }finally{

      setLoading(false);

    }

  };

  return(
    <View style={styles.container}>

      <Text style={styles.title}>Login to Your Account</Text>

      <TextInput
        placeholder="Enter your email"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />

      <TextInput
        placeholder="Enter your password"
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity
        style={styles.loginButton}
        onPress={onLogin}
        disabled={loading}
      >
        <Text style={styles.loginText}>
          {loading ? "Loading..." : "Login"}
        </Text>
      </TouchableOpacity>

      <View style={styles.bottom}>
        <Text>Don't have an account?</Text>

        <TouchableOpacity
          onPress={()=>router.push("/register")}
        >
          <Text style={styles.register}>
            Register now
          </Text>
        </TouchableOpacity>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  container:{
    flex:1,
    justifyContent:"center",
    padding:25,
    backgroundColor:"#fff"
  },

  title:{
    fontSize:22,
    fontWeight:"700",
    marginBottom:30,
    textAlign:"center"
  },

  input:{
    borderWidth:1,
    borderColor:"#ddd",
    borderRadius:8,
    padding:12,
    marginBottom:15
  },

  loginButton:{
    backgroundColor:"#2563EB",
    padding:14,
    borderRadius:8,
    alignItems:"center",
    marginTop:10
  },

  loginText:{
    color:"#fff",
    fontWeight:"600",
    fontSize:16
  },

  bottom:{
    flexDirection:"row",
    justifyContent:"center",
    marginTop:20
  },

  register:{
    color:"#2563EB",
    marginLeft:5,
    fontWeight:"600"
  }

});