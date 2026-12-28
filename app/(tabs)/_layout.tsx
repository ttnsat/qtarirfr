import { Tabs } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HapticTab } from "@/components/haptic-tab";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 10 : Math.max(insets.bottom, 8);
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: "#1F9D8B", tabBarInactiveTintColor: "#7A8A93", tabBarButton: HapticTab, tabBarStyle: { paddingTop: 7, paddingBottom: bottomPadding, height: 57 + bottomPadding, backgroundColor: "#FFFFFF", borderTopColor: "#DFE5E8", borderTopWidth: 0.5 } }}>
      <Tabs.Screen name="index" options={{ title: "الرئيسية", tabBarIcon: ({ color }) => <MaterialCommunityIcons size={23} name="home-variant" color={String(color)} /> }} />
      <Tabs.Screen name="train" options={{ title: "السيميلاتور", tabBarIcon: ({ color }) => <MaterialCommunityIcons size={23} name="calendar-month-outline" color={String(color)} /> }} />
      <Tabs.Screen name="simulator" options={{ title: "Simulator Live", tabBarIcon: ({ color }) => <MaterialCommunityIcons size={23} name="train" color={String(color)} /> }} />
        <Tabs.Screen name="settings" options={{ title: "الإعدادات", tabBarIcon: ({ color }) => <MaterialCommunityIcons size={23} name="cog-outline" color={String(color)} /> }} />
    </Tabs>
  );
}
