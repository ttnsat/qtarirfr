import React, { useEffect, useMemo, useState } from "react";
import { View, Text, Pressable, ScrollView, useWindowDimensions } from "react-native";

const ST = ["برشلونة","السيدة المنوبية","الملاسين","الروضة","باردو","البرطال","منوبة","حي البرتقال","القباعة","القباعة 1"];
const SHORT = ["برشلونة","السيدة","الملاسين","الروضة","باردو","البرطال","منوبة","البرتقال","القباعة","القباعة 1"];
const CUM = [0,4,6,8,14,19,21,23,25,29];
const CAP: [number,number][] = [[-44,0],[-44,0],[-44,0],[-44,0],[-44,0],[-44,0],[-44,0],[-44,0],[-44,0],[-44,0]];
const BLUE = "#0057d9", RED = "#e30613", NAVY = "#0b2a5b";

function mins(s: string) { const p = s.split(":"); return (+p[0]) * 60 + (+p[1]); }
function fmt(m: number) { const h = Math.floor(m / 60) % 24, mm = Math.floor(m % 60); return (h < 10 ? "0" : "") + h + ":" + (mm < 10 ? "0" : "") + mm; }

function buildPath() {
  const pts: {x:number;y:number}[] = [];
  const line = (a:number[], b:number[], n=200) => { for (let i=0;i<n;i++){ const t=i/n; pts.push({x:a[0]+(b[0]-a[0])*t, y:a[1]+(b[1]-a[1])*t}); } };
  const arc = (c:number[], r:number, a0:number, a1:number, n=60) => { for (let i=0;i<n;i++){ const a=(a0+(a1-a0)*i/n)*Math.PI/180; pts.push({x:c[0]+r*Math.cos(a), y:c[1]+r*Math.sin(a)}); } };
  line([285,55],[285,675]);
  pts.push({x:285,y:675});
  const arcLen=[0];
  for (let i=1;i<pts.length;i++) arcLen.push(arcLen[i-1]+Math.hypot(pts[i].x-pts[i-1].x, pts[i].y-pts[i-1].y));
  const total=arcLen[arcLen.length-1];
  const at=(f:number)=>{
    const target=f*total; let lo=0,hi=arcLen.length-1;
    while(lo<hi){const mid=(lo+hi)>>1; if(arcLen[mid]<target) lo=mid+1; else hi=mid;}
    const i=lo, a=pts[Math.max(0,i-5)], b=pts[Math.min(pts.length-1,i+5)];
    const dx=b.x-a.x, dy=b.y-a.y, len=Math.hypot(dx,dy)||1;
    return { x:pts[i].x, y:pts[i].y, nx:-dy/len, ny:dx/len, ang:Math.atan2(dy,dx)*180/Math.PI };
  };
  return { pts, at };
}
const PATH = buildPath();
const ST_POS = CUM.map(c => PATH.at(c/29));

