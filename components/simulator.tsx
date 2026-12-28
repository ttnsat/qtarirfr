import React,{useEffect,useMemo,useState} from "react";
import {View,Text,useWindowDimensions} from "react-native";
import {isTripOperating} from "@/lib/schedule";
const ST=["تونس","السيدة المنوبية","الملاسين","الروضة","باردو","البرطال","منوبة","حي البرتقال","القباعة","القباعة المدينة"];
const mins=(s:string)=>{const[a,b]=s.split(":").map(Number);return a*60+b};
export default function Simulator({trips=[],holidays=[]}:any){
 const{width,height}=useWindowDimensions();
 const[now,setNow]=useState(new Date());
 useEffect(()=>{const id=setInterval(()=>setNow(new Date()),15000);return()=>clearInterval(id)},[]);
 const trains=useMemo(()=>{
  const t=now.getHours()*60+now.getMinutes()+now.getSeconds()/60;
  const out:any[]=[];
  for(const tr of trips){
   if(!isTripOperating(tr,now,holidays))continue;
   const toTunis=tr.direction==="to-tunis";
   // Reverse the whole route for Tunis-bound trains so time always increases.
   const route=toTunis?[...tr.times].reverse():tr.times;
   const stops=route.map((value:string,i:number)=>({m:mins(value),idx:toTunis?9-i:i}));
   if(t<stops[0].m||t>stops[9].m)continue;
   let pos=stops[0].idx,status="",stopped=false;
   const atStop=stops.find(stop=>t>=stop.m&&t<stop.m+1);
   if(atStop){
    pos=atStop.idx;stopped=true;status="متوقف الآن في محطة "+ST[atStop.idx];
   }else{
    for(let i=0;i<9;i++){const a=stops[i],b=stops[i+1];
     if(t>=a.m&&t<b.m){
      const f=b.m===a.m?0:(t-a.m)/(b.m-a.m);
      pos=a.idx+(b.idx-a.idx)*f;
      status="بين "+ST[a.idx]+" و"+ST[b.idx];
      break}}
   }
   out.push({num:tr.trainNumber,toTunis,pos,status,stopped});
  }
  return out;
 },[trips,holidays,now]);
 const W=width,H=Math.max(520,height-218);
 const p0={x:W-58,y:24},p1={x:58,y:H-24};const bw=trains.length<=2?128:trains.length===3?118:108;const bf=trains.length<=2?16:trains.length===3?15:14;const sf=trains.length<=3?12:11;
 const pt=(i:number)=>({x:p0.x+(p1.x-p0.x)*i/9,y:p0.y+(p1.y-p0.y)*i/9});
 const dx=p1.x-p0.x,dy=p1.y-p0.y;
 const len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)*180/Math.PI;
 const nx=-dy/len,ny=dx/len;
 const lane=(o:number,color:string)=>{
  const cx=(p0.x+p1.x)/2+nx*o,cy=(p0.y+p1.y)/2+ny*o;
  return <View key={color} style={{position:"absolute",left:cx-len/2,top:cy-2,width:len,height:4,borderRadius:2,backgroundColor:color,transform:[{rotate:ang+"deg"}]}}/>;
 };
 return <View style={{flex:1,backgroundColor:"#EAF3FC",paddingTop:34}}>
  <View style={{height:52,margin:10,borderRadius:16,backgroundColor:"#1D4ED8",alignItems:"center",justifyContent:"center"}}>
   <Text style={{color:"#fff",fontSize:20,fontWeight:"800"}}>RFR Ligne D</Text>
   <Text style={{color:"#DBEAFE",fontSize:12}}>تونس ⇄ القباعة المدينة</Text>
  </View>
  <View style={{height:H,position:"relative"}}>
   {lane(9,"#2563EB")}{lane(-9,"#DC2626")}
   {ST.map((name,i)=>{const p=pt(i);const w=name.length>9?118:84;const right=p.x+18+w<W;
    return <View key={name}>
     {[9,-9].map(o=><View key={o} style={{position:"absolute",left:p.x+nx*o-5,top:p.y+ny*o-5,width:10,height:10,borderRadius:5,backgroundColor:"#fff",borderWidth:2,borderColor:o>0?"#2563EB":"#DC2626"}}/>)}
     <View style={{position:"absolute",top:p.y-15,left:right?p.x+18:p.x-18-w,width:w,paddingVertical:3,borderRadius:15,backgroundColor:"#fff",borderWidth:1,borderColor:"#BFDBFE"}}>
      <Text style={{textAlign:"center",fontWeight:"800",color:"#1E3A8A",fontSize:12}}>{name}</Text>
     </View>
    </View>})}
   {trains.map((tr:any,i:number)=>{
    const p=pt(tr.pos);const o=tr.toTunis?9:-9;
    const color=tr.stopped?"#16A34A":tr.toTunis?"#DC2626":"#2563EB";
    const rot=(tr.toTunis?ang+180:ang)+90;
    return <View key={i} style={{position:"absolute",left:p.x+nx*o-7,top:p.y+ny*o-22,width:14,height:44,borderRadius:8,backgroundColor:color,borderWidth:2,borderColor:"#fff",alignItems:"center",transform:[{rotate:rot+"deg"}]}}>
     <View style={{width:7,height:9,borderRadius:3,backgroundColor:"#0F172A",marginTop:3}}/>
     <View style={{width:8,height:3,backgroundColor:"#E2E8F0",marginTop:4}}/>
     <View style={{width:8,height:3,backgroundColor:"#E2E8F0",marginTop:4}}/>
    </View>})}
   <View style={{position:"absolute",left:10,top:6,gap:trains.length>3?5:8}}>
    {trains.map((tr:any,i:number)=>{
     const color=tr.stopped?"#16A34A":tr.toTunis?"#DC2626":"#2563EB";
     return <View key={i} style={{width:bw,borderRadius:14,backgroundColor:"#fff",overflow:"hidden",borderWidth:1,borderColor:"#CBD5E1"}}>
      <Text style={{backgroundColor:color,color:"#fff",textAlign:"center",fontWeight:"900",fontSize:bf,paddingVertical:3}}>{tr.num}</Text>
      <Text style={{textAlign:"center",fontWeight:"800",fontSize:sf,paddingTop:4}}>{tr.toTunis?"↑ إلى تونس":"↓ إلى القباعة"}</Text>
      <Text style={{textAlign:"center",fontSize:sf,paddingBottom:6,paddingHorizontal:4}}>{tr.status}</Text>
     </View>})}
   </View>
   {trains.length===0?<Text style={{position:"absolute",top:H/2,alignSelf:"center",fontWeight:"800",color:"#64748B"}}>لا قطار يمشي الآن</Text>:null}
  </View>
 </View>;
}
