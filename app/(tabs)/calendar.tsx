import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";

import { C, DirectionLabel, EmptyDataCard, SectionHeading, TripCard } from "@/components/rail-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useScheduleStore } from "@/lib/local-store";
import { dateKey, getTripsForDate, isDateInScheduleRange, monthLabel, shortDateLabel, type Direction } from "@/lib/schedule";

function buildMonthDays(cursor: Date) {
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const count = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  const leading = first.getDay();
  return [...Array(leading).fill(null), ...Array.from({ length: count }, (_, index) => new Date(cursor.getFullYear(), cursor.getMonth(), index + 1))];
}

export default function CalendarScreen() {
  const { schedule, holidays } = useScheduleStore();
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(today);
  const [direction, setDirection] = useState<Direction>("to-gobaa");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const days = useMemo(() => buildMonthDays(cursor), [cursor]);
  const selectedTrips = schedule.trips.length && isDateInScheduleRange(selected) ? getTripsForDate(schedule.trips, selected, direction, holidays) : [];

  const moveMonth = (amount: number) => setCursor((value) => new Date(value.getFullYear(), value.getMonth() + amount, 1));
  const chooseNow = () => { const now = new Date(); setSelected(now); setCursor(new Date(now.getFullYear(), now.getMonth(), 1)); };

  return (
    <ScreenContainer containerClassName="bg-[#F6F3ED]" safeAreaClassName="bg-[#F6F3ED]" edges={["top", "left", "right"]}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 34, direction: "rtl" }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingTop: 19, paddingBottom: 17, flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center" }}><View><Text style={{ color: C.navy, fontSize: 27, fontWeight: "900", textAlign: "right" }}>التقويم</Text><Text style={{ color: C.muted, fontSize: 13, textAlign: "right", marginTop: 3 }}>اختر يوماً لمعرفة الرحلات الفعلية</Text></View><Pressable onPress={chooseNow} style={{ borderWidth: 1, borderColor: C.teal, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9 }}><Text style={{ color: C.teal, fontWeight: "900", fontSize: 13 }}>الآن</Text></Pressable></View>
        {!schedule.trips.length ? <EmptyDataCard onImport={() => router.push("/import")} /> : <>
          <View style={{ backgroundColor: C.white, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: C.border }}>
            <View style={{ flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", marginBottom: 17 }}><Pressable onPress={() => moveMonth(1)}><MaterialCommunityIcons name="chevron-left" size={26} color={C.navy} /></Pressable><Text style={{ color: C.ink, fontSize: 17, fontWeight: "900" }}>{monthLabel(cursor)}</Text><Pressable onPress={() => moveMonth(-1)}><MaterialCommunityIcons name="chevron-right" size={26} color={C.navy} /></Pressable></View>
            <View style={{ flexDirection: "row-reverse", marginBottom: 7 }}>{["ح", "ن", "ث", "ر", "خ", "ج", "س"].map((day) => <Text key={day} style={{ flex: 1, color: C.muted, fontSize: 11, textAlign: "center", fontWeight: "800" }}>{day}</Text>)}</View>
            <View style={{ flexDirection: "row-reverse", flexWrap: "wrap" }}>{days.map((day, index) => { const isSelected = day && dateKey(day) === dateKey(selected); const isToday = day && dateKey(day) === dateKey(today); const isHoliday = day && holidays.some((item) => item.date === dateKey(day)); return <Pressable key={day ? dateKey(day) : `empty-${index}`} disabled={!day} onPress={() => day && setSelected(day)} style={{ width: "14.2857%", aspectRatio: 1, padding: 3 }}><View style={{ flex: 1, borderRadius: 11, alignItems: "center", justifyContent: "center", backgroundColor: isSelected ? C.teal : isToday ? C.tealSoft : "transparent", borderWidth: isHoliday && !isSelected ? 1 : 0, borderColor: C.gold }}><Text style={{ color: isSelected ? C.white : isToday ? C.teal : C.ink, fontSize: 13, fontWeight: isSelected || isToday ? "900" : "600" }}>{day?.getDate() ?? ""}</Text>{isHoliday ? <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: isSelected ? C.white : C.gold, position: "absolute", bottom: 5 }} /> : null}</View></Pressable>; })}</View>
          </View>
          <View style={{ flexDirection: "row-reverse", backgroundColor: C.white, borderRadius: 13, padding: 4, marginVertical: 16, borderWidth: 1, borderColor: C.border }}>{(["to-gobaa", "to-tunis"] as Direction[]).map((item) => <Pressable key={item} onPress={() => setDirection(item)} style={{ flex: 1, borderRadius: 10, alignItems: "center", paddingVertical: 11, backgroundColor: direction === item ? C.navy : C.white }}><Text style={{ color: direction === item ? C.white : C.muted, fontSize: 12, fontWeight: "900" }}>{item === "to-gobaa" ? "تونس ← القباعة" : "القباعة ← تونس"}</Text></Pressable>)}</View>
          <View style={{ backgroundColor: C.tealSoft, borderRadius: 17, padding: 15, marginBottom: 18 }}><DirectionLabel direction={direction} /><Text style={{ color: C.ink, fontSize: 14, fontWeight: "800", marginTop: 9, textAlign: "right" }}>{shortDateLabel(selected)}</Text><Text style={{ color: C.muted, fontSize: 12, marginTop: 4, textAlign: "right" }}>{isDateInScheduleRange(selected) ? `${selectedTrips.length} رحلة تعمل فعلياً حسب كود اليوم والعطل` : "خارج فترة صلاحية الجدول"}</Text></View>
          <SectionHeading title="الرحلات" detail={selectedTrips.length ? `${selectedTrips.length} رحلة` : "لا توجد"} />
          {selectedTrips.map((summary) => <TripCard key={summary.trip.id} summary={summary} expanded={expandedId === summary.trip.id} onPress={() => setExpandedId(expandedId === summary.trip.id ? null : summary.trip.id)} />)}
        </>}
      </ScrollView>
    </ScreenContainer>
  );
}
