export const SCHEDULE_VALID_FROM = "2026-09-01";
export const SCHEDULE_VALID_TO = "2027-06-30";

export type ServiceCode = "-" | "A" | "B";
export type Direction = "to-gobaa" | "to-tunis";

export interface Station {
  id: string;
  fr: string;
  ar: string;
}

export const STATIONS: Station[] = [
  { id: "tunis", fr: "Tunis", ar: "تونس" },
  { id: "sayeda-manoubia", fr: "Sayda Mannoubia", ar: "السيدة المنوبية" },
  { id: "mellassine", fr: "Mellassine", ar: "الملاسين" },
  { id: "erraouda", fr: "Erraoudha", ar: "الروضة" },
  { id: "le-bardo", fr: "Le Bardo", ar: "باردو" },
  { id: "el-bortal", fr: "El Bortal", ar: "البَطّال" },
  { id: "mannouba", fr: "Mannouba", ar: "منوبة" },
  { id: "les-orangers", fr: "Les Orangers", ar: "حي البرتقال" },
  { id: "gobaa", fr: "Gobaa", ar: "القباعة" },
  { id: "gobaa-ville", fr: "Gobaa Ville", ar: "القباعة المدينة" },
];

export interface TrainTrip {
  id: string;
  trainNumber: string;
  direction: Direction;
  serviceCode: ServiceCode;
  times: string[];
}

export interface Holiday {
  date: string;
  name: string;
  confirmed: boolean;
}

export const DEFAULT_HOLIDAYS: Holiday[] = [
  { date: "2026-10-15", name: "عيد الجلاء", confirmed: true },
  { date: "2026-12-17", name: "عيد الثورة والشباب", confirmed: true },
  { date: "2027-01-01", name: "رأس السنة الميلادية", confirmed: true },
  { date: "2027-03-20", name: "عيد الاستقلال", confirmed: true },
  { date: "2027-04-09", name: "عيد الشهداء", confirmed: true },
  { date: "2027-05-01", name: "عيد الشغل", confirmed: true },
];

export interface SchedulePayload {
  validFrom: string;
  validTo: string;
  sourceTitle: string;
  trips: TrainTrip[];
}

export interface TripSummary {
  trip: TrainTrip;
  startStation: Station;
  endStation: Station;
  startTime: string;
  endTime: string;
  duration: string;
}

export const EMPTY_SCHEDULE: SchedulePayload = {
  validFrom: SCHEDULE_VALID_FROM,
  validTo: SCHEDULE_VALID_TO,
  sourceTitle: "Horaires des Trains Banlieue de Tunis – Hiver 2026-2027",
  trips: [],
};

