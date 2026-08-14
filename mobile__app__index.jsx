import React,{useState} from "react";
import {View,Text,TextInput,Pressable,StyleSheet,Alert,ScrollView} from "react-native";
import {useRouter} from "expo-router";

const API=process.env.EXPO_PUBLIC_API_URL||"http://localhost:5000/api";
const call=async(path,options={})=>{const r=await fetch(API+path,{...options,headers:{"Content-Type":"application/json",...(options.headers||{})}});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.message||"Request failed");return d};

export default function Login(){
 const router=useRouter(); const [register,setRegister]=useState(false); const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
 const submit=async()=>{try{const d=await call(register?"/auth/register":"/auth/login",{method:"POST",body:JSON.stringify(register?{name,email,password}:{email,password})});router.push({pathname:"/quiz",params:{token:d.token,name:d.user.name}})}catch(e){Alert.alert("Error",e.message)}};
 return <ScrollView contentContainerStyle={s.wrap}><View style={s.card}><Text style={s.title}>{register?"Create Account":"Student Login"}</Text>{register&&<TextInput style={s.input} placeholder="Full name" value={name} onChangeText={setName}/>}<TextInput style={s.input} placeholder="Email" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail}/><TextInput style={s.input} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword}/><Pressable style={s.button} onPress={submit}><Text style={s.buttonText}>{register?"Create Account":"Login"}</Text></Pressable><Pressable onPress={()=>setRegister(!register)}><Text style={s.link}>{register?"Already registered? Login":"New student? Create account"}</Text></Pressable></View></ScrollView>
}
const s=StyleSheet.create({wrap:{flexGrow:1,justifyContent:"center",padding:20,backgroundColor:"#f3f6fb"},card:{backgroundColor:"#fff",padding:24,borderRadius:18},title:{fontSize:28,fontWeight:"800",marginBottom:20},input:{borderWidth:1,borderColor:"#d7deea",padding:13,borderRadius:10,marginBottom:12,fontSize:16},button:{backgroundColor:"#2563eb",padding:14,borderRadius:10,alignItems:"center"},buttonText:{color:"#fff",fontWeight:"700"},link:{color:"#2563eb",textAlign:"center",marginTop:18}});
