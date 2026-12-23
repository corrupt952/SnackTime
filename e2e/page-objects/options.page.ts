import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "./base.page";

export class OptionsPage extends BasePage {
  constructor(page: Page, private readonly extensionId: string) {
    super(page);
  }

  async open(): Promise<void> {
    await this.goto(`chrome-extension://${this.extensionId}/options.html`);
  }

  // Page header
  get pageHeaderTitle(): Locator {
    return this.page.locator("h1");
  }

  get pageHeaderIcon(): Locator {
    return this.page.locator("header svg.lucide-coffee");
  }

  get soundSettingsContainer(): Locator {
    return this.page.locator(".field", { has: this.page.locator("#alarm-sound-Simple") });
  }

  get volumeSettingsContainer(): Locator {
    return this.page.locator(".field", { has: this.volumeControl });
  }

  // Navigation
  getNavLink(text: string): Locator {
    return this.page.locator(`nav a:has-text("${text}")`);
  }

  async navigateTo(section: "General" | "Appearance" | "Notification" | "About"): Promise<void> {
    await this.getNavLink(section).click();
    await this.page.waitForURL(new RegExp(`#${section.toLowerCase()}`));
  }

  // Section headers
  getSectionHeader(text: string): Locator {
    return this.page.locator(`h2:text("${text}")`);
  }

  // Theme settings
  getThemeCard(scheme: string): Locator {
    return this.page.locator(`button[data-theme="${scheme}"]`);
  }

  getThemeLabel(scheme: string): Locator {
    return this.getThemeCard(scheme);
  }

  async selectTheme(scheme: string): Promise<void> {
    await this.getThemeCard(scheme).click();
  }

  async verifyThemeSelected(scheme: string): Promise<void> {
    await expect(this.getThemeCard(scheme)).toHaveAttribute("data-selected", "true");
  }

  // Theme category tabs
  getCategoryTab(category: "Basic" | "Seijaku"): Locator {
    return this.page.locator(`button:has-text("${category}")`).first();
  }

  async selectThemeCategory(category: "Basic" | "Seijaku"): Promise<void> {
    await this.getCategoryTab(category).click();
  }

  async verifyCategoryTabActive(category: "Basic" | "Seijaku"): Promise<void> {
    await expect(this.getCategoryTab(category)).toHaveAttribute("aria-pressed", "true");
  }

  get applyThemeToggle(): Locator {
    return this.page.locator("#apply-theme-to-settings");
  }

  get applyThemeLabel(): Locator {
    return this.page.locator('label[for="apply-theme-to-settings"]');
  }

  async toggleApplyTheme(): Promise<void> {
    await this.applyThemeToggle.click();
  }

  async verifyApplyThemeState(state: "checked" | "unchecked"): Promise<void> {
    await expect(this.applyThemeToggle).toBeChecked({ checked: state === "checked" });
  }

  get htmlElement(): Locator {
    return this.page.locator("html");
  }

  get previewContainer(): Locator {
    return this.page.locator(".preview");
  }

  // Notification settings
  getNotificationTypeRadio(type: "alarm" | "none"): Locator {
    return this.page.locator(`#notification-type-${type}`);
  }

  getNotificationTypeLabel(type: "alarm" | "none"): Locator {
    return this.page.locator(`label[for="notification-type-${type}"]`);
  }

  async selectNotificationType(type: "alarm" | "none"): Promise<void> {
    await this.getNotificationTypeLabel(type).click();
  }

  async verifyNotificationTypeSelected(type: "alarm" | "none"): Promise<void> {
    await expect(this.getNotificationTypeRadio(type)).toBeChecked();
  }

  // Sound settings
  getSoundRadio(sound: string): Locator {
    return this.page.locator(`#alarm-sound-${sound}`);
  }

  getSoundLabel(sound: string): Locator {
    return this.page.locator(`label[for="alarm-sound-${sound}"]`);
  }

  async selectSound(sound: string): Promise<void> {
    await this.getSoundLabel(sound).click();
  }

  async verifySoundSelected(sound: string): Promise<void> {
    await expect(this.getSoundRadio(sound)).toBeChecked();
  }

  get previewButton(): Locator {
    return this.page.locator('button:has-text("Preview")');
  }

  get volumeControl(): Locator {
    return this.page.locator(".volume");
  }

