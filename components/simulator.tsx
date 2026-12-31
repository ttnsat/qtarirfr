import React, { useEffect, useMemo, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
  useWindowDimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Line, Polygon, Rect } from "react-native-svg";

import {
  STATIONS,
  dateKey,
  isHolidayOrSunday,
  parseTime,
  type Direction,
  type Holiday,
  type TrainTrip,
} from "@/lib/schedule";

const FAV_KEY = "qtarirfr:fav-station:v1";
const THEME_KEY = "qtarirfr:sim-theme:v1";

// Balanced vertical coordinates matching relative travel durations while keeping every station legible
const ST_Y = [28, 76, 114, 152, 214, 266, 304, 342, 384, 434];
const MAP_H = 466;
const TRACK_GAP = 10;

type DirFilter = "all" | Direction;

interface SimulatorProps {
  trips: TrainTrip[];
  holidays: Holiday[];
}

interface ActiveTrain {
  key: string;
  n: string;
  direction: Direction;
  toGobaa: boolean;
  serviceCode: string;
  y: number;
  fromIdx: number;
  toIdx: number;
  arrM: number;
  startM: number;
  endM: number;
  stopped: boolean;
  waiting: boolean;
  totalPct: number;
  minsLeft: number;
  seq: { idx: number; m: number }[];
}

interface Palette {
  bg: string;
  surface: string;
  surfaceSoft: string;
  border: string;
  ink: string;
  muted: string;
  headerBg: string;
  headerText: string;
  teal: string;
  tealSoft: string;
  gold: string;
  gobaa: string;
  gobaaSoft: string;
  tunis: string;
  tunisSoft: string;
  stop: string;
  stopSoft: string;
  trackTrackBgOpacity: number;
}

const LIGHT: Palette = {
  bg: "#F3F5F8",
  surface: "#FFFFFF",
  surfaceSoft: "#EEF2F6",
  border: "#DCE4EC",
  ink: "#102A43",
  muted: "#5C7080",
  headerBg: "#102A43",
  headerText: "#FFFFFF",
  teal: "#1F9D8B",
  tealSoft: "#DFF4F0",
  gold: "#D9A441",
  gobaa: "#0B63CE",
  gobaaSoft: "#E6F0FC",
  tunis: "#D9303E",
  tunisSoft: "#FDECEE",
  stop: "#15803D",
  stopSoft: "#E7F6EC",
  trackTrackBgOpacity: 0.22,
};

const DARK: Palette = {
  bg: "#0B1520",
  surface: "#132232",
  surfaceSoft: "#1A2D42",
  border: "#243A52",
  ink: "#EFF4F8",
  muted: "#8FA4B7",
  headerBg: "#08111A",
  headerText: "#F4F8FB",
  teal: "#2CC5AE",
  tealSoft: "rgba(44, 197, 174, 0.18)",
  gold: "#E5B454",
  gobaa: "#4C9AFF",
  gobaaSoft: "rgba(76, 154, 255, 0.18)",
  tunis: "#FF6470",
  tunisSoft: "rgba(255, 100, 112, 0.18)",
  stop: "#34D399",
  stopSoft: "rgba(52, 211, 153, 0.18)",
  trackTrackBgOpacity: 0.28,
};

