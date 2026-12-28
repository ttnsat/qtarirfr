import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { C } from "@/components/rail-ui";
import { STATIONS, isTripOperating, parseTime } from "@/lib/schedule";

const PTS = [[88,2],[96,16],[76,22],[64,27],[51,36],[39,50],[28,61],[19,74],[14,83],[5,96]];
export function Simulator({trips,holidays}:any){
 const [now,setNow]=useState(new Date());
 const [w,setW]=useState(340);
 useEffect(()=>{const t=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(t)},[]);
 const H=540, nowSec=now.getHours()*3600+now.getMinutes()*60+now.getSeconds();
 const xy=(i:number)=>[PTS[i][0]/100*w, PTS[i][1]/100*H];
 const trains=trips.filter((t:any)=>isTripOperating(t,now,holidays)).map((t:any)=>{
   const secs=t.times.map((x:string)=>{const m=parseTime(x);return m==null?null:m*60});
   if(secs[0]==null||secs[9]==null||nowSec<secs[0]||nowSec>secs[9])return null;
   let k=0; while(k<8 && secs[k+1]!=null && nowSec>secs[k+1])k++;
   const a=secs[k],b=secs[k+1]; if(a==null||b==null||b<=a)return null;
   const f=Math.min(1,Math.max(0,(nowSec-a)/(b-a)));
   const si=t.direction==="to-gobaa"?k:9-k, ei=t.direction==="to-gobaa"?k+1:8-k;
   const [x1,y1]=xy(si),[x2,y2]=xy(ei);
   return {id:t.id,num:t.trainNumber,dir:t.direction,x:x1+(x2-x1)*f,y:y1+(y2-y1)*f,next:STATIONS[ei].ar,mins:Math.max(0,Math.ceil((b-nowSec)/60))};
 }).filter(Boolean);
 return(<View style={{backgroundColor:"#EDF1F4",borderWidth:1,borderColor:C.border,borderRadius:16,padding:10,marginBottom:12}}>
  <Text style={{color:C.navy,fontSize:16,fontWeight:"900",textAlign:"right"}}>القطارات في السكة توّا</Text>
  <Text style={{color:C.muted,fontSize:11,textAlign:"right",marginBottom:4}}>أزرق مائل للرمادي: تونس ← القباعة · أبيض مائل للرمادي: القباعة ← تونس</Text>
  <View onLayout={e=>setW(e.nativeEvent.layout.width)} style={{height:H,position:"relative"}}>
   {PTS.slice(0,9).map((_,i)=>{const [x1,y1]=xy(i),[x2,y2]=xy(i+1);const len=Math.hypot(x2-x1,y2-y1);const ang=Math.atan2(y2-y1,x2-x1)*180/Math.PI;
     return(<View key={"seg"+i} style={{position:"absolute",left:x1,top:y1-3,width:len,height:6,borderRadius:3,backgroundColor:"#2E7CD6",transform:[{rotate:ang+"deg"}],transformOrigin:"left center"}}/>)})}
   {STATIONS.map((st:any,i:number)=>{const [x,y]=xy(i);const right=x>w*0.55;
     return(<View key={st.id} style={{position:"absolute",left:x-7,top:y-7,width:14,height:14,borderRadius:7,backgroundColor:"#fff",borderWidth:2,borderColor:"#2E7CD6"}}>
       <Text style={{position:"absolute",top:-3,width:92,fontSize:11,fontWeight:"900",color:C.navy,textAlign:right?"right":"left",...(right?{right:18}:{left:18})}}>{st.ar}</Text></View>)})}
   {trains.map((t:any)=>(<View key={t.id} style={{position:"absolute",left:t.x-17,top:t.y-17,alignItems:"center"}}>
     <View style={{width:34,height:34,borderRadius:17,alignItems:"center",justifyContent:"center",backgroundColor:t.dir==="to-gobaa"?"#6B7F94":"#E9EBEC",borderWidth:2,borderColor:t.dir==="to-gobaa"?"#42566B":"#8A9299"}}>
       <MaterialCommunityIcons name="train" size={20} color={t.dir==="to-gobaa"?"#fff":"#4A5560"}/></View>
     <Text style={{fontSize:10,fontWeight:"900",color:C.navy,backgroundColor:"rgba(255,255,255,0.88)",borderRadius:6,paddingHorizontal:4,marginTop:2}}>{t.num} · {t.next} {t.mins}د</Text></View>))}
   {trains.length===0?<Text style={{position:"absolute",top:H/2,alignSelf:"center",color:C.muted,fontWeight:"800"}}>ما فما حتى قطار في السكة توّا</Text>:null}
  </View></View>);
}