  get volumeSlider(): Locator {
    return this.volumeControl.getByRole("slider");
  }

  get volumePercentage(): Locator {
    return this.volumeControl.locator("output");
  }

  async adjustVolume(steps: number, direction: "right" | "left"): Promise<void> {
    await this.volumeSlider.focus();
    for (let i = 0; i < steps; i++) {
      await this.page.keyboard.press(direction === "right" ? "ArrowRight" : "ArrowLeft");
    }
  }

  // Position settings
  getPositionButton(position: string): Locator {
    return this.page.locator(`#position-${position}`);
  }

  async selectPosition(position: string): Promise<void> {
    await this.getPositionButton(position).click();
  }

  async verifyPositionSelected(position: string): Promise<void> {
    await expect(this.getPositionButton(position)).toHaveAttribute("aria-pressed", "true");
  }

  // Preset timer settings
  getPresetLabel(index: number): Locator {
    return this.page.locator(`text="Preset ${index}"`);
  }

  getPresetInput(index: number): Locator {
    return this.page.locator(`input[type="number"]`).nth(index - 1);
  }

  async setPresetValue(index: number, value: number): Promise<void> {
    await this.getPresetInput(index).fill(value.toString());
  }

  async verifyPresetValue(index: number, value: number): Promise<void> {
    await expect(this.getPresetInput(index)).toHaveValue(value.toString());
  }

  getTemplateButton(templateName: string): Locator {
    return this.page.locator(`button:has-text("${templateName}")`);
  }

  async applyTemplate(templateName: string): Promise<void> {
    await this.getTemplateButton(templateName).click();
  }

  get resetButton(): Locator {
    return this.page.locator('button:has-text("Reset to Defaults")');
  }

  async resetToDefaults(): Promise<void> {
    await this.resetButton.click();
  }

  getTemplateIndicator(templateName: string): Locator {
    const button = this.getTemplateButton(templateName);
    return button.locator(".selected-dot");
  }

  get customCard(): Locator {
    return this.page.locator(".choice", { hasText: "User defined" });
  }

  get customIndicator(): Locator {
    return this.customCard.locator(".selected-dot");
  }

  // Language settings
  getLanguageRadio(language: "system" | "en" | "ja"): Locator {
    return this.page.locator(`#language-${language}`);
  }

  getLanguageLabel(language: "system" | "en" | "ja"): Locator {
    return this.page.locator(`label[for="language-${language}"]`);
  }

  async selectLanguage(language: "system" | "en" | "ja"): Promise<void> {
    await this.getLanguageLabel(language).click();
  }

  async verifyLanguageSelected(language: "system" | "en" | "ja"): Promise<void> {
    await expect(this.getLanguageRadio(language)).toBeChecked();
  }

  // About section
  get aboutSection(): Locator {
    return this.page.locator("#about");
  }

  get appNameInAbout(): Locator {
    return this.aboutSection.locator("h3:has-text('Snack Time')");
  }

  get versionInAbout(): Locator {
    return this.aboutSection.locator("text=/Version/");
  }

  get authorLink(): Locator {
    return this.aboutSection.locator('a[href="https://zuki.dev"]');
  }

  get sourceCodeLink(): Locator {
    return this.aboutSection.locator('a[href="https://github.com/corrupt952/SnackTime"]');
  }

  get supportLink(): Locator {
    return this.aboutSection.locator('a[href="https://ko-fi.com/corrupt952"]');
  }

  get githubIssuesLink(): Locator {
    return this.aboutSection.locator('a[href="https://github.com/corrupt952/SnackTime/issues"]');
  }

  get twitterLink(): Locator {
    return this.aboutSection.locator('a[href="https://x.com/corrupt952"]');
  }

  get licenseSection(): Locator {
    return this.aboutSection.locator("text=/MIT License/");
  }

  // Utilities
  async reloadAndWaitForPage(): Promise<void> {
    await this.page.reload();
    await this.page.waitForLoadState("networkidle");
  }

  async scrollToSection(sectionName: string): Promise<void> {
    const section = this.getSectionHeader(sectionName);
    await section.scrollIntoViewIfNeeded();
  }

  async waitForUpdate(ms: number = 500): Promise<void> {
    await this.page.waitForTimeout(ms);
  }
}