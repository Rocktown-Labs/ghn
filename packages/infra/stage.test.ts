import { expect, test } from "bun:test";

import { deploymentTarget } from "./stage";

test("PR cleanup cannot select production or another preview", () => {
  for (const stage of [
    "production",
    "pr-0",
    "pr-",
    "pr-1/../production",
    "",
    "master",
  ]) {
    expect(() => deploymentTarget(stage, true)).toThrow();
  }
  const first = deploymentTarget("pr-1", true);
  expect(first).toEqual(deploymentTarget("pr-1", false));
  expect(first.database).toBe("ghn-pr-1");
  expect(first.webOrigin).toBe(
    "https://ghn-web-pr-1.rocktown-labs.workers.dev"
  );
  expect(first.server).not.toBe(deploymentTarget("pr-2", false).server);
  expect(deploymentTarget("production", false).database).toBe(
    "ghn-database-newrgm"
  );
});
