import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Switch, Text, TextInput, View } from "react-native";
import { StatusBar } from "expo-status-bar";

import { C, SectionHeading } from "@/components/rail-ui";
import { ScreenContainer } from "@/components/screen-container";
import { type ReminderLead, useScheduleStore } from "@/lib/local-store";
import { dateFromKey, dateKey, isDateInScheduleRange, SCHEDULE_VALID_FROM, SCHEDULE_VALID_TO } from "@/lib/schedule";

export default function SettingsScreen() {
  const { schedule, holidays, reminderEnabled, reminderLead, addHoliday, removeHoliday, setReminderEnabled, setReminderLead, clearSchedule } = useScheduleStore();
  const [holidayDate, setHolidayDate] = useState("");
  const [holidayName, setHolidayName] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [message, setMessage] = useState("");

  const add = async () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(holidayDate) || dateKey(dateFromKey(holidayDate)) !== holidayDate) { setMessage("اكتب التاريخ بصيغة YYYY-MM-DD صحيحة."); return; }
    if (!isDateInScheduleRange(dateFromKey(holidayDate))) { setMessage("أضف فقط تاريخاً داخل فترة الجدول."); return; }
    await addHoliday({ date: holidayDate, name: holidayName.trim() || "عطلة مضافة يدوياً", confirmed });
    setMessage("تم حفظ العطلة. إدخال التاريخ نفسه مرة أخرى يعدّل اسمها وحالتها.");
    setHolidayDate(""); setHolidayName("");
  };

  const toggleReminder = async (value: boolean) => {
    const ok = await setReminderEnabled(value);
    if (!ok) setMessage("تعذر تفعيل الإشعار. تحقق من صلاحية الإشعارات ووجود رحلة قادمة.");
    else setMessage(value ? `تم تفعيل التذكير المحلي قبل ${reminderLead} دقيقة.` : "تم إيقاف التذكيرات المحلية.");
  };

  const chooseLead = async (lead: ReminderLead) => {
    const ok = await setReminderLead(lead);
    if (!ok) setMessage("تعذر تحديث موعد التذكير.");
    else setMessage(`سيصل التذكير قبل ${lead} دقيقة من الانطلاق.`);
  };

  return (
    <ScreenContainer containerClassName="bg-[#F6F3ED]" safeAreaClassName="bg-[#F6F3ED]" edges={["top", "left", "right"]}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 40, direction: "rtl" }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingTop: 19, paddingBottom: 17 }}><Text style={{ color: C.navy, fontSize: 27, fontWeight: "900", textAlign: "right" }}>الإعدادات</Text><Text style={{ color: C.muted, fontSize: 13, marginTop: 3, textAlign: "right" }}>بياناتك تبقى على هذا الهاتف</Text></View>
        <View style={{ backgroundColor: C.white, borderRadius: 18, borderWidth: 1, borderColor: C.border, padding: 16, marginBottom: 18 }}><View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 11 }}><View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: schedule.trips.length ? C.tealSoft : C.goldSoft, alignItems: "center", justifyContent: "center" }}><MaterialCommunityIcons name={schedule.trips.length ? "database-check-outline" : "database-alert-outline"} size={22} color={schedule.trips.length ? C.teal : "#A67816"} /></View><View style={{ flex: 1 }}><Text style={{ color: C.ink, fontWeight: "900", fontSize: 16, textAlign: "right" }}>{schedule.trips.length ? "الجدول محمّل" : "لم يتم تحميل جدول"}</Text><Text style={{ color: C.muted, fontSize: 12, marginTop: 3, textAlign: "right" }}>{schedule.trips.length ? `${schedule.trips.length} رحلة · ${schedule.sourceTitle}` : "لن تظهر أي أوقات قبل استيراد بيانات مكتملة."}</Text></View></View><Pressable onPress={() => router.push("/import")} style={{ borderColor: C.navy, borderWidth: 1, borderRadius: 12, alignItems: "center", paddingVertical: 11, marginTop: 15 }}><Text style={{ color: C.navy, fontWeight: "900" }}>{schedule.trips.length ? "استبدال الجدول" : "استيراد جدول موثوق"}</Text></Pressable>{schedule.trips.length ? <Pressable onPress={() => { void clearSchedule(); setMessage("تم حذف الجدول المحلي."); }} style={{ alignItems: "center", paddingVertical: 11, marginTop: 3 }}><Text style={{ color: C.danger, fontSize: 13, fontWeight: "800" }}>حذف الجدول من هذا الجهاز</Text></Pressable> : null}</View>

        <SectionHeading title="التنبيهات" />
        <View style={{ backgroundColor: C.white, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: C.border, marginBottom: 22, gap: 13 }}><View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 12 }}><View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: C.tealSoft, alignItems: "center", justifyContent: "center" }}><MaterialCommunityIcons name="bell-outline" size={22} color={C.teal} /></View><View style={{ flex: 1 }}><Text style={{ color: C.ink, fontWeight: "900", fontSize: 16, textAlign: "right" }}>تذكير قبل الانطلاق</Text><Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 3, textAlign: "right" }}>إشعار محلي دون إنترنت للرحلة القادمة.</Text></View><Switch value={reminderEnabled} disabled={!schedule.trips.length} onValueChange={toggleReminder} trackColor={{ false: "#D6DEE2", true: C.tealSoft }} thumbColor={reminderEnabled ? C.teal : "#94A3AB"} /></View><View style={{ flexDirection: "row-reverse", gap: 8, alignItems: "center" }}><Text style={{ color: C.muted, fontSize: 12, fontWeight: "800" }}>الموعد:</Text>{([15, 5] as ReminderLead[]).map((lead) => <Pressable key={lead} onPress={() => void chooseLead(lead)} style={{ borderRadius: 10, paddingVertical: 8, paddingHorizontal: 13, backgroundColor: reminderLead === lead ? C.teal : C.paper, borderWidth: 1, borderColor: reminderLead === lead ? C.teal : C.border }}><Text style={{ color: reminderLead === lead ? C.white : C.ink, fontWeight: "900", fontSize: 12 }}>{lead} دقائق</Text></Pressable>)}</View></View>

        <SectionHeading title="العطل والأعياد" detail="قابلة للتعديل" />
        <View style={{ backgroundColor: C.white, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: C.border, marginBottom: 11 }}><Text style={{ color: C.muted, fontSize: 12, lineHeight: 19, textAlign: "right", marginBottom: 12 }}>أدخل التواريخ الرسمية يدوياً. لا يفترض التطبيق تاريخ العيد الإسلامي من اسم الشهر، ويمكنك تبديل حالة «مؤكد» بعد صدور الإعلان الرسمي.</Text><TextInput value={holidayDate} onChangeText={setHolidayDate} placeholder="YYYY-MM-DD" placeholderTextColor="#9AA8AF" style={{ borderWidth: 1, borderColor: C.border, borderRadius: 11, paddingHorizontal: 12, paddingVertical: 11, color: C.ink, textAlign: "right", marginBottom: 9 }} /><TextInput value={holidayName} onChangeText={setHolidayName} placeholder="اسم العطلة" placeholderTextColor="#9AA8AF" style={{ borderWidth: 1, borderColor: C.border, borderRadius: 11, paddingHorizontal: 12, paddingVertical: 11, color: C.ink, textAlign: "right", marginBottom: 9 }} /><View style={{ flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center" }}><Pressable onPress={() => setConfirmed(!confirmed)} style={{ flexDirection: "row-reverse", alignItems: "center", gap: 8 }}><View style={{ width: 20, height: 20, borderRadius: 6, borderWidth: 1, borderColor: confirmed ? C.teal : C.border, backgroundColor: confirmed ? C.teal : C.white, alignItems: "center", justifyContent: "center" }}>{confirmed ? <MaterialCommunityIcons name="check" size={15} color={C.white} /> : null}</View><Text style={{ color: C.muted, fontSize: 13 }}>تاريخ مؤكد</Text></Pressable><Pressable onPress={add} style={{ backgroundColor: C.navy, paddingHorizontal: 17, paddingVertical: 11, borderRadius: 11 }}><Text style={{ color: C.white, fontWeight: "900" }}>حفظ العطلة</Text></Pressable></View></View>
        {holidays.map((holiday) => <View key={holiday.date} style={{ backgroundColor: C.white, borderRadius: 13, borderWidth: 1, borderColor: C.border, padding: 13, marginBottom: 8, flexDirection: "row-reverse", alignItems: "center" }}><Pressable onPress={() => { void removeHoliday(holiday.date); setMessage("تم حذف العطلة."); }}><MaterialCommunityIcons name="trash-can-outline" size={20} color={C.danger} /></Pressable><View style={{ flex: 1, marginRight: 11 }}><Text style={{ color: C.ink, fontWeight: "800", textAlign: "right" }}>{holiday.name}</Text><Text style={{ color: C.muted, fontSize: 12, marginTop: 3, textAlign: "right" }}>{holiday.date} · {holiday.confirmed ? "مؤكد" : "قابل للتعديل"}</Text></View></View>)}
        {message ? <Text style={{ color: C.teal, fontSize: 12, lineHeight: 18, textAlign: "right", marginTop: 7 }}>{message}</Text> : null}

        <SectionHeading title="صلاحية الجدول" />
        <View style={{ backgroundColor: C.navy, borderRadius: 17, padding: 16 }}><Text style={{ color: "#C8DCE6", fontSize: 12, textAlign: "right" }}>المصدر المعتمد</Text><Text style={{ color: C.white, fontWeight: "900", fontSize: 14, textAlign: "right", marginTop: 5 }}>Horaires des Trains Banlieue de Tunis – Hiver 2026-2027</Text><View style={{ flexDirection: "row-reverse", justifyContent: "space-between", marginTop: 15 }}><Text style={{ color: C.gold, fontWeight: "900", fontSize: 13 }}>{SCHEDULE_VALID_TO}</Text><Text style={{ color: "#C8DCE6", fontSize: 12 }}>من</Text><Text style={{ color: C.gold, fontWeight: "900", fontSize: 13 }}>{SCHEDULE_VALID_FROM}</Text></View></View>
      </ScrollView>
    </ScreenContainer>
  );
}