export default function Simulator({ trips, holidays }: any) {
  const { width } = useWindowDimensions();
  const [now, setNow] = useState(new Date());
  const [sel, setSel] = useState<number | null>(null);
  useEffect(()=>{ const id=setInterval(()=>setNow(new Date()), 1000); return ()=>clearInterval(id); },[]);
  const scale = width / 360;
  const H = 700 * scale;
  const t = now.getHours()*60 + now.getMinutes() + now.getSeconds()/60;
  const iso = now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
  const off = now.getDay()===0 || (holidays||[]).some((h:any)=>h.date===iso);
  const active = (trips||[]).filter((tr:any)=> tr.serviceCode==="A" ? !off : tr.serviceCode==="B" ? off : true);

  const nextDep = (dir:string, idx:number) => {
    const list = active.filter((tr:any)=> (dir==="to-gobaa") === (tr.direction==="to-gobaa"))
      .map((tr:any)=>mins(tr.times[idx])).filter((m:number)=>m>=t).sort((a:number,b:number)=>a-b);
    return list.length ? fmt(list[0]) : "--:--";
  };
  const nextTimes = (dir:string, idx:number) =>
    active.filter((tr:any)=> (dir==="to-gobaa") === (tr.direction==="to-gobaa"))
      .map((tr:any)=>({ n: tr.trainNumber, m: mins(tr.times[idx]) }))
      .filter((x:any)=>x.m>=t).sort((a:any,b:any)=>a.m-b.m).slice(0,3);

  const trains = useMemo(()=>{
    const out:any[]=[];
    for (const tr of active){
      const toGobaa = tr.direction==="to-gobaa";
      const stops = tr.times.map((s:string,i:number)=>({ m: mins(s), idx:i }));
      const seq = toGobaa ? stops : [...stops].reverse();
      if (t < seq[0].m) {
        const firstDep = Math.min(...active.filter((x:any)=>x.direction===tr.direction).map((x:any)=>mins(x.times[toGobaa?0:9])));
        if (!toGobaa && seq[0].m===firstDep && !out.some((x:any)=>x.waiting && x.arr===seq[0].m))
          out.push({ n: tr.trainNumber, toGobaa:false, pos: PATH.at(0.978), from:9, to:8, arr: seq[0].m, stopped:true, waiting:true });
        continue;
      }
      if (toGobaa && t > seq[9].m) {
                const nxt = active.filter((x:any)=>x.direction!==tr.direction && mins(x.times[toGobaa?9:0])>t && mins(x.times[toGobaa?9:0])>=seq[9].m)
          .sort((a:any,b:any)=>mins(a.times[toGobaa?9:0])-mins(b.times[toGobaa?9:0]))[0];
        if (!nxt) continue;
        const prevDep = Math.max(-1, ...active.filter((x:any)=>x.direction!==tr.direction && mins(x.times[toGobaa?9:0])<=t).map((x:any)=>mins(x.times[toGobaa?9:0])));
        if (seq[9].m <= prevDep) continue;
        if (out.some((x:any)=>x.waiting && x.arr===mins(nxt.times[toGobaa?9:0]))) continue;
        out.push({ n: nxt.trainNumber, toGobaa:!toGobaa, pos: PATH.at(toGobaa?0.978:0.022), from:toGobaa?9:0, to:toGobaa?8:1, arr: mins(nxt.times[toGobaa?9:0]), stopped:true, waiting:true });
        continue;
      }
      let f = CUM[seq[9].idx]/29, from = seq[9].idx, to = seq[9].idx, arr = seq[9].m, stopped = false;
      for (let i=0;i<9;i++){
        if (t>=seq[i].m && t<=seq[i+1].m){
          const travelEnd = seq[i+1].m - 0.5;
          const r = t>=travelEnd ? 1 : Math.max(0,(t-seq[i].m)/Math.max(0.1,travelEnd-seq[i].m));
          f = (CUM[seq[i].idx] + (CUM[seq[i+1].idx]-CUM[seq[i].idx])*r)/29;
          from = seq[i].idx; to = seq[i+1].idx; arr = seq[i+1].m; stopped = r>=1; if (stopped) { if (i+2<=9) { from = seq[i+1].idx; to = seq[i+2].idx; arr = seq[i+2].m; } else { from = seq[i+1].idx; to = seq[i+1].idx; } }
          break;
        }
      }
      out.push({ n: tr.trainNumber, toGobaa, pos: PATH.at(f), from, to, arr, stopped });
    }
    return out;
  },[now]);

  const segs:any[]=[];
  const pts=PATH.pts;
  for (let i=0;i<pts.length-4;i+=4){
    const a=pts[i], b=pts[i+4];
    const dx=b.x-a.x, dy=b.y-a.y, len=Math.hypot(dx,dy);
    if (!len) continue;
    const nx=-dy/len, ny=dx/len, ang=Math.atan2(dy,dx)*180/Math.PI;
    for (const pair of [[4,BLUE],[-4,RED]] as any[]){
      segs.push(<View key={i+"-"+pair[1]} style={{position:"absolute",left:(a.x+nx*pair[0])*scale,top:(a.y+ny*pair[0])*scale-1,width:len*scale+1,height:2,borderRadius:1,backgroundColor:pair[1],transform:[{rotate:ang+"deg"}],transformOrigin:"0 50%"}} />);
    }
  }

  const depBox=(time:string,left:number,top:number,col:string)=>(
    <View style={{position:"absolute",left:(left-34)*scale,top:(top-16)*scale,width:68*scale,height:32*scale,backgroundColor:col,borderRadius:13*scale,alignItems:"center",justifyContent:"center"}}>
      <Text style={{color:"#fff",fontSize:16*scale,fontWeight:"bold"}}>{time}</Text>
    </View>
  );

  const cardTrains = trains;

  return (
    <ScrollView style={{flex:1,backgroundColor:"#e8f3fd"}} contentContainerStyle={{paddingBottom:24}}>
      <View style={{width, height:H}}>
        {segs}
        {cardTrains.map((tr:any,i:number)=>{
          const col = tr.stopped ? "#159947" : (tr.toGobaa ? BLUE : RED);
          const top = 210 + i*88;
          return (
            <View key={"card"+i} style={{position:"absolute",left:16*scale,top:(top-40)*scale,width:132*scale,height:80*scale,backgroundColor:"#fff",borderRadius:16*scale,flexDirection:"row",overflow:"hidden"}}>
              <View style={{width:7*scale,backgroundColor:col}} />
              <View style={{flex:1,alignItems:"center",justifyContent:"center",paddingHorizontal:4}}>
                <Text style={{color:col,fontWeight:"bold",fontSize:17*scale}}>{tr.n}</Text>
                <Text numberOfLines={2} style={{color:NAVY,fontSize:11*scale,lineHeight:14*scale,textAlign:"center"}}>{tr.from===tr.to ? "وصل · "+SHORT[tr.to] : SHORT[tr.from]+" ← "+SHORT[tr.to]}</Text>
                <Text style={{color:tr.stopped?"#159947":"#456",fontWeight:"bold",fontSize:14*scale,lineHeight:17*scale}}>{tr.waiting ? "يستنى · "+fmt(tr.arr) : tr.stopped ? "متوقف · "+fmt(tr.arr) : fmt(tr.arr)}</Text>
              </View>
            </View>
          );
        })}
        {SHORT.map((name,i)=>{
          const p=ST_POS[i], cap=[p.x+CAP[i][0],p.y+CAP[i][1]];
          const last = i===9;
          return (
            <React.Fragment key={name+i}>
              <Pressable onPress={()=>setSel(sel===i?null:i)} style={{position:"absolute",left:(Math.min(292,Math.max(68,cap[0]))-(sel===i?96:64))*scale,top:Math.max(4,Math.min(642,cap[1]-27))*scale,width:128*scale,height:54*scale,alignItems:"center",justifyContent:"center"}}>
                {sel===i ? (
                <View style={{backgroundColor:"#fff",borderRadius:16*scale,width:128*scale,minHeight:54*scale,alignItems:"center",justifyContent:"center",borderWidth:2,borderColor:BLUE}}>
                  {i!==0 && <Text style={{color:RED,fontWeight:"bold",fontSize:13*scale}}>{nextDep("to-tunis",i)}  إلى برشلونة</Text>}
                  {i!==9 && <Text style={{color:BLUE,fontWeight:"bold",fontSize:13*scale}}>{nextDep("to-gobaa",i)}  إلى القباعة 1</Text>}
                </View>
                ) : (
                <View style={{backgroundColor:"#fff",borderRadius:(last?16:14)*scale,paddingHorizontal:10*scale,minHeight:(last?54:28)*scale,alignItems:"center",justifyContent:"center"}}>
                  {last ? (<><Text style={{color:NAVY,fontWeight:"bold",fontSize:13*scale,textAlign:"center"}}>القباعة</Text><Text style={{color:NAVY,fontWeight:"bold",fontSize:13*scale,textAlign:"center"}}>المدينة</Text></>)
                        : <Text style={{color:NAVY,fontWeight:"bold",fontSize:13*scale,textAlign:"center"}}>{name}</Text>}
                </View>
                )}
              </Pressable>
              <Pressable onPress={()=>setSel(sel===i?null:i)} style={{position:"absolute",left:p.x*scale-(i===0||i===9?8:5)*scale,top:p.y*scale-(i===0||i===9?8:5)*scale,width:(i===0||i===9?16:10)*scale,height:(i===0||i===9?16:10)*scale,borderRadius:(i===0||i===9?8:5)*scale,backgroundColor:(i===0||i===9)?"#0a8a3a":"#fff",borderWidth:2*scale,borderColor:"#0a8a3a",alignItems:"center",justifyContent:"center"}}>
                <View style={{width:4*scale,height:4*scale,borderRadius:2*scale,backgroundColor:(i===0||i===9)?"#fff":"#0a8a3a"}} />
              </Pressable>
            </React.Fragment>
          );
        })}
        {trains.map((tr:any,i:number)=>{
          const off2 = tr.toGobaa ? -4 : 4;
          const x = tr.pos.x + tr.pos.nx*off2, y = tr.pos.y + tr.pos.ny*off2;
          const ang = tr.pos.ang + (tr.toGobaa ? 0 : 180);
          const col = tr.stopped ? "#159947" : (tr.toGobaa ? BLUE : RED);
          return (
            <View key={i} style={{position:"absolute",left:x*scale-12*scale,top:y*scale-5*scale,width:24*scale,height:10*scale,backgroundColor:col,borderRadius:5*scale,borderWidth:1.5*scale,borderColor:"#fff",flexDirection:"row",alignItems:"center",justifyContent:"space-between",paddingHorizontal:3*scale,transform:[{rotate:ang+"deg"}]}}>
              <View style={{width:7*scale,height:4*scale,borderRadius:2*scale,backgroundColor:"#fff"}} />
              <View style={{width:0,height:0,borderTopWidth:2*scale,borderBottomWidth:2*scale,borderLeftWidth:5*scale,borderTopColor:"transparent",borderBottomColor:"transparent",borderLeftColor:"#fff"}} />
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}
