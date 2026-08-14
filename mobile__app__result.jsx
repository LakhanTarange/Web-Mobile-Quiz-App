import React from "react";
import {View,Text,StyleSheet,Pressable} from "react-native";
import {useLocalSearchParams} from "expo-router";

export default function Result(){
 const p=useLocalSearchParams();
 return <View style={s.wrap}><View style={s.card}><Text style={s.title}>Quiz Completed</Text><Text style={s.score}>{p.percentage}%</Text><Text>Correct: {p.correct}</Text><Text>Wrong: {p.wrong}</Text><Text>Total: {p.total}</Text><Text style={s.note}>Your result has been recorded and the detailed report has been sent to the administrator.</Text></View></View>
}
const s=StyleSheet.create({wrap:{flex:1,justifyContent:"center",padding:20,backgroundColor:"#f3f6fb"},card:{backgroundColor:"#fff",padding:30,borderRadius:18,alignItems:"center"},title:{fontSize:28,fontWeight:"800"},score:{fontSize:64,fontWeight:"900",color:"#2563eb",margin:20},note:{textAlign:"center",marginTop:20,color:"#555"}});
