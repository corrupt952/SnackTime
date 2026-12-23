import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { TargetTime } from "./target-time";

const secondsUntil = (time: string, now: string) => {
  vi.setSystemTime(new Date(now));
  return TargetTime.fromString(time).toDuration();
};

const hours = 3600;

describe("TargetTime", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it.each(["24:00", "12:60", "1:30", "12:3", "12:30:00", " 12:30", "-1:00", "", "invalid"])("rejects %j", (time) => {
    expect(() => TargetTime.fromString(time)).toThrow("Invalid time format. Please use HH:mm format (24-hour).");
  });

  it("accepts every minute of the day", () => {
    for (let minute = 1; minute < 24 * 60; minute++) {
      const time = [Math.floor(minute / 60), minute % 60].map((part) => String(part).padStart(2, "0")).join(":");
      expect(secondsUntil(time, "2024-01-24T00:00:00")).toBe(minute * 60);
    }
  });

  it.each([
    ["10:01", "2024-01-24T10:00:00", 60],
    ["10:01", "2024-01-24T10:00:59", 1],
    ["10:01", "2024-01-24T10:00:58.001", 2],
    ["14:59", "2024-01-24T15:00:00", 24 * hours - 60],
    ["15:00", "2024-01-24T15:00:00", 24 * hours],
    ["15:00", "2024-01-24T15:00:01", 24 * hours - 1],
    ["00:00", "2024-01-24T23:59:59", 1],
    ["00:15", "2024-12-31T23:45:00", 1800],
  ])("waits until the next %s from %s", (time, now, expected) => {
    expect(secondsUntil(time, now)).toBe(expected);
  });

  it.each([
    ["starts", "2026-03-07T20:00:00", 12],
    ["ends", "2026-10-31T20:00:00", 14],
    ["does not change", "2026-06-01T20:00:00", 13],
  ])("ends at the entered time when daylight saving time %s overnight", (_, now, expected) => {
    vi.stubEnv("TZ", "America/New_York");

    expect(secondsUntil("09:00", now)).toBe(expected * hours);
  });
});
