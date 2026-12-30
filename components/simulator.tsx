import React, { useEffect, useMemo, useState } from "react";
import { View, Text, Pressable, ScrollView, useWindowDimensions } from "react-native";

const ST = ["تونس","السيدة المنوبية","الملاسين","الروضة","باردو","البرطال","منوبة","حي البرتقال","القباعة","القباعة المدينة"];
const CUM = [0,4,6,8,14,19,21,23,25,29];
const CAP: [number,number][] = [[0,82],[-155,90],[-135,95],[-132,0],[-122,-18],[132,0],[112,0],[200,-125],[30,-105],[-145,-88]];
const CX = [170,520,820,900,880,760,520,300,185,175,300,600,905];
const CY = [240,240,300,430,610,790,950,1080,1240,1420,1580,1660,1660];

function mins(s: string) { const p = s.split(":"); return (+p[0]) * 60 + (+p[1]); }
function fmt(m: number) { const h = Math.floor(m / 60) % 24, mm = Math.floor(m % 60); return (h < 10 ? "0" : "") + h + ":" + (mm < 10 ? "0" : "") + mm; }

function buildCurve() {
  const pts: {x:number;y:number}[] = [];
  const P = CX.map((x,i)=>({x, y:CY[i]}));
  const ext = [P[0], ...P, P[P.length-1]];
  for (let i=1;i<ext.length-2;i++){
    const p0=ext[i-1],p1=ext[i],p2=ext[i+1],p3=ext[i+2];
    for (let j=0;j<60;j++){
      const t=j/60,t2=t*t,t3=t2*t;
      pts.push({
        x:0.5*((2*p1.x)+(-p0.x+p2.x)*t+(2*p0.x-5*p1.x+4*p2.x-p3.x)*t2+(-p0.x+3*p1.x-3*p2.x+p3.x)*t3),
        y:0.5*((2*p1.y)+(-p0.y+p2.y)*t+(2*p0.y-5*p1.y+4*p2.y-p3.y)*t2+(-p0.y+3*p1.y-3*p2.y+p3.y)*t3),
      });
    }
  }
  pts.push(P[P.length-1]);
  const arc=[0];
  for (let i=1;i<pts.length;i++) arc.push(arc[i-1]+Math.hypot(pts[i].x-pts[i-1].x, pts[i].y-pts[i-1].y));
  const total=arc[arc.length-1];
  const at=(f:number)=>{
    const target=f*total; let lo=0,hi=arc.length-1;
    while(lo<hi){const mid=(lo+hi)>>1; if(arc[mid]<target) lo=mid+1; else hi=mid;}
    return pts[lo];
  };
  return { pts, at };
}
const CURVE = buildCurve();
const ST_POS = CUM.map(c => CURVE.at(c/29));

