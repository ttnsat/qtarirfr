
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useMemo, useState } from "react";
import { Alert, Image, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { C, LogoMark, SectionHeading } from "@/components/rail-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useScheduleStore } from "@/lib/local-store";
import { STATIONS, isHolidayOrSunday, isTripOperating, parseTime, shortDateLabel, type Direction } from "@/lib/schedule";

type Ticket={id:string;date:string;month:string;direction:Direction;station:string;train:string;price:number;image:string};
const KEY="qtarirfr:tickets:v1";

const PTS = [[88,2],[96,16],[76,22],[64,27],[51,36],[39,50],[28,61],[19,74],[14,83],[5,96]];
function Simulator({trips,holidays}:any){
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

export default function HomeScreen(){
 const {schedule,holidays,ready}=useScheduleStore();
 const [direction,setDirection]=useState<Direction>("to-gobaa");
 const [station,setStation]=useState(0);
 const [now,setNow]=useState(new Date());
 const [tickets,setTickets]=useState<Ticket[]>([]);
 const [prices,setPrices]=useState<Record<string,string>>({});
 useEffect(()=>{const t=setInterval(()=>setNow(new Date()),30000);AsyncStorage.getItem(KEY).then(v=>{if(v)try{setTickets(JSON.parse(v))}catch{}});return()=>clearInterval(t)},[]);
 const holiday=isHolidayOrSunday(now,holidays);
 const nowMin=now.getHours()*60+now.getMinutes();
 const rows=useMemo(()=>{if(!ready)return[];return schedule.trips.filter(t=>t.direction===direction).map(trip=>{
   const idx=direction==="to-gobaa"?station:9-station;
   const time=trip.times[idx]||""; const mins=parseTime(time)??9999;
   const endIdx=direction==="to-gobaa"?9:0; const endMins=parseTime(trip.times[endIdx]||"")??mins;
   return {trip,time,mins,operating:isTripOperating(trip,now,holidays),duration:Math.abs(endMins-mins),endTime:trip.times[endIdx]||""};
 }).sort((a,b)=>a.mins-b.mins)},[ready,schedule,direction,station,now,holidays]);
 const nextId=rows.find(r=>r.operating&&r.mins>=nowMin)?.trip.id;
 async function saveTicket(row:any,fromCamera:boolean){
   const perm=fromCamera?await ImagePicker.requestCameraPermissionsAsync():await ImagePicker.requestMediaLibraryPermissionsAsync();
   if(!perm.granted){Alert.alert("الإذن لازم","اسمح بالكاميرا ولا التصاور باش تخزن التذكرة");return}
   const res=fromCamera?await ImagePicker.launchCameraAsync({base64:true,quality:0.45}):await ImagePicker.launchImageLibraryAsync({base64:true,quality:0.45,mediaTypes:["images"]});
   if(res.canceled||!res.assets[0]?.base64)return;
   const d=new Date();const rec:Ticket={id:String(Date.now()),date:d.toISOString().slice(0,10),month:d.toISOString().slice(0,7),direction,station:STATIONS[station].ar,train:row.trip.trainNumber,price:parseFloat((prices[row.trip.id]||"0").replace(",","."))||0,image:"data:image/jpeg;base64,"+res.assets[0].base64};
   const next=[rec,...tickets];setTickets(next);await AsyncStorage.setItem(KEY,JSON.stringify(next));Alert.alert("تخزنت","تصويرة التذكرة تخزنت في التلفون");
 }
 const total=tickets.reduce((s,t)=>s+(t.price||0),0);
 const byMonth=Object.entries(tickets.reduce((a:any,t)=>{a[t.month]=(a[t.month]||0)+1;return a},{}));
 const byDir=tickets.filter(t=>t.direction==="to-gobaa").length;
 return(<ScreenContainer containerClassName="bg-[#F6F3ED]" safeAreaClassName="bg-[#F6F3ED]" edges={["top","left","right"]}><StatusBar style="dark"/>
 <ScrollView contentContainerStyle={{paddingHorizontal:14,paddingBottom:30,direction:"rtl"}} showsVerticalScrollIndicator={false}>
  <View style={{paddingTop:12,paddingBottom:12,flexDirection:"row-reverse",alignItems:"center",justifyContent:"space-between"}}>
   <View style={{flexDirection:"row-reverse",alignItems:"center",gap:10}}><LogoMark small/><View><Text style={{color:C.navy,fontSize:22,fontWeight:"900",textAlign:"right"}}>قطاري</Text><Text style={{color:C.muted,fontSize:11,textAlign:"right"}}>RFR تونس · بلا انترنت</Text></View></View>
   <Text style={{color:C.navy,fontSize:20,fontWeight:"900"}}>{String(now.getHours()).padStart(2,"0")}:{String(now.getMinutes()).padStart(2,"0")}</Text></View>
  <Text style={{color:C.muted,fontSize:12,textAlign:"right",marginBottom:10}}>{shortDateLabel(now)}{holiday?" · الأحد / عطلة":""}</Text>
  <View style={{flexDirection:"row-reverse",backgroundColor:C.white,borderWidth:1,borderColor:C.border,borderRadius:12,padding:4,marginBottom:10}}>
   {(["to-gobaa","to-tunis"] as Direction[]).map(d=><Pressable key={d} onPress={()=>{setDirection(d);setStation(d==="to-gobaa"?0:9)}} style={{flex:1,paddingVertical:10,borderRadius:9,alignItems:"center",backgroundColor:direction===d?C.teal:C.white}}><Text style={{color:direction===d?C.white:C.muted,fontWeight:"900",fontSize:13}}>{d==="to-gobaa"?"تونس ← القباعة":"القباعة ← تونس"}</Text></Pressable>)}
  </View>
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{flexDirection:"row-reverse",gap:7,paddingBottom:12}}>
   {STATIONS.map((s,i)=><Pressable key={s.id} onPress={()=>setStation(i)} style={{paddingHorizontal:12,paddingVertical:8,borderRadius:20,backgroundColor:station===i?C.navy:C.white,borderWidth:1,borderColor:C.border}}><Text style={{color:station===i?C.white:C.ink,fontWeight:"800",fontSize:12}}>{s.ar}</Text></Pressable>)}
  </ScrollView>
  {ready?<Simulator trips={schedule.trips} holidays={holidays}/>:null}
  <SectionHeading title="الجدول الكامل" detail={`${rows.length} رحلة · ${STATIONS[station].ar}`}/>
  {rows.map(row=>{const past=row.operating&&row.mins<nowMin;const isNext=row.trip.id===nextId;const ticket=tickets.find(t=>t.train===row.trip.trainNumber&&t.date===now.toISOString().slice(0,10));
   return(<View key={row.trip.id} style={{backgroundColor:isNext?"#DDF2EE":past?"#E7E7E7":C.white,opacity:row.operating?1:0.35,borderRadius:14,padding:11,borderWidth:isNext?2:1,borderColor:isNext?C.teal:C.border,marginBottom:8}}>
    <View style={{flexDirection:"row-reverse",justifyContent:"space-between",alignItems:"center"}}>
     <View style={{alignItems:"flex-end"}}><Text style={{color:C.ink,fontSize:15,fontWeight:"900"}}>قطار {row.trip.trainNumber}{isNext?" · الجاي":""}{past?" · خرج":""}</Text>
     <Text style={{color:C.muted,fontSize:11,marginTop:2}}>{row.trip.serviceCode==="-"?"كل يوم":row.trip.serviceCode==="A"?"غير مبرمج في العطل":"الأحد والعطل فقط"}</Text></View>
     <View style={{alignItems:"flex-start"}}><Text style={{color:C.navy,fontSize:24,fontWeight:"900"}}>{row.time}</Text><Text style={{color:C.muted,fontSize:11}}>الوصول {row.endTime} · المدة {row.duration} دقيقة</Text></View></View>
    <View style={{flexDirection:"row-reverse",gap:7,marginTop:9,alignItems:"center"}}>
     <TextInput value={prices[row.trip.id]||""} onChangeText={v=>setPrices(p=>({...p,[row.trip.id]:v}))} placeholder="الثمن" keyboardType="decimal-pad" style={{width:72,backgroundColor:C.white,borderWidth:1,borderColor:C.border,borderRadius:9,paddingHorizontal:8,paddingVertical:7,textAlign:"right"}}/>
     <Pressable onPress={()=>saveTicket(row,true)} style={{flexDirection:"row-reverse",gap:5,alignItems:"center",backgroundColor:C.navy,borderRadius:9,paddingHorizontal:10,paddingVertical:8}}><MaterialCommunityIcons name="camera" size={16} color="#fff"/><Text style={{color:"#fff",fontSize:12,fontWeight:"800"}}>صور التذكرة</Text></Pressable>
     <Pressable onPress={()=>saveTicket(row,false)} style={{flexDirection:"row-reverse",gap:5,alignItems:"center",backgroundColor:C.white,borderWidth:1,borderColor:C.border,borderRadius:9,paddingHorizontal:10,paddingVertical:8}}><MaterialCommunityIcons name="image" size={16} color={C.teal}/><Text style={{color:C.ink,fontSize:12,fontWeight:"800"}}>من التصاور</Text></Pressable>
     {ticket?<Image source={{uri:ticket.image}} style={{width:44,height:44,borderRadius:8}}/>:null}
    </View></View>)})}
  <SectionHeading title="إحصائيات التذاكر" detail={`${tickets.length} تذكرة`}/>
  <View style={{backgroundColor:C.white,borderRadius:14,padding:13,borderWidth:1,borderColor:C.border,gap:6}}>
   <Text style={{textAlign:"right",color:C.ink}}>المجموع: {total.toFixed(3)} دينار</Text>
   <Text style={{textAlign:"right",color:C.ink}}>تونس ← القباعة: {byDir} · القباعة ← تونس: {tickets.length-byDir}</Text>
   {byMonth.map(([m,n]:any)=><Text key={m} style={{textAlign:"right",color:C.muted}}>{m}: {n} تذكرة</Text>)}
   {tickets.slice(0,10).map(t=><View key={t.id} style={{flexDirection:"row-reverse",gap:9,alignItems:"center"}}><Image source={{uri:t.image}} style={{width:52,height:52,borderRadius:9}}/><Text style={{color:C.ink,fontSize:12,textAlign:"right"}}>{t.date} · قطار {t.train} · {t.station}{t.price?` · ${t.price} دينار`:""}</Text></View>)}
  </View>
  <Text style={{textAlign:"center",color:C.muted,fontSize:12,marginTop:18}}>Product by Tarek Ayari</Text>
 </ScrollView></ScreenContainer>);
}
