import { Tabs } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Platform, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HapticTab } from "@/components/haptic-tab";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const dark = scheme === "dark";
  const bottomPadding = Platform.OS === "web" ? 10 : Math.max(insets.bottom, 8);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: dark ? "#2CC5AE" : "#1F9D8B",
        tabBarInactiveTintColor: dark ? "#7E94A8" : "#7A8A93",
        tabBarButton: HapticTab,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "700",
        },
        tabBarStyle: {
          paddingTop: 7,
          paddingBottom: bottomPadding,
          height: 60 + bottomPadding,
          backgroundColor: dark ? "#101E2C" : "#FFFFFF",
          borderTopColor: dark ? "#22364B" : "#DFE5E8",
          borderTopWidth: 0.75,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "الرئيسية",
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons size={23} name="home-variant" color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="simulator"
        options={{
          title: "مباشر",
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons size={24} name="train" color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "الإعدادات",
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons size={23} name="cog-outline" color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen name="calendar" options={{ href: null }} />
    </Tabs>
  );
}