function fmtHM(m: number): string {
  const total = Math.max(0, Math.floor(m));
  const h = Math.floor(total / 60) % 24;
  const mm = total % 60;
  return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function safeMinutes(timeStr: string): number {
  const parsed = parseTime(timeStr);
  if (parsed !== null) return parsed;
  const parts = timeStr.split(":");
  return Number(parts[0] || 0) * 60 + Number(parts[1] || 0);
}

function tapHaptic() {
  if (Platform.OS !== "web") {
    void Haptics.selectionAsync().catch(() => {});
  }
}

export function Simulator({ trips, holidays }: SimulatorProps) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const systemScheme = useColorScheme();

  const [now, setNow] = useState(() => new Date());
  const [selectedStation, setSelectedStation] = useState<number>(4); // Default: باردو
  const [favStation, setFavStation] = useState<number>(4);
  const [selectedTrainKey, setSelectedTrainKey] = useState<string | null>(null);
  const [dirFilter, setDirFilter] = useState<DirFilter>("all");
  const [themeOverride, setThemeOverride] = useState<"light" | "dark" | null>(null);

  const [pulse] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1100,
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1100,
          useNativeDriver: Platform.OS !== "web",
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  useEffect(() => {
    void Promise.all([AsyncStorage.getItem(FAV_KEY), AsyncStorage.getItem(THEME_KEY)]).then(
      ([savedFav, savedTheme]) => {
        if (savedFav !== null) {
          const idx = Number(savedFav);
          if (Number.isInteger(idx) && idx >= 0 && idx < STATIONS.length) {
            setFavStation(idx);
            setSelectedStation(idx);
          }
        }
        if (savedTheme === "light" || savedTheme === "dark") {
          setThemeOverride(savedTheme);
        }
      },
    );
  }, []);

  const isDark = themeOverride ? themeOverride === "dark" : systemScheme === "dark";
  const P = isDark ? DARK : LIGHT;

  const toggleTheme = async () => {
    tapHaptic();
    const next: "light" | "dark" = isDark ? "light" : "dark";
    setThemeOverride(next);
    await AsyncStorage.setItem(THEME_KEY, next);
  };

  const togglePinStation = async (idx: number) => {
    tapHaptic();
    setFavStation(idx);
    await AsyncStorage.setItem(FAV_KEY, String(idx));
  };

  const t = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  const iso = dateKey(now);
  const offDay = useMemo(
    () => isHolidayOrSunday(now, holidays || []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [iso, holidays],
  );

  const activeTrips = useMemo(
    () =>
      (trips || []).filter((tr) =>
        tr.serviceCode === "A" ? !offDay : tr.serviceCode === "B" ? offDay : true,
      ),
    [trips, offDay],
  );

  // Compute typical inter-station travel duration (in minutes) from real schedule trips
  const segDurations = useMemo(() => {
    const sample =
      activeTrips.find((tr) => tr.direction === "to-gobaa") ||
      (trips || []).find((tr) => tr.direction === "to-gobaa");
    if (!sample) return [4, 2, 2, 6, 5, 2, 2, 3, 4];
    return Array.from({ length: STATIONS.length - 1 }, (_, i) =>
      Math.max(1, safeMinutes(sample.times[i + 1]) - safeMinutes(sample.times[i])),
    );
  }, [activeTrips, trips]);

  const nextTimes = (dir: Direction, idx: number, count = 3) =>
    activeTrips
      .filter((tr) => tr.direction === dir)
      .map((tr) => ({ n: tr.trainNumber, m: safeMinutes(tr.times[idx]), sc: tr.serviceCode }))
      .filter((x) => x.m >= t - 0.1)
      .sort((a, b) => a.m - b.m)
      .slice(0, count);

  const trains = useMemo<ActiveTrain[]>(() => {
    const out: ActiveTrain[] = [];
    const lastIdx = STATIONS.length - 1;

    for (const tr of activeTrips) {
      const toGobaa = tr.direction === "to-gobaa";
      const stops = tr.times.map((s, idx) => ({ idx, m: safeMinutes(s) }));
      const seq = toGobaa ? stops : [...stops].reverse();
      const startM = seq[0].m;
      const endM = seq[lastIdx].m;

      if (t < startM) {
        // Preserve existing first-train waiting indicator at القباعة 1 only (no invented waiting train at برشلونة)
        const dirStarts = activeTrips
          .filter((x) => x.direction === tr.direction)
          .map((x) => safeMinutes(x.times[toGobaa ? 0 : lastIdx]));
        const firstDep = Math.min(...dirStarts);
        if (!toGobaa && startM === firstDep && !out.some((x) => x.waiting && x.arrM === startM)) {
          out.push({
            key: `wait-${tr.trainNumber}`,
            n: tr.trainNumber,
            direction: "to-tunis",
            toGobaa: false,
            serviceCode: tr.serviceCode,
            y: ST_Y[lastIdx] - 8,
            fromIdx: lastIdx,
            toIdx: lastIdx - 1,
            arrM: startM,
            startM,
            endM,
            stopped: true,
            waiting: true,
            totalPct: 0,
            minsLeft: Math.max(0, startM - t),
            seq,
          });
        }
        continue;
      }

      if (t > endM) {
        // Preserve existing turnaround waiting display at القباعة 1 after a to-gobaa arrival
        if (toGobaa) {
          const nxt = activeTrips
            .filter(
              (x) =>
                x.direction === "to-tunis" &&
                safeMinutes(x.times[lastIdx]) > t &&
                safeMinutes(x.times[lastIdx]) >= endM,
            )
            .sort((a, b) => safeMinutes(a.times[lastIdx]) - safeMinutes(b.times[lastIdx]))[0];
          if (nxt) {
            const prevDep = Math.max(
              -1,
              ...activeTrips
                .filter((x) => x.direction === "to-tunis" && safeMinutes(x.times[lastIdx]) <= t)
                .map((x) => safeMinutes(x.times[lastIdx])),
            );
            const nxtDep = safeMinutes(nxt.times[lastIdx]);
            if (endM > prevDep && !out.some((x) => x.waiting && x.arrM === nxtDep)) {
              const nxtSeq = nxt.times
                .map((s, idx) => ({ idx, m: safeMinutes(s) }))
                .reverse();
              out.push({
                key: `wait-${nxt.trainNumber}`,
                n: nxt.trainNumber,
                direction: "to-tunis",
                toGobaa: false,
                serviceCode: nxt.serviceCode,
                y: ST_Y[lastIdx] - 8,
                fromIdx: lastIdx,
                toIdx: lastIdx - 1,
                arrM: nxtDep,
                startM: nxtSeq[0].m,
                endM: nxtSeq[lastIdx].m,
                stopped: true,
                waiting: true,
                totalPct: 0,
                minsLeft: Math.max(0, nxtDep - t),
                seq: nxtSeq,
              });
            }
          }
        }
        continue;
      }

      let y = ST_Y[seq[lastIdx].idx];
      let fromIdx = seq[lastIdx].idx;
      let toIdx = seq[lastIdx].idx;
      let arrM = seq[lastIdx].m;
      let stopped = false;

      for (let i = 0; i < lastIdx; i++) {
        if (t >= seq[i].m && t <= seq[i + 1].m) {
          const dwellEnd = seq[i + 1].m - 0.5;
          const r =
            t >= dwellEnd ? 1 : Math.max(0, (t - seq[i].m) / Math.max(0.1, dwellEnd - seq[i].m));
          y = ST_Y[seq[i].idx] + (ST_Y[seq[i + 1].idx] - ST_Y[seq[i].idx]) * r;
          stopped = r >= 1;
          if (stopped) {
            if (i + 2 <= lastIdx) {
              fromIdx = seq[i + 1].idx;
              toIdx = seq[i + 2].idx;
              arrM = seq[i + 2].m;
            } else {
              fromIdx = seq[i + 1].idx;
              toIdx = seq[i + 1].idx;
              arrM = seq[i + 1].m;
            }
          } else {
            fromIdx = seq[i].idx;
            toIdx = seq[i + 1].idx;
            arrM = seq[i + 1].m;
          }
          break;
        }
      }

      const totalPct = Math.min(100, Math.max(0, Math.round(((t - startM) / Math.max(1, endM - startM)) * 100)));
      out.push({
        key: `${tr.direction}-${tr.trainNumber}`,
        n: tr.trainNumber,
        direction: tr.direction,
        toGobaa,
        serviceCode: tr.serviceCode,
        y,
        fromIdx,
        toIdx,
        arrM,
        startM,
        endM,
        stopped,
        waiting: false,
        totalPct,
        minsLeft: Math.max(0, arrM - t),
        seq,
      });
    }

    return out
      .filter((tr) => (dirFilter === "all" ? true : tr.direction === dirFilter))
      .sort((a, b) => (a.toGobaa === b.toGobaa ? a.y - b.y : a.toGobaa ? -1 : 1));
  }, [activeTrips, t, dirFilter]);

  const favNextGobaa = nextTimes("to-gobaa", favStation, 1)[0];
  const favNextTunis = nextTimes("to-tunis", favStation, 1)[0];
  const selectedTrain = selectedTrainKey ? trains.find((tr) => tr.key === selectedTrainKey) ?? null : null;

  // Responsive inner map dimensions (zero horizontal overflow on narrow phones!)
  const mapWidth = Math.max(300, Math.min(width - 28, 520));
  const trackCenterX = Math.round(mapWidth * 0.44);
  const xGobaa = trackCenterX + TRACK_GAP;
  const xTunis = trackCenterX - TRACK_GAP;

  const clockHM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const clockSec = String(now.getSeconds()).padStart(2, "0");

  const handleSelectStation = (idx: number) => {
    tapHaptic();
    setSelectedStation(idx);
    setSelectedTrainKey(null);
  };

  const handleSelectTrain = (key: string) => {
    tapHaptic();
    setSelectedTrainKey((curr) => (curr === key ? null : key));
  };

  const pulseScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.85] });
  const pulseOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.65, 0] });

  const renderDepartureChips = (dir: Direction, color: string, soft: string) => {
    const list = nextTimes(dir, selectedStation, 3);
    if (!list.length) {
      return <Text style={{ color: P.muted, fontSize: 12, textAlign: "right" }}>انتهت رحلات اليوم</Text>;
    }
    return list.map((item) => {
      const wait = Math.max(0, Math.ceil(item.m - t));
      return (
        <View
          key={`${dir}-${item.n}-${item.m}`}
          style={{
            flexDirection: "row-reverse",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: soft,
            borderRadius: 10,
            paddingHorizontal: 9,
            paddingVertical: 6,
          }}
        >
          <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 6 }}>
            <Text style={{ color, fontSize: 14, fontWeight: "900", fontVariant: ["tabular-nums"] }}>
              {fmtHM(item.m)}
            </Text>
            <Text style={{ color: P.muted, fontSize: 11, fontWeight: "700" }}>({item.n})</Text>
          </View>
          <Text style={{ color, fontSize: 11, fontWeight: "800", fontVariant: ["tabular-nums"] }}>
            {wait <= 0 ? "الآن" : `بعد ${wait} د`}
          </Text>
        </View>
      );
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: P.bg }}>
      <StatusBar style="light" />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 28 }}
        showsVerticalScrollIndicator={false}
      >
        {/* LIVE HERO HEADER */}
        <View
          style={{
            backgroundColor: P.headerBg,
            paddingTop: Math.max(insets.top, 12) + 8,
            paddingBottom: 16,
            paddingHorizontal: 16,
            borderBottomLeftRadius: 24,
            borderBottomRightRadius: 24,
          }}
        >
          <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }}>
            <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 10, flex: 1 }}>
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 13,
                  backgroundColor: P.teal,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <MaterialCommunityIcons name="train" size={23} color="#FFFFFF" />
                <View style={{ position: "absolute", bottom: 6, width: 20, height: 2, backgroundColor: P.gold }} />
              </View>
              <View style={{ alignItems: "flex-end", flex: 1 }}>
                <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 6 }}>
                  <Text style={{ color: P.headerText, fontSize: 17, fontWeight: "900" }}>RFR الخط D</Text>
                  <View
                    style={{
                      backgroundColor: "rgba(31,157,139,0.28)",
                      paddingHorizontal: 7,
                      paddingVertical: 2,
                      borderRadius: 6,
                    }}
                  >
                    <Text style={{ color: "#99F6E4", fontSize: 10, fontWeight: "800" }}>دون إنترنت</Text>
                  </View>
                </View>
                <Text style={{ color: "rgba(255,255,255,0.75)", fontSize: 12, marginTop: 2 }}>
                  {offDay ? "جدول الأحد والعطل" : "جدول يوم عادي"} · شتاء 26-27
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <View style={{ alignItems: "flex-start" }}>
                <Text
                  style={{
                    color: P.headerText,
                    fontSize: 22,
                    fontWeight: "900",
                    fontVariant: ["tabular-nums"],
                    lineHeight: 24,
                  }}
                >
                  {clockHM}
                </Text>
                <Text
                  style={{
                    color: "rgba(255,255,255,0.7)",
                    fontSize: 11,
                    fontWeight: "700",
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  :{clockSec} ث
                </Text>
              </View>
              <Pressable
                onPress={() => void toggleTheme()}
                accessibilityLabel="تبديل المظهر الليلي والنهاري"
                style={({ pressed }) => ({
                  width: 36,
                  height: 36,
                  borderRadius: 12,
                  backgroundColor: pressed ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.12)",
                  alignItems: "center",
                  justifyContent: "center",
                })}
              >
                <MaterialCommunityIcons
                  name={isDark ? "weather-sunny" : "weather-night"}
                  size={20}
                  color={isDark ? P.gold : "#E2E8F0"}
                />
              </Pressable>
            </View>
          </View>

          {/* KPI STRIP */}
          <View style={{ flexDirection: "row-reverse", gap: 8, marginTop: 14 }}>
            <View style={[styles.kpiBox, { backgroundColor: "rgba(255,255,255,0.1)" }]}>
              <Text style={styles.kpiLabel}>في السير الآن</Text>
              <Text style={[styles.kpiVal, { color: P.headerText }]}>{trains.length}</Text>
            </View>
            <Pressable
              onPress={() => handleSelectStation(favStation)}
              style={[styles.kpiBox, { backgroundColor: "rgba(11,99,206,0.34)" }]}
            >
              <Text numberOfLines={1} style={styles.kpiLabel}>
                نحو القباعة 1
              </Text>
              <Text numberOfLines={1} style={[styles.kpiVal, { color: "#FFFFFF", fontSize: 14 }]}>
                {favStation === 9
                  ? "نهاية الخط"
                  : favNextGobaa
                    ? `${fmtHM(favNextGobaa.m)} (${Math.max(0, Math.ceil(favNextGobaa.m - t))}د)`
                    : "--:--"}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => handleSelectStation(favStation)}
              style={[styles.kpiBox, { backgroundColor: "rgba(217,48,62,0.34)" }]}
            >
              <Text numberOfLines={1} style={styles.kpiLabel}>
                نحو برشلونة
              </Text>
              <Text numberOfLines={1} style={[styles.kpiVal, { color: "#FFFFFF", fontSize: 14 }]}>
                {favStation === 0
                  ? "نهاية الخط"
                  : favNextTunis
                    ? `${fmtHM(favNextTunis.m)} (${Math.max(0, Math.ceil(favNextTunis.m - t))}د)`
                    : "--:--"}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* FILTER BAR */}
        <View
          style={{
            flexDirection: "row-reverse",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 14,
            paddingTop: 12,
            paddingBottom: 6,
            gap: 8,
          }}
        >
          <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 6, flexShrink: 1 }}>
            {(
              [
                { id: "all", label: "الكل" },
                { id: "to-gobaa", label: "القباعة 1" },
                { id: "to-tunis", label: "برشلونة" },
              ] as { id: DirFilter; label: string }[]
            ).map((opt) => {
              const active = dirFilter === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => {
                    tapHaptic();
                    setDirFilter(opt.id);
                  }}
                  style={{
                    paddingHorizontal: 11,
                    paddingVertical: 6,
                    borderRadius: 999,
                    backgroundColor: active ? P.headerBg : P.surface,
                    borderWidth: 1,
                    borderColor: active ? P.headerBg : P.border,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "800",
                      color: active ? "#FFFFFF" : P.muted,
                    }}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={() => handleSelectStation(favStation)}
            style={{
              flexDirection: "row-reverse",
              alignItems: "center",
              gap: 4,
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: 999,
              backgroundColor: P.tealSoft,
              borderWidth: 1,
              borderColor: P.teal,
            }}
          >
            <MaterialCommunityIcons name="star" size={13} color={P.teal} />
            <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: "800", color: P.teal }}>
              {STATIONS[favStation].ar}
            </Text>
          </Pressable>
        </View>

        <View style={{ paddingHorizontal: 14, gap: 12, marginTop: 6 }}>
          {/* ACTIVE TRAINS CARDS */}
          {trains.length === 0 ? (
            <View
              style={[
                styles.card,
                { backgroundColor: P.surface, borderColor: P.border, alignItems: "center", paddingVertical: 14 },
              ]}
            >
              <Text style={{ color: P.muted, fontSize: 13, fontWeight: "700", textAlign: "center" }}>
                لا يوجد قطار في السير حالياً — اضغط على أي محطة لعرض الرحلات القادمة.
              </Text>
            </View>
          ) : (
            <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: 8 }}>
              {trains.map((tr) => {
                const accent = tr.stopped ? P.stop : tr.toGobaa ? P.gobaa : P.tunis;
                const soft = tr.stopped ? P.stopSoft : tr.toGobaa ? P.gobaaSoft : P.tunisSoft;
                const isSel = selectedTrainKey === tr.key;
                const twoCols = trains.length >= 2;
                const statusText = tr.waiting
                  ? `يستنى في ${STATIONS[tr.fromIdx].ar}`
                  : tr.stopped
                    ? tr.fromIdx === tr.toIdx
                      ? `وصل · ${STATIONS[tr.toIdx].ar}`
                      : `متوقف · ${STATIONS[tr.fromIdx].ar}`
                    : `${STATIONS[tr.fromIdx].ar} ← ${STATIONS[tr.toIdx].ar}`;
                const etaText = tr.minsLeft < 1 ? "الآن" : `بعد ${Math.ceil(tr.minsLeft)} د`;

                return (
                  <Pressable
                    key={tr.key}
                    onPress={() => handleSelectTrain(tr.key)}
                    style={[
                      styles.trainCard,
                      {
                        width: twoCols ? "48.8%" : "100%",
                        backgroundColor: P.surface,
                        borderColor: isSel ? accent : P.border,
                        borderWidth: isSel ? 1.8 : 1,
                      },
                    ]}
                  >
                    <View
                      style={{
                        flexDirection: "row-reverse",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <View style={{ backgroundColor: soft, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 7 }}>
                        <Text style={{ color: accent, fontSize: 12, fontWeight: "900", fontVariant: ["tabular-nums"] }}>
                          قطار {tr.n}
                        </Text>
                      </View>
                      <Text style={{ color: accent, fontSize: 11, fontWeight: "800", fontVariant: ["tabular-nums"] }}>
                        {etaText}
                      </Text>
                    </View>
                    <Text
                      numberOfLines={1}
                      style={{ color: P.ink, fontSize: 12, fontWeight: "800", textAlign: "right", marginTop: 6 }}
                    >
                      {statusText}
                    </Text>
                    <View
                      style={{
                        flexDirection: "row-reverse",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginTop: 5,
                      }}
                    >
                      <Text style={{ color: P.muted, fontSize: 11, fontWeight: "700", fontVariant: ["tabular-nums"] }}>
                        {fmtHM(tr.arrM)}
                      </Text>
                      <Text style={{ color: P.muted, fontSize: 11, fontWeight: "700", fontVariant: ["tabular-nums"] }}>
                        {tr.totalPct}%
                      </Text>
                    </View>
                    <View
                      style={{
                        height: 4,
                        borderRadius: 2,
                        backgroundColor: P.surfaceSoft,
                        overflow: "hidden",
                        marginTop: 5,
                      }}
                    >
                      <View
                        style={{
                          height: "100%",
                          width: `${tr.waiting ? 6 : Math.max(6, tr.totalPct)}%`,
                          backgroundColor: accent,
                          borderRadius: 2,
                        }}
                      />
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}

          {/* INTERACTIVE CORRIDOR MAP CARD */}
          <View style={[styles.card, { backgroundColor: P.surface, borderColor: P.border, padding: 0, overflow: "hidden" }]}>
            {/* Legend Header */}
            <View
              style={{
                flexDirection: "row-reverse",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: 14,
                paddingVertical: 10,
                backgroundColor: P.surfaceSoft,
                borderBottomWidth: 1,
                borderBottomColor: P.border,
              }}
            >
              <Text style={{ color: P.ink, fontSize: 13, fontWeight: "900" }}>الخريطة الحية للخط D</Text>
              <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 10 }}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: P.gobaa }]} />
                  <Text style={{ color: P.muted, fontSize: 11, fontWeight: "700" }}>القباعة 1</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: P.tunis }]} />
                  <Text style={{ color: P.muted, fontSize: 11, fontWeight: "700" }}>برشلونة</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: P.stop }]} />
                  <Text style={{ color: P.muted, fontSize: 11, fontWeight: "700" }}>توقف</Text>
                </View>
              </View>
            </View>

            {/* Map Body: SVG geometry + crisp native Arabic/French overlay */}
            <View style={{ alignItems: "center", paddingVertical: 8 }}>
              <View style={{ width: mapWidth, height: MAP_H }}>
                {/* Column mini headers */}
                <View
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 8,
                    width: trackCenterX - 30,
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={{ color: P.gobaa, fontSize: 10, fontWeight: "800" }}>↓ القباعة 1</Text>
                  <Text style={{ color: P.tunis, fontSize: 10, fontWeight: "800" }}>↑ برشلونة</Text>
                </View>

                {/* Highlight Band for selected station */}
                <View
                  style={{
                    position: "absolute",
                    top: ST_Y[selectedStation] - 18,
                    left: 4,
                    right: 4,
                    height: 36,
                    borderRadius: 11,
                    backgroundColor: P.tealSoft,
                    opacity: 0.72,
                  }}
                />

                {/* SVG Tracks, Trails, Station Dots & Train Vehicles */}
                <Svg width={mapWidth} height={MAP_H} style={StyleSheet.absoluteFill}>
                  {/* Double base tracks */}
                  <Line
                    x1={xGobaa}
                    y1={ST_Y[0]}
                    x2={xGobaa}
                    y2={ST_Y[9]}
                    stroke={P.gobaa}
                    strokeWidth={4.5}
                    strokeLinecap="round"
                    opacity={P.trackTrackBgOpacity}
                  />
                  <Line
                    x1={xTunis}
                    y1={ST_Y[0]}
                    x2={xTunis}
                    y2={ST_Y[9]}
                    stroke={P.tunis}
                    strokeWidth={4.5}
                    strokeLinecap="round"
                    opacity={P.trackTrackBgOpacity}
                  />

                  {/* Active train completed-segment trail */}
                  {trains.map((tr) => (
                    <Line
                      key={`trail-${tr.key}`}
                      x1={tr.toGobaa ? xGobaa : xTunis}
                      y1={tr.toGobaa ? ST_Y[0] : ST_Y[9]}
                      x2={tr.toGobaa ? xGobaa : xTunis}
                      y2={tr.y}
                      stroke={tr.toGobaa ? P.gobaa : P.tunis}
                      strokeWidth={4.5}
                      strokeLinecap="round"
                      opacity={0.85}
                    />
                  ))}

                  {/* Station ticks and nodes */}
                  {STATIONS.map((st, i) => {
                    const y = ST_Y[i];
                    const isEnd = i === 0 || i === 9;
                    const isSel = selectedStation === i;
                    return (
                      <React.Fragment key={st.id}>
                        <Line
                          x1={xTunis - 3}
                          y1={y}
                          x2={xGobaa + 3}
                          y2={y}
                          stroke={isSel ? P.teal : P.border}
                          strokeWidth={2}
                        />
                        <Circle
                          cx={trackCenterX}
                          cy={y}
                          r={isEnd ? 8.5 : isSel ? 7 : 5.5}
                          fill={isEnd || isSel ? P.teal : P.surface}
                          stroke={isEnd || isSel ? P.teal : P.ink}
                          strokeWidth={2.5}
                        />
                        {isEnd ? <Circle cx={trackCenterX} cy={y} r={3} fill="#FFFFFF" /> : null}
                      </React.Fragment>
                    );
                  })}

                  {/* Moving Train Bodies */}
                  {trains.map((tr) => {
                    const x = tr.toGobaa ? xGobaa : xTunis;
                    const col = tr.stopped ? P.stop : tr.toGobaa ? P.gobaa : P.tunis;
                    const triPoints = tr.toGobaa
                      ? `${x - 3.5},${tr.y - 1} ${x + 3.5},${tr.y - 1} ${x},${tr.y + 5.5}`
                      : `${x - 3.5},${tr.y + 1} ${x + 3.5},${tr.y + 1} ${x},${tr.y - 5.5}`;
                    return (
                      <React.Fragment key={`veh-${tr.key}`}>
                        <Rect
                          x={x - 7}
                          y={tr.y - 11.5}
                          width={14}
                          height={23}
                          rx={6}
                          fill={col}
                          stroke="#FFFFFF"
                          strokeWidth={2}
                        />
                        <Polygon points={triPoints} fill="#FFFFFF" />
                      </React.Fragment>
                    );
                  })}
                </Svg>

                {/* Native animated pulse rings around active trains */}
                {trains.map((tr) => {
                  const x = tr.toGobaa ? xGobaa : xTunis;
                  const col = tr.stopped ? P.stop : tr.toGobaa ? P.gobaa : P.tunis;
                  return (
                    <Animated.View
                      key={`pulse-${tr.key}`}
                      pointerEvents="none"
                      style={{
                        position: "absolute",
                        left: x - 11,
                        top: tr.y - 11,
                        width: 22,
                        height: 22,
                        borderRadius: 11,
                        borderWidth: 2,
                        borderColor: col,
                        opacity: pulseOpacity,
                        transform: [{ scale: pulseScale }],
                      }}
                    />
                  );
                })}

                {/* Segment duration labels beside track (hidden while a train pill passes right over them) */}
                {segDurations.map((dur, i) => {
                  const yMid = (ST_Y[i] + ST_Y[i + 1]) / 2;
                  const covered = trains.some((tr) => tr.toGobaa && Math.abs(tr.y - yMid) < 15);
                  if (covered) return null;
                  return (
                    <Text
                      key={`dur-${i}`}
                      style={{
                        position: "absolute",
                        top: yMid - 8,
                        left: xGobaa + 13,
                        color: P.muted,
                        fontSize: 10,
                        fontWeight: "700",
                        fontVariant: ["tabular-nums"],
                      }}
                    >
                      {dur} د
                    </Text>
                  );
                })}

                {/* Station Rows: Next Departures (left) + Arabic & French Names (right) */}
                {STATIONS.map((st, i) => {
                  const y = ST_Y[i];
                  const isEnd = i === 0 || i === 9;
                  const isSel = selectedStation === i;
                  const isFav = favStation === i;
                  const nextG = i !== 9 ? nextTimes("to-gobaa", i, 1)[0] : null;
                  const nextT = i !== 0 ? nextTimes("to-tunis", i, 1)[0] : null;

                  return (
                    <Pressable
                      key={`row-${st.id}`}
                      onPress={() => handleSelectStation(i)}
                      style={{
                        position: "absolute",
                        top: y - 18,
                        left: 0,
                        right: 0,
                        height: 36,
                        flexDirection: "row",
                        alignItems: "center",
                      }}
                    >
                      {/* Left column: next departure times */}
                      <View
                        style={{
                          position: "absolute",
                          left: 8,
                          width: trackCenterX - 30,
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Text
                          style={{
                            color: nextG ? P.gobaa : P.muted,
                            fontSize: 11.5,
                            fontWeight: nextG ? "800" : "600",
                            fontVariant: ["tabular-nums"],
                          }}
                        >
                          {nextG ? fmtHM(nextG.m) : "—"}
                        </Text>
                        <Text
                          style={{
                            color: nextT ? P.tunis : P.muted,
                            fontSize: 11.5,
                            fontWeight: nextT ? "800" : "600",
                            fontVariant: ["tabular-nums"],
                          }}
                        >
                          {nextT ? fmtHM(nextT.m) : "—"}
                        </Text>
                      </View>

                      {/* Right column: Full station names */}
                      <View
                        style={{
                          position: "absolute",
                          left: xGobaa + 38,
                          right: 10,
                          alignItems: "flex-end",
                          justifyContent: "center",
                        }}
                      >
                        <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 4 }}>
                          <Text
                            numberOfLines={1}
                            style={{
                              color: P.ink,
                              fontSize: isEnd || isSel ? 13.5 : 12.5,
                              fontWeight: isEnd || isSel ? "900" : "700",
                              textAlign: "right",
                            }}
                          >
                            {st.ar}
                          </Text>
                          {isFav ? <MaterialCommunityIcons name="star" size={12} color={P.gold} /> : null}
                        </View>
                        {!isEnd ? (
                          <Text
                            numberOfLines={1}
                            style={{
                              color: P.muted,
                              fontSize: 10,
                              fontWeight: "600",
                              textAlign: "right",
                              marginTop: -1,
                            }}
                          >
                            {st.fr}
                          </Text>
                        ) : null}
                      </View>
                    </Pressable>
                  );
                })}

                {/* Train number callout pills next to each vehicle */}
                {trains.map((tr) => {
                  const col = tr.stopped ? P.stop : tr.toGobaa ? P.gobaa : P.tunis;
                  const pillLeft = tr.toGobaa ? xGobaa + 11 : xTunis - 49;
                  return (
                    <Pressable
                      key={`pill-${tr.key}`}
                      onPress={() => handleSelectTrain(tr.key)}
                      style={{
                        position: "absolute",
                        left: pillLeft,
                        top: tr.y - 10,
                        width: 38,
                        height: 20,
                        borderRadius: 6,
                        backgroundColor: col,
                        alignItems: "center",
                        justifyContent: "center",
                        borderWidth: selectedTrainKey === tr.key ? 1.5 : 0,
                        borderColor: "#FFFFFF",
                        elevation: 3,
                      }}
                    >
                      <Text
                        style={{
                          color: "#FFFFFF",
                          fontSize: 11,
                          fontWeight: "900",
                          fontVariant: ["tabular-nums"],
                        }}
                      >
                        {tr.n}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>

          {/* CONTEXTUAL DETAIL CARD (Selected Train OR Selected Station) */}
          <View style={[styles.card, { backgroundColor: P.surface, borderColor: P.border }]}>
            {selectedTrain ? (
              (() => {
                const accent = selectedTrain.stopped
                  ? P.stop
                  : selectedTrain.toGobaa
                    ? P.gobaa
                    : P.tunis;
                return (
                  <View style={{ gap: 10 }}>
                    <View
                      style={{
                        flexDirection: "row-reverse",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingBottom: 9,
                        borderBottomWidth: 1,
                        borderBottomColor: P.border,
                      }}
                    >
                      <View style={{ alignItems: "flex-end", flex: 1 }}>
                        <Text style={{ color: accent, fontSize: 15, fontWeight: "900" }}>
                          قطار {selectedTrain.n} ·{" "}
                          {selectedTrain.toGobaa ? "برشلونة ← القباعة 1" : "القباعة 1 ← برشلونة"}
                        </Text>
                        <Text style={{ color: P.muted, fontSize: 12, marginTop: 2 }}>
                          نسبة التقدم {selectedTrain.totalPct}% · الوصول النهائي {fmtHM(selectedTrain.endM)}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => setSelectedTrainKey(null)}
                        style={{
                          backgroundColor: P.surfaceSoft,
                          paddingHorizontal: 10,
                          paddingVertical: 6,
                          borderRadius: 9,
                        }}
                      >
                        <Text style={{ color: P.muted, fontSize: 11, fontWeight: "800" }}>عرض المحطة</Text>
                      </Pressable>
                    </View>

                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ flexDirection: "row-reverse", gap: 7, paddingVertical: 2 }}
                    >
                      {selectedTrain.seq.map((stop) => {
                        const passed = stop.m <= t;
                        const isNext = !passed && stop.idx === selectedTrain.toIdx;
                        return (
                          <View
                            key={`${selectedTrain.key}-${stop.idx}`}
                            style={{
                              minWidth: 74,
                              borderRadius: 10,
                              paddingHorizontal: 8,
                              paddingVertical: 7,
                              alignItems: "center",
                              backgroundColor: isNext ? P.tealSoft : P.surfaceSoft,
                              borderWidth: 1,
                              borderColor: isNext ? P.teal : P.border,
                              opacity: passed ? 0.55 : 1,
                            }}
                          >
                            <Text
                              numberOfLines={1}
                              style={{ color: P.ink, fontSize: 11, fontWeight: "800", textAlign: "center" }}
                            >
                              {STATIONS[stop.idx].ar}
                            </Text>
                            <Text
                              style={{
                                color: isNext ? P.teal : P.muted,
                                fontSize: 12,
                                fontWeight: "900",
                                marginTop: 2,
                                fontVariant: ["tabular-nums"],
                              }}
                            >
                              {fmtHM(stop.m)}
                            </Text>
                          </View>
                        );
                      })}
                    </ScrollView>
                  </View>
                );
              })()
            ) : (
              <View style={{ gap: 10 }}>
                <View
                  style={{
                    flexDirection: "row-reverse",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingBottom: 9,
                    borderBottomWidth: 1,
                    borderBottomColor: P.border,
                  }}
                >
                  <View style={{ alignItems: "flex-end", flex: 1 }}>
                    <Text style={{ color: P.ink, fontSize: 15, fontWeight: "900" }}>
                      محطة {STATIONS[selectedStation].ar}
                    </Text>
                    <Text style={{ color: P.muted, fontSize: 11.5, marginTop: 1 }}>
                      {STATIONS[selectedStation].fr} · القادمون الـ3 في كل اتجاه
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => void togglePinStation(selectedStation)}
                    style={{
                      flexDirection: "row-reverse",
                      alignItems: "center",
                      gap: 4,
                      backgroundColor: favStation === selectedStation ? P.tealSoft : P.surfaceSoft,
                      borderWidth: 1,
                      borderColor: favStation === selectedStation ? P.teal : P.border,
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: 9,
                    }}
                  >
                    <MaterialCommunityIcons
                      name={favStation === selectedStation ? "star" : "star-outline"}
                      size={14}
                      color={favStation === selectedStation ? P.teal : P.muted}
                    />
                    <Text
                      style={{
                        color: favStation === selectedStation ? P.teal : P.muted,
                        fontSize: 11,
                        fontWeight: "800",
                      }}
                    >
                      {favStation === selectedStation ? "مثبّتة" : "تثبيت"}
                    </Text>
                  </Pressable>
                </View>

                <View style={{ flexDirection: "row-reverse", gap: 10 }}>
                  <View style={{ flex: 1, gap: 6 }}>
                    <Text style={{ color: P.gobaa, fontSize: 12, fontWeight: "900", textAlign: "right" }}>
                      نحو القباعة 1
                    </Text>
                    {selectedStation === 9 ? (
                      <Text style={{ color: P.muted, fontSize: 12, textAlign: "right" }}>محطة نهائية</Text>
                    ) : (
                      renderDepartureChips("to-gobaa", P.gobaa, P.gobaaSoft)
                    )}
                  </View>
                  <View style={{ flex: 1, gap: 6 }}>
                    <Text style={{ color: P.tunis, fontSize: 12, fontWeight: "900", textAlign: "right" }}>
                      نحو برشلونة
                    </Text>
                    {selectedStation === 0 ? (
                      <Text style={{ color: P.muted, fontSize: 12, textAlign: "right" }}>محطة انطلاق</Text>
                    ) : (
                      renderDepartureChips("to-tunis", P.tunis, P.tunisSoft)
                    )}
                  </View>
                </View>
              </View>
            )}
          </View>

          <Text style={{ color: P.muted, fontSize: 11, textAlign: "center", marginTop: 2 }}>
            Product by Tarek Ayari
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  kpiBox: {
    flex: 1,
    borderRadius: 13,
    paddingHorizontal: 10,
    paddingVertical: 8,
    alignItems: "flex-end",
  },
  kpiLabel: {
    color: "rgba(255,255,255,0.78)",
    fontSize: 10.5,
    fontWeight: "700",
  },
  kpiVal: {
    fontSize: 16,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
    marginTop: 2,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 13,
    shadowColor: "#102A43",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  trainCard: {
    borderRadius: 15,
    paddingHorizontal: 11,
    paddingVertical: 10,
    shadowColor: "#102A43",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  legendItem: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});

export default Simulator;
