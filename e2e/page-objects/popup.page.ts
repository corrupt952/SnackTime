import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "./base.page";

export class PopupPage extends BasePage {
  private readonly presetButtonMap = {
    "5": "1:00",
    "10": "3:00",
    "15": "5:00",
    "25": "10:00",
  };

  constructor(page: Page, private readonly extensionId: string) {
    super(page);
  }

  async open(): Promise<void> {
    await this.goto(`chrome-extension://${this.extensionId}/popup.html`);
  }

  get optionsUrl(): string {
    return `chrome-extension://${this.extensionId}/options.html`;
  }

  get settingsButton(): Locator {
    return this.page.locator("button").filter({ has: this.page.locator("svg.lucide-settings") });
  }

  get headerTitle(): Locator {
    return this.page.locator(".popup__title");
  }

  get headerCoffeeIcon(): Locator {
    return this.headerTitle.locator("svg.lucide-coffee");
  }

  get container(): Locator {
    return this.page.locator(".popup");
  }

  get htmlElement(): Locator {
    return this.page.locator("html");
  }

  get presetsHeading(): Locator {
    return this.page.locator(".popup__heading").first();
  }

  get recentHeading(): Locator {
    return this.page.locator(".popup__heading").nth(1);
  }

  get endTimeButtonLocator(): Locator {
    return this.page.locator(".popup__end-time button");
  }

  getPresetButtonByLabel(label: string): Locator {
    return this.page.locator(`button:has-text("${label}")`).first();
  }

  getPresetButton(minutes: "5" | "10" | "15" | "25"): Locator {
    const timeText = this.presetButtonMap[minutes];
    return this.page.locator(`button:has-text("${timeText}")`).first();
  }

  async clickPresetButton(minutes: "5" | "10" | "15" | "25"): Promise<void> {
    const button = this.getPresetButton(minutes);
    await button.click();
  }

  async verifyAllPresetButtonsVisible(): Promise<void> {
    const presets = ["5", "10", "15", "25"] as const;
    for (const preset of presets) {
      const button = this.getPresetButton(preset);
      await expect(button).toBeVisible();
    }
  }

  get customButton(): Locator {
    return this.page.locator("button").filter({ hasText: "⚡Custom" });
  }

  get endTimeButton(): Locator {
    return this.page.locator('button:has-text("Set end time")');
  }

  get modal(): Locator {
    return this.page.locator(".modal");
  }

  get timeInput(): Locator {
    return this.page.locator('input[type="time"]');
  }

  get cancelButton(): Locator {
    return this.page.getByRole("button", { name: "Cancel" });
  }

  get setButton(): Locator {
    return this.page.getByRole("button", { name: "Set", exact: true });
  }

  async openCustomDurationModal(): Promise<void> {
    await this.customButton.click();
  }

  async openEndTimeModal(): Promise<void> {
    await this.endTimeButton.click();
  }

  async closeModal(): Promise<void> {
    await this.cancelButton.click();
  }

  async fillTime(time: string): Promise<void> {
    await this.timeInput.fill(time);
  }

  async clickSetButton(): Promise<void> {
    await this.setButton.click();
  }

  async verifyModalVisible(): Promise<void> {
    await expect(this.modal).toBeVisible();
  }

  async verifyModalNotVisible(): Promise<void> {
    await expect(this.modal).not.toBeVisible();
  }

  // History section
  getHistoryItems(): Locator {
    return this.page.locator(".popup__list").nth(1).locator("button");
  }

  async getHistoryCount(): Promise<number> {
    return await this.getHistoryItems().count();
  }

  async clickHistoryItem(index: number): Promise<void> {
    await this.getHistoryItems().nth(index).click();
  }

  async getHistoryItemText(index: number): Promise<string> {
    const item = this.getHistoryItems().nth(index);
    return await item.textContent() || '';
  }

  async verifyHistoryEmpty(): Promise<void> {
    await expect(this.getPresetButton("5")).toBeVisible();
    await expect(this.getHistoryItems()).toHaveCount(0);
  }

  async verifyHistoryCount(expectedCount: number): Promise<void> {
    await expect(this.getHistoryItems()).toHaveCount(expectedCount);
  }
}