export function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function dateFromKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function parseTime(time: string): number | null {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function isDateInScheduleRange(date: Date): boolean {
  const key = dateKey(date);
  return key >= SCHEDULE_VALID_FROM && key <= SCHEDULE_VALID_TO;
}

export function isScheduleExpired(date = new Date()): boolean {
  return dateKey(date) > SCHEDULE_VALID_TO;
}

export function isHolidayOrSunday(date: Date, holidays: Holiday[]): boolean {
  return date.getDay() === 0 || holidays.some((holiday) => holiday.date === dateKey(date));
}

export function isTripOperating(trip: TrainTrip, date: Date, holidays: Holiday[]): boolean {
  if (!isDateInScheduleRange(date)) return false;
  const specialDay = isHolidayOrSunday(date, holidays);
  if (trip.serviceCode === "-") return true;
  if (trip.serviceCode === "A") return !specialDay;
  return specialDay;
}

export function getTripStartEnd(trip: TrainTrip): { startTime: string; endTime: string } {
  const startIndex = trip.direction === "to-gobaa" ? 0 : STATIONS.length - 1;
  const endIndex = trip.direction === "to-gobaa" ? STATIONS.length - 1 : 0;
  return { startTime: trip.times[startIndex] ?? "", endTime: trip.times[endIndex] ?? "" };
}

export function durationBetween(startTime: string, endTime: string): string {
  const start = parseTime(startTime);
  const end = parseTime(endTime);
  if (start === null || end === null || end < start) return "—";
  const minutes = end - start;
  return `${Math.floor(minutes / 60)}س ${String(minutes % 60).padStart(2, "0")}د`;
}

export function summarizeTrip(trip: TrainTrip): TripSummary {
  const { startTime, endTime } = getTripStartEnd(trip);
  const startStation = trip.direction === "to-gobaa" ? STATIONS[0] : STATIONS[STATIONS.length - 1];
  const endStation = trip.direction === "to-gobaa" ? STATIONS[STATIONS.length - 1] : STATIONS[0];
  return { trip, startStation, endStation, startTime, endTime, duration: durationBetween(startTime, endTime) };
}

export function getTripsForDate(
  trips: TrainTrip[],
  date: Date,
  direction: Direction,
  holidays: Holiday[],
): TripSummary[] {
  return trips
    .filter((trip) => trip.direction === direction && isTripOperating(trip, date, holidays))
    .map(summarizeTrip)
    .filter((summary) => parseTime(summary.startTime) !== null)
    .sort((a, b) => (parseTime(a.startTime) ?? 0) - (parseTime(b.startTime) ?? 0));
}

export function getUpcomingTrips(
  trips: TrainTrip[],
  date: Date,
  direction: Direction,
  holidays: Holiday[],
  nowMinutes: number,
): TripSummary[] {
  return getTripsForDate(trips, date, direction, holidays).filter(
    (summary) => (parseTime(summary.startTime) ?? -1) >= nowMinutes,
  );
}

export function findNextOperatingDay(
  trips: TrainTrip[],
  date: Date,
  direction: Direction,
  holidays: Holiday[],
  maxDays = 370,
): { date: Date; trips: TripSummary[] } | null {
  for (let offset = 1; offset <= maxDays; offset += 1) {
    const candidate = new Date(date);
    candidate.setDate(candidate.getDate() + offset);
    const candidateTrips = getTripsForDate(trips, candidate, direction, holidays);
    if (candidateTrips.length > 0) return { date: candidate, trips: candidateTrips };
  }
  return null;
}

export function validateSchedulePayload(value: unknown): { ok: true; payload: SchedulePayload } | { ok: false; error: string } {
  if (!value || typeof value !== "object") return { ok: false, error: "الملف ليس كائن JSON صالحاً." };
  const data = value as Partial<SchedulePayload>;
  if (data.validFrom !== SCHEDULE_VALID_FROM || data.validTo !== SCHEDULE_VALID_TO) {
    return { ok: false, error: "فترة الجدول يجب أن تكون من 2026-09-01 إلى 2027-06-30." };
  }
  if (typeof data.sourceTitle !== "string" || data.sourceTitle.trim().length < 5) {
    return { ok: false, error: "يجب تضمين عنوان المصدر كما يظهر في صورة الشركة." };
  }
  if (!Array.isArray(data.trips) || data.trips.length === 0) {
    return { ok: false, error: "لم يتم العثور على رحلات. لا يمكن استيراد جدول فارغ." };
  }
  for (const [index, trip] of data.trips.entries()) {
    if (!trip || typeof trip !== "object") return { ok: false, error: `الرحلة ${index + 1} غير صالحة.` };
    if (typeof trip.id !== "string" || typeof trip.trainNumber !== "string") return { ok: false, error: `بيانات الرحلة ${index + 1} ناقصة.` };
    if (trip.direction !== "to-gobaa" && trip.direction !== "to-tunis") return { ok: false, error: `اتجاه الرحلة ${index + 1} غير صالح.` };
    if (trip.serviceCode !== "-" && trip.serviceCode !== "A" && trip.serviceCode !== "B") return { ok: false, error: `رمز أيام الرحلة ${index + 1} غير صالح.` };
    if (!Array.isArray(trip.times) || trip.times.length !== STATIONS.length) return { ok: false, error: `الرحلة ${index + 1} يجب أن تحتوي على 10 أوقات بالضبط.` };
    if (trip.times.some((time) => typeof time !== "string" || parseTime(time) === null)) return { ok: false, error: `يوجد وقت غير صالح في الرحلة ${index + 1}. استخدم HH:mm.` };
  }
  return { ok: true, payload: data as SchedulePayload };
}

export function monthLabel(date: Date): string {
  return date.toLocaleDateString("ar-TN", { month: "long", year: "numeric" });
}

export function shortDateLabel(date: Date): string {
  return date.toLocaleDateString("ar-TN", { weekday: "long", day: "numeric", month: "long" });
}
