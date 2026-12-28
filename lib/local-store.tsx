import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import {
  type Holiday,
  type SchedulePayload,
  EMPTY_SCHEDULE,
  DEFAULT_HOLIDAYS,
  findNextOperatingDay,
  getUpcomingTrips,
  dateKey,
  parseTime,
} from "@/lib/schedule";

export type ReminderLead = 5 | 15;

const KEYS = {
  schedule: "qtarirfr:schedule:v3",
  holidays: "qtarirfr:holidays:v3",
  reminders: "qtarirfr:reminders:v1",
  reminderLead: "qtarirfr:reminder-lead:v1",
};

type StoreContextValue = {
  schedule: SchedulePayload;
  holidays: Holiday[];
  reminderEnabled: boolean;
  reminderLead: ReminderLead;
  ready: boolean;
  importSchedule: (payload: SchedulePayload) => Promise<void>;
  clearSchedule: () => Promise<void>;
  addHoliday: (holiday: Holiday) => Promise<void>;
  removeHoliday: (date: string) => Promise<void>;
  setReminderEnabled: (enabled: boolean) => Promise<boolean>;
  setReminderLead: (lead: ReminderLead) => Promise<boolean>;
};

const StoreContext = createContext<StoreContextValue | null>(null);

async function configureNextReminder(schedule: SchedulePayload, holidays: Holiday[], lead: ReminderLead): Promise<boolean> {
  if (Platform.OS === "web") return true;
  const permission = await Notifications.getPermissionsAsync();
  if (permission.status !== "granted") {
    const requested = await Notifications.requestPermissionsAsync();
    if (requested.status !== "granted") return false;
  }
  await Notifications.cancelAllScheduledNotificationsAsync();
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const candidates = ["to-gobaa", "to-tunis"] as const;
  let best: { date: Date; time: string; direction: string; train: string } | null = null;
  for (const direction of candidates) {
    let trips = getUpcomingTrips(schedule.trips, now, direction, holidays, nowMinutes);
    let tripDate = now;
    if (!trips.length) {
      const nextDay = findNextOperatingDay(schedule.trips, now, direction, holidays);
      if (!nextDay) continue;
      trips = nextDay.trips;
      tripDate = nextDay.date;
    }
    const first = trips[0];
    const candidate = { date: tripDate, time: first.startTime, direction, train: first.trip.trainNumber };
    if (!best || `${dateKey(candidate.date)} ${candidate.time}` < `${dateKey(best.date)} ${best.time}`) best = candidate;
  }
  if (!best) return false;
  const minutes = parseTime(best.time);
  if (minutes === null) return false;
  const triggerDate = new Date(best.date);
  triggerDate.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  triggerDate.setMinutes(triggerDate.getMinutes() - lead);
  if (triggerDate.getTime() <= Date.now()) return false;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "RFR Ligne D: الرحلة تقترب",
      body: `القطار ${best.train} ينطلق بعد ${lead} دقيقة.`,
      sound: "default",
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
  });
  return true;
}

export function ScheduleProvider({ children }: { children: React.ReactNode }) {
  const [schedule, setSchedule] = useState<SchedulePayload>(EMPTY_SCHEDULE);
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [reminderEnabled, setReminder] = useState(false);
  const [reminderLead, setReminderLeadState] = useState<ReminderLead>(15);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void Promise.all([
      AsyncStorage.getItem(KEYS.schedule),
      AsyncStorage.getItem(KEYS.holidays),
      AsyncStorage.getItem(KEYS.reminders),
      AsyncStorage.getItem(KEYS.reminderLead),
    ]).then(([savedSchedule, savedHolidays, savedReminder, savedLead]) => {
      if (savedSchedule) {
        try {
          setSchedule(JSON.parse(savedSchedule) as SchedulePayload);
        } catch {
          setSchedule(EMPTY_SCHEDULE);
        }
      }
      if (savedHolidays) {
        try {
          setHolidays(JSON.parse(savedHolidays) as Holiday[]);
        } catch {
          setHolidays([]);
        }
      } else {
        setHolidays(DEFAULT_HOLIDAYS);
        void AsyncStorage.setItem(KEYS.holidays, JSON.stringify(DEFAULT_HOLIDAYS));
      }
      setReminder(savedReminder === "true");
      setReminderLeadState(savedLead === "5" ? 5 : 15);
      setReady(true);
    });
  }, []);

  const importSchedule = useCallback(async (payload: SchedulePayload) => {
    setSchedule(payload);
    await AsyncStorage.setItem(KEYS.schedule, JSON.stringify(payload));
  }, []);

  const clearSchedule = useCallback(async () => {
    setSchedule(EMPTY_SCHEDULE);
    setReminder(false);
    await AsyncStorage.multiRemove([KEYS.schedule, KEYS.reminders]);
    if (Platform.OS !== "web") await Notifications.cancelAllScheduledNotificationsAsync();
  }, []);

  const addHoliday = useCallback(async (holiday: Holiday) => {
    setHolidays((current) => {
      const next = [...current.filter((item) => item.date !== holiday.date), holiday].sort((a, b) => a.date.localeCompare(b.date));
      void AsyncStorage.setItem(KEYS.holidays, JSON.stringify(next));
      return next;
    });
  }, []);

  const removeHoliday = useCallback(async (date: string) => {
    setHolidays((current) => {
      const next = current.filter((item) => item.date !== date);
      void AsyncStorage.setItem(KEYS.holidays, JSON.stringify(next));
      return next;
    });
  }, []);

  const setReminderEnabled = useCallback(async (enabled: boolean) => {
    if (!enabled) {
      setReminder(false);
      await AsyncStorage.setItem(KEYS.reminders, "false");
      if (Platform.OS !== "web") await Notifications.cancelAllScheduledNotificationsAsync();
      return true;
    }
    const configured = await configureNextReminder(schedule, holidays, reminderLead);
    if (!configured) return false;
    setReminder(true);
    await AsyncStorage.setItem(KEYS.reminders, "true");
    return true;
  }, [holidays, reminderLead, schedule]);

  const setReminderLead = useCallback(async (lead: ReminderLead) => {
    setReminderLeadState(lead);
    await AsyncStorage.setItem(KEYS.reminderLead, String(lead));
    if (!reminderEnabled) return true;
    return configureNextReminder(schedule, holidays, lead);
  }, [holidays, reminderEnabled, schedule]);

  const value = useMemo(() => ({ schedule, holidays, reminderEnabled, reminderLead, ready, importSchedule, clearSchedule, addHoliday, removeHoliday, setReminderEnabled, setReminderLead }), [schedule, holidays, reminderEnabled, reminderLead, ready, importSchedule, clearSchedule, addHoliday, removeHoliday, setReminderEnabled, setReminderLead]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useScheduleStore(): StoreContextValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useScheduleStore must be used inside ScheduleProvider");
  return value;
}
