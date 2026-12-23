import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it.each<[Parameters<typeof cn>, string]>([
    [[], ""],
    [["a"], "a"],
    [["a", "b"], "a b"],
    [["a", false, null, undefined, "", "b"], "a b"],
    [[false, null], ""],
  ])("joins %j into %j", (classNames, expected) => {
    expect(cn(...classNames)).toBe(expected);
  });
});
