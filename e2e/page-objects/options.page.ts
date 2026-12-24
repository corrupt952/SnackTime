import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "./base.page";

export class OptionsPage extends BasePage {
  constructor(
    page: Page,
    private readonly extensionId: string,
  ) {
    super(page);
  }

  async open(): Promise<void> {
    await this.goto(`chrome-extension://${this.extensionId}/options.html`);
  }

  async reload(): Promise<void> {
    await this.page.reload();
    await this.page.waitForLoadState("networkidle");
  }

  getSection(id: "general" | "appearance" | "notification" | "about"): Locator {
    return this.page.locator(`#${id} h2`);
  }

  async navigateTo(id: "general" | "appearance" | "notification" | "about"): Promise<void> {
    await this.page.locator(`nav a[href="#${id}"]`).click();
  }

  async selectLanguage(language: "system" | "en" | "ja"): Promise<void> {
    await this.page.locator(`label[for="language-${language}"]`).click();
  }

  async verifyLanguageSelected(language: "system" | "en" | "ja"): Promise<void> {
    await expect(this.page.locator(`#language-${language}`)).toBeChecked();
  }

  async selectPosition(position: string): Promise<void> {
    await this.page.locator(`#position-${position}`).click();
  }

  async verifyPositionSelected(position: string): Promise<void> {
    await expect(this.page.locator(`#position-${position}`)).toHaveAttribute("aria-pressed", "true");
  }

  get presetInputs(): Locator {
    return this.page.locator('input[type="number"]');
  }

  async verifyPresetValues(values: number[]): Promise<void> {
    for (const [index, value] of values.entries()) {
      await expect(this.presetInputs.nth(index)).toHaveValue(String(value));
    }
  }

  async selectTheme(scheme: string): Promise<void> {
    await this.page.locator(`button[data-theme="${scheme}"]`).click();
  }

  async verifyThemeSelected(scheme: string): Promise<void> {
    await expect(this.page.locator(`button[data-theme="${scheme}"]`)).toHaveAttribute("data-selected", "true");
  }

  async selectNotificationType(type: "alarm" | "none"): Promise<void> {
    await this.page.locator(`label[for="notification-type-${type}"]`).click();
  }

  async verifyNotificationTypeSelected(type: "alarm" | "none"): Promise<void> {
    await expect(this.page.locator(`#notification-type-${type}`)).toBeChecked();
  }

  getSoundCard(sound: string): Locator {
    return this.page.locator(`label[for="alarm-sound-${sound}"]`);
  }

  async verifySoundSelected(sound: string): Promise<void> {
    await expect(this.page.locator(`#alarm-sound-${sound}`)).toBeChecked();
  }

  get previewButton(): Locator {
    return this.page.getByRole("button", { name: "Preview" });
  }

  get volumeSlider(): Locator {
    return this.page.getByRole("slider");
  }

  get volumePercentage(): Locator {
    return this.page.locator(".volume output");
  }
}
