import { test, expect } from "../fixtures/extension";
import { OptionsPage } from "../page-objects/options.page";
import { PopupPage } from "../page-objects/popup.page";

test.describe("Options", () => {
  test("should scroll to the section chosen in the sidebar", async ({ extensionId, page }) => {
    const options = new OptionsPage(page, extensionId);
    await options.open();
    await expect(options.getSection("about")).not.toBeInViewport();

    for (const section of ["about", "general", "notification", "appearance"] as const) {
      await options.navigateTo(section);
      await expect(options.getSection(section)).toBeInViewport();
    }
    await expect(options.getSection("general")).not.toBeInViewport();
  });

  test("should restore a rejected number in the input", async ({ extensionId, page }) => {
    const options = new OptionsPage(page, extensionId);
    await options.open();
    const input = options.presetInputs.first();

    for (const value of ["-5", "1000", ""]) {
      await input.fill(value);
      await expect(input).toHaveValue("1");
    }

    await input.fill("30");
    await expect(input).toHaveValue("30");
  });

  test("should keep a preset after holding the arrow key", async ({ extensionId, page }) => {
    const options = new OptionsPage(page, extensionId);
    await options.open();
    const input = options.presetInputs.first();

    await input.focus();
    for (let i = 0; i < 150; i++) {
      await page.keyboard.down("ArrowUp");
    }
    await page.keyboard.up("ArrowUp");
    await expect(input).toHaveValue("151");

    await options.reload();
    await expect(input).toHaveValue("151");
  });

  test("should ignore clicks on the sounds while notifications are off", async ({ extensionId, page }) => {
    const options = new OptionsPage(page, extensionId);
    await options.open();
    await options.selectNotificationType("none");
    await options.verifyNotificationTypeSelected("none");

    await options.getSoundCard("Piano").scrollIntoViewIfNeeded();
    const { x, y, width, height } = (await options.getSoundCard("Piano").boundingBox())!;
    await page.mouse.click(x + width / 2, y + height / 2);
    await options.verifySoundSelected("Simple");

    await options.selectNotificationType("alarm");
    await options.getSoundCard("Piano").click();
    await options.verifySoundSelected("Piano");
  });

  test("should play every sound file", async ({ extensionId, page }) => {
    const errors: string[] = [];
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    const options = new OptionsPage(page, extensionId);
    await options.open();

    for (const sound of ["Simple", "Piano", "Vibraphone", "SteelDrums"]) {
      await options.getSoundCard(sound).click();
      await options.verifySoundSelected(sound);
      const [response] = await Promise.all([
        page.waitForResponse((response) => response.url().endsWith(`/sounds/${sound}.wav`)),
        options.previewButton.click(),
      ]);
      expect(response.ok()).toBe(true);
    }
    expect(errors).toEqual([]);
  });

  test("should keep the volume after dragging and after holding a key", async ({ extensionId, page }) => {
    const options = new OptionsPage(page, extensionId);
    await options.open();
    await options.volumeSlider.scrollIntoViewIfNeeded();
    const { x, y, width, height } = (await options.volumeSlider.boundingBox())!;
    const middle = y + height / 2;

    await page.mouse.move(x + width / 2, middle);
    await page.mouse.down();
    await page.mouse.move(x + width, middle, { steps: 100 });
    await page.mouse.move(x, middle, { steps: 100 });
    await page.mouse.up();
    await expect(options.volumePercentage).toHaveText("0%");
    await options.reload();
    await expect(options.volumePercentage).toHaveText("0%");

    await options.volumeSlider.focus();
    for (let i = 0; i < 20; i++) {
      await page.keyboard.down("ArrowRight");
    }
    await page.keyboard.up("ArrowRight");
    await expect(options.volumePercentage).toHaveText("20%");
    await options.reload();
    await expect(options.volumePercentage).toHaveText("20%");
  });

  test("should keep a change made right before the page is closed", async ({ extensionId, context }) => {
    const page = await context.newPage();
    const options = new OptionsPage(page, extensionId);
    await options.open();
    await options.verifyPositionSelected("top-right");

    await page
      .evaluate(() => {
        const { document, window } = globalThis as any;
        document.querySelector("#position-center").click();
        window.close();
      })
      .catch(() => {});
    await expect.poll(() => page.isClosed()).toBe(true);

    const reopened = new OptionsPage(await context.newPage(), extensionId);
    await reopened.open();
    await reopened.verifyPositionSelected("center");
  });

  test("should share every setting with the reopened page and the popup", async ({ extensionId, context }) => {
    const options = new OptionsPage(await context.newPage(), extensionId);
    await options.open();
    await options.selectPosition("bottom-left");
    for (const [index, minutes] of [25, 5, 90, 30].entries()) {
      await options.presetInputs.nth(index).fill(String(minutes));
    }
    await options.selectTheme("mint");
    await options.getSoundCard("Vibraphone").click();
    await options.selectNotificationType("none");
    await options.selectLanguage("ja");
    await options.verifyLanguageSelected("ja");
    await options.close();

    const reopened = new OptionsPage(await context.newPage(), extensionId);
    await reopened.open();
    await reopened.verifyLanguageSelected("ja");
    await reopened.verifyPositionSelected("bottom-left");
    await reopened.verifyPresetValues([25, 5, 90, 30]);
    await reopened.verifyThemeSelected("mint");
    await reopened.verifySoundSelected("Vibraphone");
    await reopened.verifyNotificationTypeSelected("none");

    const popup = new PopupPage(await context.newPage(), extensionId);
    await popup.open();
    await expect(popup.headings).toHaveText(["プリセット", "履歴"]);
    await expect(popup.presets).toHaveText(["25:00", "05:00", "01:30:00", "30:00", /.+/]);
    await expect(popup.htmlElement).toHaveClass(/mint/);
  });
});
