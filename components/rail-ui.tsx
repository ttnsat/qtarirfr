import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

import { type Direction, type TripSummary } from "@/lib/schedule";

export const C = {
  navy: "#102A43",
  navySoft: "#193B5A",
  paper: "#F6F3ED",
  white: "#FFFFFF",
  ink: "#14212B",
  muted: "#657786",
  border: "#DFE5E8",
  teal: "#1F9D8B",
  tealSoft: "#DDF2EE",
  gold: "#D9A441",
  goldSoft: "#FFF3D5",
  danger: "#C7534A",
  dangerSoft: "#FCE7E5",
};

export function LogoMark({ small = false }: { small?: boolean }) {
  const size = small ? 38 : 58;
  return (
    <View style={{ width: size, height: size, borderRadius: small ? 12 : 17, backgroundColor: C.teal, alignItems: "center", justifyContent: "center" }}>
      <MaterialCommunityIcons name="train" size={small ? 22 : 32} color={C.white} />
      <View style={{ position: "absolute", bottom: small ? 7 : 10, width: small ? 20 : 30, height: 2, backgroundColor: C.gold }} />
    </View>
  );
}

export function DirectionLabel({ direction }: { direction: Direction }) {
  const toGobaa = direction === "to-gobaa";
  return (
    <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 6 }}>
      <MaterialCommunityIcons name={toGobaa ? "arrow-left-top" : "arrow-right-top"} size={16} color={C.teal} />
      <Text style={{ color: C.navy, fontWeight: "800", fontSize: 15 }}>{toGobaa ? "تونس ← القباعة المدينة" : "القباعة المدينة ← تونس"}</Text>
    </View>
  );
}

export function StatusPill({ code }: { code: string }) {
  const daily = code === "-";
  const special = code === "B";
  const backgroundColor = daily ? C.tealSoft : special ? C.goldSoft : "#E8EEF7";
  const color = daily ? C.teal : special ? "#936B11" : C.navySoft;
  return <View style={{ backgroundColor, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 9 }}><Text style={{ color, fontWeight: "900", fontSize: 14 }}>{code === "-" ? "كل يوم" : code === "A" ? "غير مبرمج في العطل" : "الأحد والعطل فقط"}</Text></View>;
}

export function EmptyDataCard({ onImport }: { onImport: () => void }) {
  return (
    <View style={{ backgroundColor: C.white, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: C.border, gap: 13 }}>
      <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 12 }}>
        <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: C.goldSoft, alignItems: "center", justifyContent: "center" }}><MaterialCommunityIcons name="file-alert-outline" size={23} color="#A67816" /></View>
        <View style={{ flex: 1, alignItems: "flex-end" }}>
          <Text style={{ color: C.ink, fontSize: 17, fontWeight: "900", textAlign: "right" }}>بيانات الرحلات غير مكتملة</Text>
          <Text style={{ color: C.muted, fontSize: 13, lineHeight: 20, textAlign: "right", marginTop: 4 }}>لم تصل صورة جدول SNCFT إلى بيئة البناء. لا نعرض أوقاتاً غير مؤكدة.</Text>
        </View>
      </View>
      <Pressable onPress={onImport} style={({ pressed }) => ({ backgroundColor: pressed ? C.navySoft : C.navy, borderRadius: 13, paddingVertical: 13, alignItems: "center" })}>
        <Text style={{ color: C.white, fontWeight: "900", fontSize: 15 }}>استيراد الجدول المراجع</Text>
      </Pressable>
    </View>
  );
}

export function TripCard({ summary, expanded, onPress }: { summary: TripSummary; expanded: boolean; onPress: () => void }) {
  const { trip, startStation, endStation, startTime, endTime, duration } = summary;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ backgroundColor: C.white, borderRadius: 18, padding: 11, borderWidth: 1, borderColor: pressed ? C.teal : C.border, opacity: pressed ? 0.92 : 1, marginBottom: 8 })}>
      <View style={{ flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "flex-start" }}>
        <View style={{ alignItems: "flex-end", flex: 1 }}>
          <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 8 }}><Text style={{ color: C.ink, fontSize: 16, fontWeight: "900" }}>قطار {trip.trainNumber}</Text><StatusPill code={trip.serviceCode} /></View>
          <Text style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>{startStation.ar} · {endStation.ar}</Text>
        </View>
        <View style={{ alignItems: "flex-start", marginLeft: 10 }}><Text style={{ color: C.navy, fontSize: 24, fontWeight: "900", fontVariant: ["tabular-nums"] }}>{startTime}</Text><Text style={{ color: C.muted, fontSize: 12 }}>{duration}</Text></View>
      </View>
      <View style={{ flexDirection: "row-reverse", alignItems: "center", marginTop: 15, gap: 7 }}>
        <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: C.teal }} /><View style={{ height: 1, backgroundColor: C.border, flex: 1 }} /><MaterialCommunityIcons name="train" size={18} color={C.teal} /><View style={{ height: 1, backgroundColor: C.border, flex: 1 }} /><View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: C.gold }} />
      </View>
      <View style={{ flexDirection: "row-reverse", justifyContent: "space-between", marginTop: 8 }}><Text style={{ color: C.muted, fontSize: 12 }}>{endStation.ar}</Text><Text style={{ color: C.muted, fontSize: 12 }}>{endTime} وصول</Text></View>
      {expanded ? <View style={{ borderTopWidth: 1, borderTopColor: C.border, marginTop: 14, paddingTop: 12, gap: 8 }}>{trip.times.map((time, index) => <View key={`${trip.id}-${index}`} style={{ flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center" }}><Text style={{ color: C.ink, fontSize: 13, fontWeight: "700" }}>{trip.direction === "to-gobaa" ? `المحطة ${index + 1}` : `المحطة ${10 - index}`} · {trip.direction === "to-gobaa" ? "" : ""}{trip.direction === "to-gobaa" ? ["تونس", "السيدة المنوبية", "الملاسين", "الروضة", "باردو", "البرطال", "منوبة", "حي البرتقال", "القباعة", "القباعة المدينة"][index] : ["القباعة المدينة", "القباعة", "حي البرتقال", "منوبة", "البرطال", "باردو", "الروضة", "الملاسين", "السيدة المنوبية", "تونس"][index]}</Text><Text style={{ color: C.navy, fontSize: 15, fontWeight: "900", fontVariant: ["tabular-nums"] }}>{time}</Text></View>)}</View> : null}
      <View style={{ alignItems: "center", marginTop: 12 }}><Text style={{ color: C.teal, fontSize: 12, fontWeight: "800" }}>{expanded ? "إخفاء المحطات" : "عرض أوقات المحطات العشر"}</Text></View>
    </Pressable>
  );
}

export function SectionHeading({ title, detail }: { title: string; detail?: string }) {
  return <View style={{ flexDirection: "row-reverse", alignItems: "baseline", justifyContent: "space-between", marginBottom: 12 }}><Text style={{ color: C.ink, fontWeight: "900", fontSize: 19, textAlign: "right" }}>{title}</Text>{detail ? <Text style={{ color: C.muted, fontSize: 12 }}>{detail}</Text> : null}</View>;
}
