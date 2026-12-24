import type { BrowserContext } from "@playwright/test";
import { test, expect } from "../fixtures/extension";
import { ContentTimerPage } from "../page-objects/content-timer.page";
import { OptionsPage } from "../page-objects/options.page";
import { PopupPage } from "../page-objects/popup.page";

const openTarget = async (context: BrowserContext, url = "https://example.com/") => {
  const page = await context.newPage();
  await page.goto(url);
  return new ContentTimerPage(page);
};

const openPopup = async (context: BrowserContext, extensionId: string) => {
  const popup = new PopupPage(await context.newPage(), extensionId);
  await popup.open();
  return popup;
};

test.describe("Timer", () => {
  test("should run independently in each tab", async ({ extensionId, context }) => {
    const first = await openTarget(context);
    const second = await openTarget(context, "https://example.org/");

    const firstPopup = await openPopup(context, extensionId);
    await first.bringToFront();
    await firstPopup.presets.nth(0).click();
    await first.verifyTimerCount(1);
    await second.verifyTimerCount(0);

    const secondPopup = await openPopup(context, extensionId);
    await second.bringToFront();
    await secondPopup.presets.nth(1).click();
    await second.verifyTimerCount(1);
    await first.verifyTimerCount(1);
  });

  test("should start again from the history", async ({ extensionId, context }) => {
    const target = await openTarget(context);
    const popup = await openPopup(context, extensionId);
    await expect(popup.history).toHaveCount(0);
    await target.bringToFront();
    await popup.presets.nth(1).click();
    await target.verifyTimerCount(1);

    const reopenedPopup = await openPopup(context, extensionId);
    await expect(reopenedPopup.history).toHaveText(["03:00"]);
    await target.bringToFront();
    await reopenedPopup.history.click();
    await target.verifyTimerCount(2);
  });

  test("should start with a custom duration", async ({ extensionId, context }) => {
    const target = await openTarget(context);
    const popup = await openPopup(context, extensionId);
    await popup.customButton.click();
    await popup.timeInput.fill("00:00:30");
    await target.bringToFront();
    await popup.setButton.click();
    await target.verifyTimerCount(1);

    const reopenedPopup = await openPopup(context, extensionId);
    await expect(reopenedPopup.history).toHaveText(["00:30"]);
  });

  test("should start with an end time", async ({ extensionId, context }) => {
    const target = await openTarget(context);
    const popup = await openPopup(context, extensionId);
    await popup.endTimeButton.click();
    await expect(popup.timeInput).toHaveValue(/^\d{2}:\d{2}$/);
    await target.bringToFront();
    await popup.setButton.click();
    await target.verifyTimerCount(1);
  });

  for (const position of ["top-left", "top-right", "bottom-left", "bottom-right", "center"]) {
    test(`should appear at the position ${position}`, async ({ extensionId, context }) => {
      const options = new OptionsPage(await context.newPage(), extensionId);
      await options.open();
      await options.selectPosition(position);
      await options.verifyPositionSelected(position);

      const target = await openTarget(context);
      const popup = await openPopup(context, extensionId);
      await target.bringToFront();
      await popup.presets.nth(0).click();
      await target.verifyTimerCount(1);

      const { x, y, width, height } = await target.getTimerBox();
      const viewport = await target.getViewportSize();
      const right = viewport.width - width - 10;
      const bottom = viewport.height - height - 10;
      const expected = {
        "top-left": [10, 10],
        "top-right": [right, 10],
        "bottom-left": [10, bottom],
        "bottom-right": [right, bottom],
        center: [(viewport.width - width) / 2, (viewport.height - height) / 2],
      }[position]!;
      expect(Math.abs(x - expected[0]!)).toBeLessThanOrEqual(1);
      expect(Math.abs(y - expected[1]!)).toBeLessThanOrEqual(1);
    });
  }

  test("should follow the mouse while it is dragged", async ({ extensionId, context }) => {
    const target = await openTarget(context);
    const popup = await openPopup(context, extensionId);
    await target.bringToFront();
    await popup.presets.nth(0).click();
    await target.verifyTimerCount(1);

    await target.dragTimerTo(300, 400);

    const { x, y, width, height } = await target.getTimerBox();
    expect(Math.abs(x + width / 2 - 300)).toBeLessThanOrEqual(2);
    expect(Math.abs(y + height / 2 - 400)).toBeLessThanOrEqual(2);
  });
});
