import React,{useEffect,useMemo,useState} from "react";
import {View,Text,Pressable,useWindowDimensions} from "react-native";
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
 const [sel,setSel]=useState<number|null>(null);
const nowM=now.getHours()*60+now.getMinutes();
const nextAt=(st:number,dir:string)=>{let best:any=null;for(const tr of trips){if(tr.direction!==dir)continue;if(!isTripOperating(tr,now,holidays))continue;const tm=tr.times[st];if(!tm)continue;const m=Number(tm.slice(0,2))*60+Number(tm.slice(3,5));if(m>=nowM&&(!best||m<best.m))best={m,time:tm,num:tr.trainNumber};}return best;};
const nextTunis=nextAt(0,"to-gobaa"),nextGobaa=nextAt(9,"to-tunis");
const selT=sel===null?null:nextAt(sel,"to-tunis"),selG=sel===null?null:nextAt(sel,"to-gobaa");
const W=width,H=Math.max(520,height-218);
 const p0={x:W-58,y:24},p1={x:58,y:H-24};const bw=trains.length<=2?128:trains.length===3?118:108;const bf=trains.length<=2?16:trains.length===3?15:14;const sf=trains.length<=3?12:11;
 const dx=p1.x-p0.x,dy=p1.y-p0.y;
 const len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)*180/Math.PI;
 const nx=-dy/len,ny=dx/len;
 const pt=(i:number)=>{const t=i/9,b=-52*Math.sin(Math.PI*t);return{x:p0.x+dx*t+nx*b,y:p0.y+dy*t+ny*b};};
 const tang=(i:number)=>{const a=pt(Math.max(0,i-0.15)),c=pt(Math.min(9,i+0.15));return Math.atan2(c.y-a.y,c.x-a.x)*180/Math.PI;};
 const lane=(o:number,color:string)=>Array.from({length:36},(_,k)=>{const a=pt(k/4),c=pt((k+1)/4);const mx=(a.x+c.x)/2+nx*o,my=(a.y+c.y)/2+ny*o;const sl=Math.hypot(c.x-a.x,c.y-a.y)+2;const sa=Math.atan2(c.y-a.y,c.x-a.x)*180/Math.PI;return <View key={color+k} style={{position:"absolute",left:mx-sl/2,top:my-2,width:sl,height:4,borderRadius:2,backgroundColor:color,transform:[{rotate:sa+"deg"}]}}/>;});
 return <View style={{flex:1,backgroundColor:"#EAF3FC",paddingTop:34}}>
  <View style={{height:52,margin:10,borderRadius:16,backgroundColor:"#1D4ED8",alignItems:"center",justifyContent:"center"}}>
   <Text style={{color:"#fff",fontSize:20,fontWeight:"800"}}>RFR Ligne D</Text>
   <Text style={{color:"#DBEAFE",fontSize:12}}>تونس ⇄ القباعة المدينة</Text>
  </View>
  <View style={{height:H,position:"relative"}}>
   {lane(9,"#2563EB")}{lane(-9,"#DC2626")}
   {ST.map((name,i)=>{const p=pt(i);const w=name.length>9?76:62;const right=p.x+18+w<W;
    return <View key={name}>
     {[9,-9].map(o=><View key={o} style={{position:"absolute",left:p.x+nx*o-3.5,top:p.y+ny*o-3.5,width:7,height:7,borderRadius:4,backgroundColor:"#fff",borderWidth:2,borderColor:o>0?"#2563EB":"#DC2626"}}/>)}
     <View style={{position:"absolute",top:p.y-(i===1?19:12),left:right?p.x+18:p.x-18-w,width:w,paddingVertical:2,borderRadius:12,backgroundColor:"#fff",borderWidth:1,borderColor:"#BFDBFE"}}>
      <Text style={{textAlign:"center",fontWeight:"800",color:"#1E3A8A",fontSize:11}}>{i===1?"السيدة\nالمنوبية":name}</Text>
     </View>
    </View>})}
   {trains.map((tr:any,i:number)=>{
    const p=pt(tr.pos);const o=tr.toTunis?9:-9;
    const color=tr.stopped?"#16A34A":tr.toTunis?"#DC2626":"#2563EB";
    const ta=tang(tr.pos);const rot=(tr.toTunis?ta+180:ta)+90;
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
   {ST.map((name,i)=>{const pp=pt(i);return <Pressable key={"tap"+i} onPress={()=>setSel(sel===i?null:i)} style={{position:"absolute",left:pp.x-42,top:pp.y-20,width:84,height:40}}/>;})}
{nextTunis?<View style={{position:"absolute",right:8,top:6,backgroundColor:"#FFE8CC",borderRadius:14,paddingHorizontal:10,paddingVertical:5,borderWidth:1,borderColor:"#F59E0B"}}><Text style={{fontWeight:"900",color:"#7C2D12",fontSize:13}}>الجاي من تونس {nextTunis.time} · {nextTunis.num}</Text></View>:null}
{nextGobaa?<View style={{position:"absolute",left:8,bottom:8,backgroundColor:"#FFE8CC",borderRadius:14,paddingHorizontal:10,paddingVertical:5,borderWidth:1,borderColor:"#F59E0B"}}><Text style={{fontWeight:"900",color:"#7C2D12",fontSize:13}}>الجاي من القباعة المدينة {nextGobaa.time} · {nextGobaa.num}</Text></View>:null}
{sel!==null?<View style={{position:"absolute",right:8,top:44,width:200,backgroundColor:"#fff",borderRadius:16,padding:10,borderWidth:2,borderColor:"#1D4ED8"}}><Text style={{fontWeight:"900",fontSize:15,color:"#1E3A8A",textAlign:"center"}}>{ST[sel]}</Text><Text style={{fontSize:13,marginTop:4,textAlign:"right"}}>إلى تونس: {sel===0?"—":selT?selT.time+" · قطار "+selT.num:"كمّل اليوم"}</Text><Text style={{fontSize:13,marginTop:2,textAlign:"right"}}>إلى القباعة: {sel===9?"—":selG?selG.time+" · قطار "+selG.num:"كمّل اليوم"}</Text></View>:null}
{trains.length===0?<Text style={{position:"absolute",top:H/2,alignSelf:"center",fontWeight:"800",color:"#64748B"}}>لا قطار يمشي الآن</Text>:null}
  </View>
 </View>;
}
