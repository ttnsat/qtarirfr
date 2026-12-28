import { ScrollView, Text } from "react-native";
import { StatusBar } from "expo-status-bar";
import { ScreenContainer } from "@/components/screen-container";
import { Simulator } from "@/components/simulator";
import { C } from "@/components/rail-ui";
import { useScheduleStore } from "@/lib/local-store";

export default function SimulatorScreen(){
 const {schedule,holidays,ready}=useScheduleStore();
 return(<ScreenContainer containerClassName="bg-[#F6F3ED]" safeAreaClassName="bg-[#F6F3ED]" edges={["top","left","right"]}><StatusBar style="dark"/>
 <ScrollView contentContainerStyle={{paddingHorizontal:14,paddingTop:12,paddingBottom:30,direction:"rtl"}} showsVerticalScrollIndicator={false}>
  <Text style={{color:C.navy,fontSize:22,fontWeight:"900",textAlign:"right",marginBottom:10}}>السيميلاتور</Text>
  {ready?<Simulator trips={schedule.trips} holidays={holidays}/>:null}
  <Text style={{textAlign:"center",color:C.muted,fontSize:12,marginTop:10}}>Product by Tarek Ayari</Text>
 </ScrollView></ScreenContainer>);
}
