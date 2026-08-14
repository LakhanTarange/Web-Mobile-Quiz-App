import React,{useEffect,useState} from "react";
import {View,Text,Pressable,StyleSheet,Alert,ScrollView} from "react-native";
import {useLocalSearchParams,router} from "expo-router";

const API=process.env.EXPO_PUBLIC_API_URL||"http://localhost:5000/api";
async function call(path,token,options={}){const r=await fetch(API+path,{...options,headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`}});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.message||"Request failed");return d}

export default function Quiz(){
 const {token,name}=useLocalSearchParams(); const [qs,setQs]=useState([]);const [ans,setAns]=useState({});const [i,setI]=useState(0);const [loading,setLoading]=useState(true);
 useEffect(()=>{call("/quiz/questions",token).then(setQs).catch(e=>Alert.alert("Quiz",e.message)).finally(()=>setLoading(false))},[]);
 const submit=async()=>{if(Object.keys(ans).length!==qs.length)return Alert.alert("Incomplete","Please answer every question.");try{const d=await call("/quiz/submit",token,{method:"POST",body:JSON.stringify({answers:Object.entries(ans).map(([questionId,answer])=>({questionId,answer}))})});router.replace({pathname:"/result",params:{percentage:d.result.percentage,correct:d.result.correct,wrong:d.result.wrong,total:d.result.totalQuestions}})}catch(e){Alert.alert("Submit",e.message)}};
 if(loading)return <View style={s.center}><Text>Loading quiz...</Text></View>; if(!qs.length)return <View style={s.center}><Text>No questions configured.</Text></View>;
 const q=qs[i]; return <ScrollView contentContainerStyle={s.wrap}><Text style={s.progress}>Question {i+1} of {qs.length}</Text><Text style={s.q}>{q.question}</Text>{Object.entries(q.options).map(([k,v])=><Pressable key={k} onPress={()=>setAns({...ans,[q._id]:k})} style={[s.opt,ans[q._id]===k&&s.sel]}><Text><Text style={{fontWeight:"800"}}>{k}. </Text>{v}</Text></Pressable>)}<View style={s.nav}>{i>0&&<Pressable style={s.gray} onPress={()=>setI(i-1)}><Text>Previous</Text></Pressable>}{i<qs.length-1?<Pressable style={s.button} onPress={()=>setI(i+1)}><Text style={s.white}>Next</Text></Pressable>:<Pressable style={s.button} onPress={submit}><Text style={s.white}>Submit Quiz</Text></Pressable>}</View></ScrollView>
}
const s=StyleSheet.create({wrap:{padding:20,backgroundColor:"#f3f6fb",flexGrow:1},center:{flex:1,justifyContent:"center",alignItems:"center"},progress:{fontWeight:"700",marginBottom:20},q:{fontSize:22,fontWeight:"800",marginBottom:20},opt:{padding:16,borderWidth:1,borderColor:"#d7deea",borderRadius:10,backgroundColor:"#fff",marginBottom:12},sel:{borderColor:"#2563eb",backgroundColor:"#eff6ff"},nav:{flexDirection:"row",justifyContent:"space-between",marginTop:20},button:{backgroundColor:"#2563eb",padding:14,borderRadius:10},gray:{backgroundColor:"#e5e7eb",padding:14,borderRadius:10},white:{color:"#fff",fontWeight:"700"}});
