import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";

import { EmptyDataCard, C, LogoMark, SectionHeading, TripCard } from "@/components/rail-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useScheduleStore } from "@/lib/local-store";
import { dateKey, findNextOperatingDay, getTripsForDate, getUpcomingTrips, isDateInScheduleRange, isScheduleExpired, shortDateLabel, type Direction } from "@/lib/schedule";

function currentTimeLabel(date: Date) {
  return date.toLocaleTimeString("ar-TN", { hour: "2-digit", minute: "2-digit" });
}

export default function HomeScreen() {
  const { schedule, holidays, ready } = useScheduleStore();
  const [direction, setDirection] = useState<Direction>("to-gobaa");
  const [now, setNow] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const inRange = isDateInScheduleRange(now);
  const trips = useMemo(() => ready && inRange ? getTripsForDate(schedule.trips, now, direction, holidays) : [], [direction, holidays, inRange, now, ready, schedule.trips]);
  const upcoming = useMemo(() => ready && inRange ? getUpcomingTrips(schedule.trips, now, direction, holidays, nowMinutes) : [], [direction, holidays, inRange, now, nowMinutes, ready, schedule.trips]);
  const nextDay = useMemo(() => ready && inRange && !upcoming.length ? findNextOperatingDay(schedule.trips, now, direction, holidays) : null, [direction, holidays, inRange, now, ready, schedule.trips, upcoming.length]);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 450);
  };

  return (
    <ScreenContainer containerClassName="bg-[#F6F3ED]" safeAreaClassName="bg-[#F6F3ED]" edges={["top", "left", "right"]}>
      <StatusBar style="dark" />
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.teal} />} contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 34, direction: "rtl" }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingTop: 15, paddingBottom: 18, flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }}>
          <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 11 }}><LogoMark small /><View><Text style={{ color: C.navy, fontSize: 22, fontWeight: "900", textAlign: "right" }}>قطاري</Text><Text style={{ color: C.muted, fontSize: 11, textAlign: "right" }}>RFR تونس · دون إنترنت</Text></View></View>
          <View style={{ alignItems: "flex-start" }}><Text style={{ color: C.muted, fontSize: 12 }}>الآن</Text><Text style={{ color: C.navy, fontSize: 20, fontWeight: "900", fontVariant: ["tabular-nums"] }}>{currentTimeLabel(now)}</Text></View>
        </View>

        <View style={{ backgroundColor: C.navy, borderRadius: 22, padding: 18, marginBottom: 16 }}>
          <View style={{ flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center" }}><Text style={{ color: "#D9EAF2", fontSize: 13 }}>{shortDateLabel(now)}</Text><MaterialCommunityIcons name="calendar-clock-outline" size={22} color={C.gold} /></View>
          <Text style={{ color: C.white, fontSize: 24, fontWeight: "900", marginTop: 12, textAlign: "right" }}>خطّط مشوارك بهدوء</Text>
          <Text style={{ color: "#B8CBD8", fontSize: 13, lineHeight: 20, marginTop: 6, textAlign: "right" }}>الأوقات المعروضة تبقى على جهازك، ولا تحتاج اتصالاً بالإنترنت بعد استيراد الجدول الموثوق.</Text>
        </View>

        <View style={{ flexDirection: "row-reverse", backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 14, padding: 4, marginBottom: 18 }}>
          {(["to-gobaa", "to-tunis"] as Direction[]).map((item) => <Pressable key={item} onPress={() => setDirection(item)} style={{ flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: "center", backgroundColor: direction === item ? C.teal : C.white }}><Text style={{ color: direction === item ? C.white : C.muted, fontWeight: "900", fontSize: 13 }}>{item === "to-gobaa" ? "تونس ← القباعة" : "القباعة ← تونس"}</Text></Pressable>)}
        </View>

        {isScheduleExpired(now) ? <View style={{ backgroundColor: C.dangerSoft, borderRadius: 16, padding: 15, flexDirection: "row-reverse", alignItems: "center", gap: 10, marginBottom: 14 }}><MaterialCommunityIcons name="calendar-alert" size={23} color={C.danger} /><Text style={{ color: C.danger, flex: 1, fontSize: 13, fontWeight: "800", lineHeight: 20, textAlign: "right" }}>انتهت صلاحية جدول الشتاء في 30 جوان 2027. لا تعرض الرحلات على أنها سارية حتى استيراد جدول جديد.</Text></View> : null}
        {!isScheduleExpired(now) && !inRange ? <View style={{ backgroundColor: C.goldSoft, borderRadius: 16, padding: 15, flexDirection: "row-reverse", alignItems: "center", gap: 10, marginBottom: 14 }}><MaterialCommunityIcons name="calendar-question" size={23} color="#A67816" /><Text style={{ color: "#795615", flex: 1, fontSize: 13, fontWeight: "800", lineHeight: 20, textAlign: "right" }}>التاريخ خارج فترة هذا الجدول: 01 سبتمبر 2026 – 30 جوان 2027.</Text></View> : null}

        {!schedule.trips.length ? <EmptyDataCard onImport={() => router.push("/import")} /> : <>
          <SectionHeading title="رحلتك التالية" detail={dateKey(now)} />
          {upcoming.slice(0, 2).map((summary, index) => <View key={summary.trip.id}><View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 7, marginBottom: 7 }}><View style={{ backgroundColor: index === 0 ? C.teal : C.gold, width: 7, height: 7, borderRadius: 4 }} /><Text style={{ color: index === 0 ? C.teal : "#98721A", fontSize: 12, fontWeight: "900" }}>{index === 0 ? "القطار القادم" : "الذي يليه"}</Text></View><TripCard summary={summary} expanded={expandedId === summary.trip.id} onPress={() => setExpandedId(expandedId === summary.trip.id ? null : summary.trip.id)} /></View>)}
          {!upcoming.length ? <View style={{ backgroundColor: C.white, borderColor: C.border, borderWidth: 1, borderRadius: 17, padding: 16, marginBottom: 17, flexDirection: "row-reverse", gap: 10, alignItems: "center" }}><MaterialCommunityIcons name="clock-check-outline" size={23} color={C.muted} /><View style={{ flex: 1 }}><Text style={{ color: C.ink, fontWeight: "900", textAlign: "right" }}>لا توجد رحلات أخرى اليوم</Text><Text style={{ color: C.muted, fontSize: 12, marginTop: 4, textAlign: "right" }}>{nextDay ? `أقرب يوم تشغيل: ${shortDateLabel(nextDay.date)}` : "لا يوجد يوم تشغيل تالٍ ضمن فترة الجدول."}</Text></View></View> : null}
          <SectionHeading title="رحلات اليوم" detail={`${trips.length} رحلة`} />
          {trips.map((summary) => <TripCard key={summary.trip.id} summary={summary} expanded={expandedId === summary.trip.id} onPress={() => setExpandedId(expandedId === summary.trip.id ? null : summary.trip.id)} />)}
          {!trips.length ? <Text style={{ color: C.muted, textAlign: "right", marginTop: 4 }}>لا توجد رحلات تعمل بهذا الاتجاه في التاريخ المحدد.</Text> : null}
        </>}
      </ScrollView>
    </ScreenContainer>
  );
}
