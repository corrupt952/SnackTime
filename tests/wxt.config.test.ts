import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import config from "../wxt.config";

const source = ["src", "entrypoints"]
  .flatMap((directory) =>
    readdirSync(directory, { recursive: true, encoding: "utf8" }).map((file) => join(directory, file)),
  )
  .filter((file) => /\.tsx?$/.test(file) && !/\.test\.|^src\/test\//.test(file))
  .map((file) => readFileSync(file, "utf8"))
  .join("\n");

it("requests only permissions that the code uses", () => {
  const { permissions } = config.manifest as { permissions: string[] };

  expect(permissions).toContain("storage");
  expect(permissions.filter((permission) => !source.includes(`chrome.${permission}.`))).toEqual([]);
});
