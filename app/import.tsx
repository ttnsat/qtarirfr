import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { StatusBar } from "expo-status-bar";

import { C, LogoMark } from "@/components/rail-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useScheduleStore } from "@/lib/local-store";
import { validateSchedulePayload } from "@/lib/schedule";

const FORMAT = `{
  "validFrom": "2026-09-01",
  "validTo": "2027-06-30",
  "sourceTitle": "Horaires des Trains Banlieue de Tunis – Hiver 2026-2027",
  "trips": [
    {
      "id": "...",
      "trainNumber": "...",
      "direction": "to-gobaa",
      "serviceCode": "-",
      "times": ["HH:mm", "HH:mm", "HH:mm", "HH:mm", "HH:mm", "HH:mm", "HH:mm", "HH:mm", "HH:mm", "HH:mm"]
    }
  ]
}`;

export default function ImportScreen() {
  const { importSchedule, schedule } = useScheduleStore();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleImport = async () => {
    setError(""); setSuccess("");
    try {
      const parsed: unknown = JSON.parse(text);
      const result = validateSchedulePayload(parsed);
      if (!result.ok) { setError(result.error); return; }
      await importSchedule(result.payload);
      setSuccess(`تم استيراد ${result.payload.trips.length} رحلة بعد التحقق من الخلايا العشر لكل رحلة.`);
      setTimeout(() => router.back(), 700);
    } catch {
      setError("تعذر قراءة JSON. الصق ملفاً كاملاً بعد مراجعته بصرياً مع الصورة الأصلية.");
    }
  };

  return (
    <ScreenContainer containerClassName="bg-[#F6F3ED]" safeAreaClassName="bg-[#F6F3ED]" edges={["top", "left", "right"]}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 38, direction: "rtl" }} keyboardShouldPersistTaps="handled">
        <View style={{ paddingTop: 15, paddingBottom: 17, flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }}><Pressable onPress={() => router.back()} style={{ padding: 8 }}><MaterialCommunityIcons name="arrow-right" size={24} color={C.navy} /></Pressable><View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 9 }}><LogoMark small /><Text style={{ color: C.navy, fontSize: 22, fontWeight: "900" }}>استيراد الجدول</Text></View></View>
        <View style={{ backgroundColor: C.goldSoft, borderRadius: 18, padding: 16, flexDirection: "row-reverse", alignItems: "flex-start", gap: 10, marginBottom: 16 }}><MaterialCommunityIcons name="shield-alert-outline" size={24} color="#A67816" /><View style={{ flex: 1 }}><Text style={{ color: "#795615", fontWeight: "900", fontSize: 15, textAlign: "right" }}>لا نستورد أي وقت بالتخمين</Text><Text style={{ color: "#795615", fontSize: 12, lineHeight: 19, marginTop: 5, textAlign: "right" }}>الصورة الأصلية غير متاحة داخل بيئة البناء. راجع كل رقم قطار وكل خلية بصرياً من جدول SNCFT، ثم الصق JSON الموثوق أدناه.</Text></View></View>
        <Text style={{ color: C.ink, fontSize: 18, fontWeight: "900", textAlign: "right", marginBottom: 8 }}>ملف البيانات المراجع</Text>
        <TextInput value={text} onChangeText={setText} multiline numberOfLines={13} textAlignVertical="top" placeholder={FORMAT} placeholderTextColor="#9AA8AF" style={{ minHeight: 270, backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 14, color: C.ink, fontFamily: "monospace", fontSize: 12, textAlign: "left", writingDirection: "ltr" }} />
        {error ? <View style={{ backgroundColor: C.dangerSoft, borderRadius: 12, padding: 12, marginTop: 10 }}><Text style={{ color: C.danger, fontSize: 13, lineHeight: 20, textAlign: "right" }}>{error}</Text></View> : null}
        {success ? <View style={{ backgroundColor: C.tealSoft, borderRadius: 12, padding: 12, marginTop: 10 }}><Text style={{ color: C.teal, fontSize: 13, lineHeight: 20, textAlign: "right" }}>{success}</Text></View> : null}
        <Pressable onPress={handleImport} style={({ pressed }) => ({ backgroundColor: pressed ? C.navySoft : C.navy, borderRadius: 14, alignItems: "center", paddingVertical: 14, marginTop: 14 })}><Text style={{ color: C.white, fontSize: 15, fontWeight: "900" }}>تحقق واستورد البيانات</Text></Pressable>
        {schedule.trips.length ? <Text style={{ color: C.muted, fontSize: 12, lineHeight: 19, textAlign: "right", marginTop: 12 }}>يوجد حالياً جدول محلي محمّل. الاستيراد الجديد سيستبدله بعد نجاح التحقق فقط.</Text> : null}
        <View style={{ marginTop: 24, backgroundColor: C.white, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: C.border }}><Text style={{ color: C.ink, fontWeight: "900", textAlign: "right" }}>مخطط التحقق</Text><Text style={{ color: C.muted, fontSize: 12, lineHeight: 20, marginTop: 7, textAlign: "right" }}>كل رحلة تحتاج: رقم قطار، اتجاه، رمز تشغيل (- أو A أو B)، و10 أوقات بالترتيب. الفترة إلزاماً 01-09-2026 إلى 30-06-2027. لا يوجد OCR تلقائي داخل التطبيق.</Text></View>
      </ScrollView>
    </ScreenContainer>
  );
}
