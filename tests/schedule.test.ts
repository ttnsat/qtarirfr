import { describe, expect, it } from "vitest";

import {
  EMPTY_SCHEDULE,
  SCHEDULE_VALID_TO,
  STATIONS,
  dateFromKey,
  getTripsForDate,
  getUpcomingTrips,
  isTripOperating,
  validateSchedulePayload,
  type TrainTrip,
} from "../lib/schedule";

const trip = (serviceCode: "-" | "A" | "B", start: string, id: string = serviceCode): TrainTrip => ({
  id,
  trainNumber: `T-${id}`,
  direction: "to-gobaa",
  serviceCode,
  times: [start, "06:10", "06:18", "06:25", "06:32", "06:40", "06:48", "06:56", "07:05", "07:14"],
});

describe("schedule rules", () => {
  it("applies daily, weekday-only and Sunday/holiday codes", () => {
    const monday = dateFromKey("2026-09-07");
    const sunday = dateFromKey("2026-09-06");
    expect(isTripOperating(trip("-", "06:00"), monday, [])).toBe(true);
    expect(isTripOperating(trip("A", "06:00"), monday, [])).toBe(true);
    expect(isTripOperating(trip("B", "06:00"), monday, [])).toBe(false);
    expect(isTripOperating(trip("A", "06:00"), sunday, [])).toBe(false);
    expect(isTripOperating(trip("B", "06:00"), sunday, [])).toBe(true);
  });

  it("orders the next and following trips from the device time", () => {
    const trips = [trip("-", "06:00", "one"), trip("-", "07:10", "two"), trip("-", "08:20", "three")];
    const result = getUpcomingTrips(trips, dateFromKey("2026-09-07"), "to-gobaa", [], 430);
    expect(result.map((item) => item.trip.id)).toEqual(["two", "three"]);
  });

  it("returns no active trips outside the official range", () => {
    const result = getTripsForDate([trip("-", "06:00")], dateFromKey(SCHEDULE_VALID_TO), "to-gobaa", []);
    expect(result).toHaveLength(1);
    expect(getTripsForDate([trip("-", "06:00")], dateFromKey("2027-07-01"), "to-gobaa", [])).toHaveLength(0);
  });

  it("rejects incomplete or non-10-cell imports", () => {
    expect(validateSchedulePayload(EMPTY_SCHEDULE).ok).toBe(false);
    const valid = { ...EMPTY_SCHEDULE, trips: [{ ...trip("-", "06:00"), times: Array(STATIONS.length).fill("06:00") }] };
    expect(validateSchedulePayload(valid).ok).toBe(true);
    expect(validateSchedulePayload({ ...valid, trips: [{ ...valid.trips[0], times: ["06:00"] }] }).ok).toBe(false);
  });
});
