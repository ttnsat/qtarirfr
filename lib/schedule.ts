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
  { date: "2027-03-09", name: "عيد الفطر (تقديري)", confirmed: false },
  { date: "2027-03-10", name: "عيد الفطر (تقديري)", confirmed: false },
  { date: "2027-03-11", name: "عيد الفطر (تقديري)", confirmed: false },
  { date: "2027-05-16", name: "عيد الأضحى (تقديري)", confirmed: false },
  { date: "2027-05-17", name: "عيد الأضحى (تقديري)", confirmed: false },
  { date: "2027-06-06", name: "رأس السنة الهجرية (تقديري)", confirmed: false },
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
  trips: [
    { id: "601", trainNumber: "601", direction: "to-gobaa", serviceCode: "A", stationTimes: ["04:30", "04:34", "04:36", "04:38", "04:44", "04:49", "04:51", "04:53", "04:56", "05:00"] },
    { id: "603", trainNumber: "603", direction: "to-gobaa", serviceCode: "-", stationTimes: ["04:55", "04:59", "05:01", "05:03", "05:09", "05:14", "05:16", "05:18", "05:21", "05:25"] },
    { id: "605", trainNumber: "605", direction: "to-gobaa", serviceCode: "-", stationTimes: ["05:30", "05:34", "05:36", "05:38", "05:44", "05:49", "05:51", "05:53", "05:56", "06:00"] },
    { id: "607", trainNumber: "607", direction: "to-gobaa", serviceCode: "A", stationTimes: ["05:55", "05:59", "06:01", "06:03", "06:09", "06:14", "06:16", "06:18", "06:21", "06:25"] },
    { id: "609", trainNumber: "609", direction: "to-gobaa", serviceCode: "-", stationTimes: ["06:15", "06:19", "06:21", "06:23", "06:29", "06:34", "06:36", "06:38", "06:41", "06:45"] },
    { id: "611", trainNumber: "611", direction: "to-gobaa", serviceCode: "-", stationTimes: ["06:50", "06:54", "06:56", "06:58", "07:05", "07:09", "07:12", "07:14", "07:17", "07:21"] },
    { id: "613", trainNumber: "613", direction: "to-gobaa", serviceCode: "A", stationTimes: ["07:10", "07:14", "07:16", "07:18", "07:24", "07:29", "07:31", "07:33", "07:36", "07:40"] },
    { id: "615", trainNumber: "615", direction: "to-gobaa", serviceCode: "-", stationTimes: ["07:30", "07:34", "07:36", "07:38", "07:44", "07:49", "07:51", "07:53", "07:56", "08:00"] },
    { id: "617", trainNumber: "617", direction: "to-gobaa", serviceCode: "A", stationTimes: ["07:55", "07:59", "08:01", "08:03", "08:09", "08:14", "08:16", "08:18", "08:21", "08:25"] },
    { id: "619", trainNumber: "619", direction: "to-gobaa", serviceCode: "-", stationTimes: ["08:30", "08:34", "08:36", "08:38", "08:44", "08:49", "08:51", "08:53", "08:56", "09:00"] },
    { id: "621", trainNumber: "621", direction: "to-gobaa", serviceCode: "-", stationTimes: ["08:55", "08:59", "09:01", "09:03", "09:09", "09:14", "09:16", "09:18", "09:21", "09:25"] },
    { id: "623", trainNumber: "623", direction: "to-gobaa", serviceCode: "A", stationTimes: ["09:30", "09:34", "09:36", "09:38", "09:44", "09:49", "09:51", "09:53", "09:56", "10:00"] },
    { id: "625", trainNumber: "625", direction: "to-gobaa", serviceCode: "-", stationTimes: ["09:55", "09:59", "10:01", "10:03", "10:09", "10:14", "10:16", "10:18", "10:20", "10:25"] },
    { id: "627", trainNumber: "627", direction: "to-gobaa", serviceCode: "-", stationTimes: ["10:25", "10:29", "10:31", "10:33", "10:39", "10:44", "10:46", "10:48", "10:51", "10:55"] },
    { id: "629", trainNumber: "629", direction: "to-gobaa", serviceCode: "A", stationTimes: ["10:55", "10:59", "11:01", "11:03", "11:09", "11:14", "11:16", "11:18", "11:21", "11:25"] },
    { id: "631", trainNumber: "631", direction: "to-gobaa", serviceCode: "-", stationTimes: ["11:25", "11:29", "11:31", "11:33", "11:39", "11:44", "11:46", "11:48", "11:51", "11:55"] },
    { id: "633", trainNumber: "633", direction: "to-gobaa", serviceCode: "-", stationTimes: ["11:55", "11:59", "12:01", "12:03", "12:09", "12:14", "12:16", "12:18", "12:21", "12:25"] },
    { id: "635", trainNumber: "635", direction: "to-gobaa", serviceCode: "A", stationTimes: ["12:25", "12:29", "12:31", "12:33", "12:39", "12:44", "12:46", "12:48", "12:51", "12:55"] },
    { id: "637", trainNumber: "637", direction: "to-gobaa", serviceCode: "-", stationTimes: ["12:50", "12:54", "12:56", "12:58", "13:04", "13:09", "13:11", "13:13", "13:16", "13:20"] },
    { id: "639", trainNumber: "639", direction: "to-gobaa", serviceCode: "-", stationTimes: ["13:25", "13:29", "13:31", "13:33", "13:39", "13:44", "13:46", "13:48", "13:51", "13:55"] },
    { id: "641", trainNumber: "641", direction: "to-gobaa", serviceCode: "A", stationTimes: ["13:55", "13:59", "14:01", "14:03", "14:09", "14:14", "14:16", "14:18", "14:21", "14:25"] },
    { id: "643", trainNumber: "643", direction: "to-gobaa", serviceCode: "-", stationTimes: ["14:25", "14:29", "14:31", "14:33", "14:39", "14:44", "14:46", "14:48", "14:51", "14:55"] },
    { id: "645", trainNumber: "645", direction: "to-gobaa", serviceCode: "-", stationTimes: ["14:55", "14:59", "15:01", "15:03", "15:09", "15:14", "15:16", "15:18", "15:21", "15:25"] },
    { id: "647", trainNumber: "647", direction: "to-gobaa", serviceCode: "A", stationTimes: ["15:25", "15:29", "15:31", "15:33", "15:39", "15:44", "15:46", "15:48", "15:51", "15:55"] },
    { id: "649", trainNumber: "649", direction: "to-gobaa", serviceCode: "-", stationTimes: ["15:55", "15:59", "16:01", "16:03", "16:09", "16:14", "16:16", "16:18", "16:21", "16:25"] },
    { id: "651", trainNumber: "651", direction: "to-gobaa", serviceCode: "-", stationTimes: ["16:25", "16:29", "16:31", "16:33", "16:39", "16:44", "16:46", "16:48", "16:51", "16:55"] },
    { id: "653", trainNumber: "653", direction: "to-gobaa", serviceCode: "A", stationTimes: ["16:55", "16:59", "17:01", "17:03", "17:09", "17:14", "17:16", "17:18", "17:21", "17:25"] },
    { id: "655", trainNumber: "655", direction: "to-gobaa", serviceCode: "-", stationTimes: ["17:25", "17:29", "17:31", "17:33", "17:39", "17:44", "17:46", "17:48", "17:51", "17:55"] },
    { id: "657", trainNumber: "657", direction: "to-gobaa", serviceCode: "-", stationTimes: ["17:55", "17:59", "18:01", "18:03", "18:09", "18:14", "18:16", "18:18", "18:21", "18:25"] },
    { id: "659", trainNumber: "659", direction: "to-gobaa", serviceCode: "A", stationTimes: ["18:25", "18:29", "18:31", "18:33", "18:39", "18:44", "18:46", "18:48", "18:51", "18:55"] },
    { id: "661", trainNumber: "661", direction: "to-gobaa", serviceCode: "-", stationTimes: ["18:55", "18:59", "19:01", "19:03", "19:09", "19:14", "19:16", "19:18", "19:21", "19:25"] },
    { id: "663", trainNumber: "663", direction: "to-gobaa", serviceCode: "-", stationTimes: ["19:25", "19:29", "19:31", "19:33", "19:39", "19:44", "19:46", "19:48", "19:51", "19:55"] },
    { id: "665", trainNumber: "665", direction: "to-gobaa", serviceCode: "-", stationTimes: ["19:55", "19:59", "20:01", "20:03", "20:09", "20:14", "20:16", "20:18", "20:21", "20:25"] },
    { id: "667", trainNumber: "667", direction: "to-gobaa", serviceCode: "-", stationTimes: ["20:25", "20:29", "20:31", "20:33", "20:39", "20:44", "20:46", "20:48", "20:51", "20:55"] },
    { id: "669", trainNumber: "669", direction: "to-gobaa", serviceCode: "B", stationTimes: ["20:55", "20:59", "21:01", "21:03", "21:09", "21:14", "21:16", "21:18", "21:21", "21:25"] },
    { id: "671", trainNumber: "671", direction: "to-gobaa", serviceCode: "A", stationTimes: ["21:20", "21:24", "21:26", "21:28", "21:34", "21:39", "21:41", "21:43", "21:46", "21:50"] },
    { id: "602", trainNumber: "602", direction: "to-tunis", serviceCode: "A", stationTimes: ["05:41", "05:37", "05:34", "05:32", "05:26", "05:22", "05:20", "05:17", "05:15", "05:10"] },
    { id: "604", trainNumber: "604", direction: "to-tunis", serviceCode: "-", stationTimes: ["06:06", "06:02", "06:00", "05:58", "05:52", "05:47", "05:45", "05:42", "05:40", "05:35"] },
    { id: "606", trainNumber: "606", direction: "to-tunis", serviceCode: "-", stationTimes: ["06:36", "06:32", "06:30", "06:28", "06:22", "06:17", "06:15", "06:12", "06:10", "06:05"] },
    { id: "608", trainNumber: "608", direction: "to-tunis", serviceCode: "A", stationTimes: ["07:00", "06:56", "06:54", "06:52", "06:46", "06:42", "06:40", "06:37", "06:35", "06:30"] },
    { id: "610", trainNumber: "610", direction: "to-tunis", serviceCode: "-", stationTimes: ["07:21", "07:17", "07:15", "07:13", "07:07", "07:02", "07:00", "06:57", "06:55", "06:50"] },
    { id: "612", trainNumber: "612", direction: "to-tunis", serviceCode: "A", stationTimes: ["07:41", "07:37", "07:35", "07:33", "07:27", "07:22", "07:20", "07:17", "07:15", "07:10"] },
    { id: "614", trainNumber: "614", direction: "to-tunis", serviceCode: "-", stationTimes: ["08:01", "07:57", "07:55", "07:53", "07:47", "07:42", "07:40", "07:37", "07:35", "07:30"] },
    { id: "616", trainNumber: "616", direction: "to-tunis", serviceCode: "A", stationTimes: ["08:20", "08:16", "08:13", "08:11", "08:05", "07:59", "07:57", "07:53", "07:50", "07:45"] },
    { id: "618", trainNumber: "618", direction: "to-tunis", serviceCode: "-", stationTimes: ["08:36", "08:32", "08:30", "08:28", "08:22", "08:17", "08:15", "08:12", "08:10", "08:05"] },
    { id: "620", trainNumber: "620", direction: "to-tunis", serviceCode: "A", stationTimes: ["09:01", "08:57", "08:55", "08:53", "08:47", "08:42", "08:40", "08:37", "08:35", "08:30"] },
    { id: "622", trainNumber: "622", direction: "to-tunis", serviceCode: "-", stationTimes: ["09:36", "09:32", "09:30", "09:28", "09:22", "09:17", "09:15", "09:12", "09:10", "09:05"] },
    { id: "624", trainNumber: "624", direction: "to-tunis", serviceCode: "-", stationTimes: ["10:01", "09:57", "09:55", "09:53", "09:47", "09:42", "09:40", "09:37", "09:35", "09:30"] },
    { id: "626", trainNumber: "626", direction: "to-tunis", serviceCode: "A", stationTimes: ["10:36", "10:32", "10:30", "10:28", "10:22", "10:17", "10:15", "10:12", "10:10", "10:05"] },
    { id: "628", trainNumber: "628", direction: "to-tunis", serviceCode: "-", stationTimes: ["11:01", "10:57", "10:55", "10:53", "10:47", "10:42", "10:40", "10:37", "10:35", "10:30"] },
    { id: "630", trainNumber: "630", direction: "to-tunis", serviceCode: "-", stationTimes: ["11:31", "11:26", "11:24", "11:22", "11:16", "11:12", "11:10", "11:07", "11:05", "11:00"] },
    { id: "632", trainNumber: "632", direction: "to-tunis", serviceCode: "A", stationTimes: ["12:01", "11:57", "11:55", "11:53", "11:47", "11:42", "11:40", "11:37", "11:35", "11:30"] },
    { id: "634", trainNumber: "634", direction: "to-tunis", serviceCode: "-", stationTimes: ["12:31", "12:27", "12:24", "12:23", "12:17", "12:12", "12:10", "12:07", "12:05", "12:00"] },
    { id: "636", trainNumber: "636", direction: "to-tunis", serviceCode: "-", stationTimes: ["13:14", "13:10", "13:08", "13:07", "13:00", "12:55", "12:53", "12:48", "12:46", "12:40"] },
    { id: "638", trainNumber: "638", direction: "to-tunis", serviceCode: "A", stationTimes: ["13:31", "13:27", "13:25", "13:23", "13:17", "13:12", "13:10", "13:07", "13:05", "13:00"] },
    { id: "640", trainNumber: "640", direction: "to-tunis", serviceCode: "-", stationTimes: ["14:01", "13:57", "13:55", "13:53", "13:47", "13:42", "13:40", "13:37", "13:35", "13:30"] },
    { id: "642", trainNumber: "642", direction: "to-tunis", serviceCode: "-", stationTimes: ["14:31", "14:27", "14:25", "14:23", "14:17", "14:12", "14:10", "14:07", "14:05", "14:00"] },
    { id: "644", trainNumber: "644", direction: "to-tunis", serviceCode: "A", stationTimes: ["15:01", "14:57", "14:55", "14:53", "14:47", "14:42", "14:40", "14:37", "14:35", "14:30"] },
    { id: "646", trainNumber: "646", direction: "to-tunis", serviceCode: "-", stationTimes: ["15:31", "15:27", "15:25", "15:23", "15:17", "15:12", "15:10", "15:07", "15:05", "15:00"] },
    { id: "648", trainNumber: "648", direction: "to-tunis", serviceCode: "-", stationTimes: ["16:01", "15:57", "15:55", "15:53", "15:47", "15:42", "15:40", "15:37", "15:35", "15:30"] },
    { id: "650", trainNumber: "650", direction: "to-tunis", serviceCode: "A", stationTimes: ["16:31", "16:27", "16:25", "16:23", "16:17", "16:12", "16:10", "16:07", "16:05", "16:00"] },
    { id: "652", trainNumber: "652", direction: "to-tunis", serviceCode: "-", stationTimes: ["17:01", "16:57", "16:55", "16:53", "16:47", "16:42", "16:40", "16:37", "16:35", "16:30"] },
    { id: "654", trainNumber: "654", direction: "to-tunis", serviceCode: "-", stationTimes: ["17:31", "17:27", "17:25", "17:23", "17:17", "17:12", "17:10", "17:07", "17:05", "17:00"] },
    { id: "656", trainNumber: "656", direction: "to-tunis", serviceCode: "A", stationTimes: ["18:01", "17:57", "17:55", "17:53", "17:47", "17:42", "17:40", "17:37", "17:35", "17:30"] },
    { id: "658", trainNumber: "658", direction: "to-tunis", serviceCode: "-", stationTimes: ["18:31", "18:27", "18:25", "18:23", "18:17", "18:12", "18:10", "18:07", "18:05", "18:00"] },
    { id: "660", trainNumber: "660", direction: "to-tunis", serviceCode: "-", stationTimes: ["19:01", "18:57", "18:55", "18:53", "18:47", "18:42", "18:40", "18:37", "18:35", "18:30"] },
    { id: "662", trainNumber: "662", direction: "to-tunis", serviceCode: "A", stationTimes: ["19:31", "19:27", "19:25", "19:23", "19:17", "19:12", "19:10", "19:07", "19:05", "19:00"] },
    { id: "664", trainNumber: "664", direction: "to-tunis", serviceCode: "-", stationTimes: ["20:01", "19:57", "19:55", "19:53", "19:47", "19:42", "19:40", "19:37", "19:35", "19:30"] },
    { id: "666", trainNumber: "666", direction: "to-tunis", serviceCode: "-", stationTimes: ["20:31", "20:27", "20:25", "20:23", "20:17", "20:12", "20:10", "20:07", "20:05", "20:00"] },
    { id: "668", trainNumber: "668", direction: "to-tunis", serviceCode: "A", stationTimes: ["21:01", "20:57", "20:55", "20:53", "20:47", "20:42", "20:40", "20:37", "20:35", "20:30"] },
    { id: "670", trainNumber: "670", direction: "to-tunis", serviceCode: "A", stationTimes: ["21:31", "21:27", "21:25", "21:23", "21:17", "21:12", "21:10", "21:07", "21:05", "21:00"] },
    { id: "672", trainNumber: "672", direction: "to-tunis", serviceCode: "B", stationTimes: ["22:01", "21:57", "21:55", "21:53", "21:47", "21:42", "21:40", "21:37", "21:35", "21:30"] },
    { id: "674", trainNumber: "674", direction: "to-tunis", serviceCode: "A", stationTimes: ["22:26", "22:22", "22:20", "22:18", "22:12", "22:07", "22:05", "22:02", "22:00", "21:55"] },
  ],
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