export default function Simulator({ trips, holidays }: any) {
  const { width } = useWindowDimensions();
  const [now, setNow] = useState(new Date());
  const [sel, setSel] = useState<number | null>(null);
  useEffect(()=>{ const id=setInterval(()=>setNow(new Date()), 1000); return ()=>clearInterval(id); },[]);
  const scale = width / 1080;
  const H = 1920 * scale;
  const t = now.getHours()*60 + now.getMinutes() + now.getSeconds()/60;
  const iso = now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
  const off = now.getDay()===0 || (holidays||[]).some((h:any)=>h.date===iso);
  const active = (trips||[]).filter((tr:any)=> tr.serviceCode==="A" ? !off : tr.serviceCode==="B" ? off : true);
  const nextDep = (dir:string, idx:number) => {
    const list = active.filter((tr:any)=> (dir==="to-gobaa") === (tr.direction==="to-gobaa")).map((tr:any)=>mins(tr.times[idx])).filter((m:number)=>m>=t).sort((a:number,b:number)=>a-b);
    return list.length ? fmt(list[0]) : "--:--";
  };
  const nextTimes = (dir:string, idx:number) => active.filter((tr:any)=> (dir==="to-gobaa") === (tr.direction==="to-gobaa")).map((tr:any)=>({ n: tr.trainNumber, m: mins(tr.times[idx]) })).filter((x:any)=>x.m>=t).sort((a:any,b:any)=>a.m-b.m).slice(0,3);
  const trains = useMemo(()=>{
    const out:any[]=[];
    for (const tr of active){
      const toGobaa = tr.direction==="to-gobaa";
      const stops = tr.times.map((s:string,i:number)=>({ m: mins(s), idx:i }));
      const seq = toGobaa ? stops : [...stops].reverse();
      if (t < seq[0].m || t > seq[9].m) continue;
      let f = CUM[seq[9].idx]/29;
      for (let i=0;i<9;i++){
        if (t>=seq[i].m && t<=seq[i+1].m){
          const r = seq[i+1].m===seq[i].m ? 0 : (t-seq[i].m)/(seq[i+1].m-seq[i].m);
          f = (CUM[seq[i].idx] + (CUM[seq[i+1].idx]-CUM[seq[i].idx])*r)/29;
          break;
        }
      }
      out.push({ n: tr.trainNumber, toGobaa, pos: CURVE.at(f) });
    }
    return out;
  },[now]);
  const segs:any[]=[];
  const pts=CURVE.pts;
  for (let i=0;i<pts.length-4;i+=4){
    const a=pts[i], b=pts[i+4];
    const dx=b.x-a.x, dy=b.y-a.y, len=Math.hypot(dx,dy);
    if (!len) continue;
    const nx=-dy/len, ny=dx/len, ang=Math.atan2(dy,dx)*180/Math.PI;
    for (const pair of [[11,"#0057d9"],[-11,"#e30613"]] as any[]){
      const off2=pair[0], col=pair[1];
      segs.push(<View key={i+"-"+col} style={{position:"absolute",left:(a.x+nx*off2)*scale,top:(a.y+ny*off2)*scale-3,width:len*scale+2,height:6,borderRadius:3,backgroundColor:col,transform:[{rotate:ang+"deg"}],transformOrigin:"0 50%"}} />);
    }
  }
  const depBox=(label:string,time:string,left:number,top:number)=>(
    <View style={{position:"absolute",left:left*scale,top:top*scale,backgroundColor:"#0b2a5b",borderRadius:14,paddingHorizontal:12,paddingVertical:6,alignItems:"center"}}>
      <Text style={{color:"#fff",fontSize:11}}>{label}</Text>
      <Text style={{color:"#fff",fontSize:20,fontWeight:"bold"}}>{time}</Text>
    </View>
  );
  return (
    <ScrollView style={{flex:1,backgroundColor:"#e8f3fd"}} contentContainerStyle={{paddingBottom:24}}>
      <View style={{width, height:H}}>
        {segs}
        {depBox("الانطلاق من تونس", nextDep("to-gobaa",0), 90, 60)}
        {depBox("الانطلاق من القباعة المدينة", nextDep("to-tunis",9), 640, 1760)}
        {ST.map((name,i)=>{
          const p=ST_POS[i], cap=CAP[i];
          return (
            <React.Fragment key={name}>
              <Pressable onPress={()=>setSel(i)} style={{position:"absolute",left:(p.x+cap[0])*scale-90,top:(p.y+cap[1])*scale-17,width:180,height:34,alignItems:"center",justifyContent:"center"}}>
                <View style={{backgroundColor:"#fff",borderRadius:17,paddingHorizontal:12,height:34,alignItems:"center",justifyContent:"center",borderWidth: sel===i?2:0,borderColor:"#0057d9"}}>
                  <Text style={{color:"#0b2a5b",fontWeight:"bold",fontSize:14,textAlign:"center"}}>{name}</Text>
                </View>
              </Pressable>
              <Pressable onPress={()=>setSel(i)} style={{position:"absolute",left:p.x*scale-14,top:p.y*scale-14,width:28,height:28,borderRadius:14,backgroundColor:"#fff",borderWidth:3,borderColor:"#0057d9",alignItems:"center",justifyContent:"center"}}>
                <View style={{width:10,height:10,borderRadius:5,backgroundColor:"#0057d9"}} />
              </Pressable>
            </React.Fragment>
          );
        })}
        {trains.map((tr:any,i:number)=>(
          <View key={i} style={{position:"absolute",left:tr.pos.x*scale-22,top:tr.pos.y*scale-13,backgroundColor:tr.toGobaa?"#0057d9":"#e30613",borderRadius:13,paddingHorizontal:8,height:26,alignItems:"center",justifyContent:"center",borderWidth:2,borderColor:"#fff"}}>
            <Text style={{color:"#fff",fontWeight:"bold",fontSize:13}}>{tr.n}</Text>
          </View>
        ))}
      </View>
      <View style={{marginHorizontal:16,backgroundColor:"#fff",borderRadius:16,padding:16,minHeight:110}}>
        {sel===null ? (
          <Text style={{color:"#456",textAlign:"center",fontSize:15}}>اضغط على اسم أي محطة باش تشوف التوقيت في الاتجاهين</Text>
        ) : (
          <View>
            <Text style={{color:"#0b2a5b",fontWeight:"bold",fontSize:18,textAlign:"center",marginBottom:10}}>{ST[sel]}</Text>
            <View style={{flexDirection:"row",justifyContent:"space-between"}}>
              <View style={{flex:1,alignItems:"center"}}>
                <Text style={{color:"#e30613",fontWeight:"bold",marginBottom:6}}>اتجاه تونس</Text>
                {nextTimes("to-tunis",sel).map((x:any,i:number)=>(<Text key={i} style={{fontSize:16,color:"#0b2a5b"}}>{fmt(x.m)} · {x.n}</Text>))}
              </View>
              <View style={{flex:1,alignItems:"center"}}>
                <Text style={{color:"#0057d9",fontWeight:"bold",marginBottom:6}}>اتجاه القباعة المدينة</Text>
                {nextTimes("to-gobaa",sel).map((x:any,i:number)=>(<Text key={i} style={{fontSize:16,color:"#0b2a5b"}}>{fmt(x.m)} · {x.n}</Text>))}
              </View>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
