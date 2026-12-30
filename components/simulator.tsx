import React, { useEffect, useMemo, useState } from "react";
import { View, Text, Pressable, ScrollView, useWindowDimensions } from "react-native";

const ST = ["تونس","السيدة المنوبية","الملاسين","الروضة","باردو","البرطال","منوبة","حي البرتقال","القباعة","القباعة المدينة"];
const SHORT = ["تونس","السيدة","الملاسين","الروضة","باردو","البرطال","منوبة","البرتقال","القباعة","القباعة المدينة"];
const CUM = [0,4,6,8,14,19,21,23,25,29];
const CAP: [number,number][] = [[60,144],[172,144],[241,76],[315,156],[222,336],[222,487],[315,546],[240,624],[179,556],[60,540]];
const BLUE = "#0057d9", RED = "#e30613", NAVY = "#0b2a5b";

function mins(s: string) { const p = s.split(":"); return (+p[0]) * 60 + (+p[1]); }
function fmt(m: number) { const h = Math.floor(m / 60) % 24, mm = Math.floor(m % 60); return (h < 10 ? "0" : "") + h + ":" + (mm < 10 ? "0" : "") + mm; }

function buildPath() {
  const pts: {x:number;y:number}[] = [];
  const line = (a:number[], b:number[], n=200) => { for (let i=0;i<n;i++){ const t=i/n; pts.push({x:a[0]+(b[0]-a[0])*t, y:a[1]+(b[1]-a[1])*t}); } };
  const arc = (c:number[], r:number, a0:number, a1:number, n=60) => { for (let i=0;i<n;i++){ const a=(a0+(a1-a0)*i/n)*Math.PI/180; pts.push({x:c[0]+r*Math.cos(a), y:c[1]+r*Math.sin(a)}); } };
  line([60,110],[234,110]); arc([234,146],36,-90,0); line([270,146],[270,554]); arc([234,554],36,0,90); line([234,590],[60,590]);
  pts.push({x:60,y:590});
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
      if (t < seq[0].m || t > seq[9].m) continue;
      let f = CUM[seq[9].idx]/29, from = seq[9].idx, to = seq[9].idx, arr = seq[9].m;
      for (let i=0;i<9;i++){
        if (t>=seq[i].m && t<=seq[i+1].m){
          const r = seq[i+1].m===seq[i].m ? 0 : (t-seq[i].m)/(seq[i+1].m-seq[i].m);
          f = (CUM[seq[i].idx] + (CUM[seq[i+1].idx]-CUM[seq[i].idx])*r)/29;
          from = seq[i].idx; to = seq[i+1].idx; arr = seq[i+1].m;
          break;
        }
      }
      out.push({ n: tr.trainNumber, toGobaa, pos: PATH.at(f), from, to, arr });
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

  const cardTrains = [trains.find((x:any)=>x.toGobaa), trains.find((x:any)=>!x.toGobaa)].filter(Boolean);

  return (
    <ScrollView style={{flex:1,backgroundColor:"#e8f3fd"}} contentContainerStyle={{paddingBottom:24}}>
      <View style={{width, height:H}}>
        {segs}
        {depBox(nextDep("to-gobaa",0), 60, 66, BLUE)}
        {depBox(nextDep("to-tunis",9), 60, 634, RED)}
        {cardTrains.map((tr:any,i:number)=>{
          const col = tr.toGobaa ? BLUE : RED;
          const top = i===0 ? 240 : 332;
          return (
            <View key={"card"+i} style={{position:"absolute",left:16*scale,top:(top-46)*scale,width:124*scale,height:92*scale,backgroundColor:"#fff",borderRadius:16*scale,flexDirection:"row",overflow:"hidden"}}>
              <View style={{width:7*scale,backgroundColor:col}} />
              <View style={{flex:1,alignItems:"center",justifyContent:"center",paddingHorizontal:4}}>
                <Text style={{color:col,fontWeight:"bold",fontSize:17*scale}}>{tr.n}</Text>
                <Text style={{color:NAVY,fontSize:11*scale,textAlign:"center"}}>{SHORT[tr.from]} ← {SHORT[tr.to]}</Text>
                <Text style={{color:"#456",fontWeight:"bold",fontSize:16*scale}}>{fmt(tr.arr)}</Text>
              </View>
            </View>
          );
        })}
        {SHORT.map((name,i)=>{
          const p=ST_POS[i], cap=CAP[i];
          const last = i===9;
          return (
            <React.Fragment key={name+i}>
              <Pressable onPress={()=>setSel(i)} style={{position:"absolute",left:(cap[0]-42)*scale,top:(cap[1]-(last?27:14))*scale,width:84*scale,height:(last?54:28)*scale,alignItems:"center",justifyContent:"center"}}>
                <View style={{backgroundColor:"#fff",borderRadius:(last?16:14)*scale,paddingHorizontal:10*scale,minHeight:(last?54:28)*scale,alignItems:"center",justifyContent:"center",borderWidth: sel===i?2:0,borderColor:BLUE}}>
                  {last ? (<><Text style={{color:NAVY,fontWeight:"bold",fontSize:13*scale,textAlign:"center"}}>القباعة</Text><Text style={{color:NAVY,fontWeight:"bold",fontSize:13*scale,textAlign:"center"}}>المدينة</Text></>)
                        : <Text style={{color:NAVY,fontWeight:"bold",fontSize:13*scale,textAlign:"center"}}>{name}</Text>}
                </View>
              </Pressable>
              <Pressable onPress={()=>setSel(i)} style={{position:"absolute",left:p.x*scale-5*scale,top:p.y*scale-5*scale,width:10*scale,height:10*scale,borderRadius:5*scale,backgroundColor:"#fff",borderWidth:2*scale,borderColor:BLUE,alignItems:"center",justifyContent:"center"}}>
                <View style={{width:4*scale,height:4*scale,borderRadius:2*scale,backgroundColor:BLUE}} />
              </Pressable>
            </React.Fragment>
          );
        })}
        {trains.map((tr:any,i:number)=>{
          const off2 = tr.toGobaa ? -4 : 4;
          const x = tr.pos.x + tr.pos.nx*off2, y = tr.pos.y + tr.pos.ny*off2;
          const ang = tr.pos.ang + (tr.toGobaa ? 0 : 180);
          const col = tr.toGobaa ? BLUE : RED;
          return (
            <View key={i} style={{position:"absolute",left:x*scale-15*scale,top:y*scale-8*scale,width:30*scale,height:16*scale,backgroundColor:col,borderRadius:6*scale,borderWidth:2*scale,borderColor:"#fff",flexDirection:"row",alignItems:"center",justifyContent:"space-between",paddingHorizontal:4*scale,transform:[{rotate:ang+"deg"}]}}>
              <View style={{width:9*scale,height:6*scale,borderRadius:3*scale,backgroundColor:"#fff"}} />
              <View style={{width:0,height:0,borderTopWidth:3*scale,borderBottomWidth:3*scale,borderLeftWidth:6*scale,borderTopColor:"transparent",borderBottomColor:"transparent",borderLeftColor:"#fff"}} />
            </View>
          );
        })}
      </View>
      <View style={{marginHorizontal:16,backgroundColor:"#fff",borderRadius:16,padding:16,minHeight:110}}>
        {sel===null ? (
          <Text style={{color:"#456",textAlign:"center",fontSize:15}}>اضغط على اسم أي محطة باش تشوف التوقيت في الاتجاهين</Text>
        ) : (
          <View>
            <Text style={{color:NAVY,fontWeight:"bold",fontSize:18,textAlign:"center",marginBottom:10}}>{ST[sel]}</Text>
            <View style={{flexDirection:"row",justifyContent:"space-between"}}>
              <View style={{flex:1,alignItems:"center"}}>
                <Text style={{color:RED,fontWeight:"bold",marginBottom:6}}>اتجاه تونس</Text>
                {nextTimes("to-tunis",sel).map((x:any,i:number)=>(<Text key={i} style={{fontSize:16,color:NAVY}}>{fmt(x.m)} · {x.n}</Text>))}
              </View>
              <View style={{flex:1,alignItems:"center"}}>
                <Text style={{color:BLUE,fontWeight:"bold",marginBottom:6}}>اتجاه القباعة المدينة</Text>
                {nextTimes("to-gobaa",sel).map((x:any,i:number)=>(<Text key={i} style={{fontSize:16,color:NAVY}}>{fmt(x.m)} · {x.n}</Text>))}
              </View>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
