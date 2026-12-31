import React from "react";
import { ActivityIndicator, View } from "react-native";
import { Simulator } from "@/components/simulator";
import { useScheduleStore } from "@/lib/local-store";

export default function SimulatorScreen() {
  const { schedule, holidays, ready } = useScheduleStore();
  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#F3F5F8" }}>
        <ActivityIndicator size="large" color="#1F9D8B" />
      </View>
    );
  }
  return <Simulator trips={schedule.trips} holidays={holidays} />;
}
