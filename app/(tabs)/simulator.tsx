import React from "react";
import {View,Text} from "react-native";
import Simulator from "@/components/simulator";
import {useScheduleStore} from "@/lib/local-store";
export default function SimulatorPage(){
 const{schedule,holidays,ready}=useScheduleStore();
 if(!ready)return <View style={{flex:1,alignItems:"center",justifyContent:"center"}}><Text>...</Text></View>;
 return <Simulator trips={schedule.trips} holidays={holidays}/>;
}
