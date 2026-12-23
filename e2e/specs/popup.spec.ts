import { test, expect } from "../fixtures/extension";
import { PopupPage } from "../page-objects/popup.page";

test.describe("Popup", () => {
  test("should be 344px wide", async ({ extensionId, page }) => {
    const popup = new PopupPage(page, extensionId);
    await popup.open();

    await expect(page).toHaveTitle(/Popup/);
    expect((await popup.container.boundingBox())!.width).toBe(344);
  });

  test("should open the options page", async ({ extensionId, context, page }) => {
    const popup = new PopupPage(page, extensionId);
    await popup.open();

    const [optionsPage] = await Promise.all([context.waitForEvent("page"), popup.settingsButton.click()]);

    await expect(optionsPage).toHaveURL(`chrome-extension://${extensionId}/options.html`);
  });
});
