import { Locator, Page } from "@playwright/test";
import { BasePage } from "./base.page";

export class PopupPage extends BasePage {
  constructor(
    page: Page,
    private readonly extensionId: string,
  ) {
    super(page);
  }

  async open(): Promise<void> {
    await this.goto(`chrome-extension://${this.extensionId}/popup.html`);
  }

  get container(): Locator {
    return this.page.locator(".popup");
  }

  get htmlElement(): Locator {
    return this.page.locator("html");
  }

  get headings(): Locator {
    return this.page.locator(".popup__heading");
  }

  get settingsButton(): Locator {
    return this.page.locator(".popup__settings");
  }

  get presets(): Locator {
    return this.page.locator(".popup__list").nth(0).locator("button");
  }

  get history(): Locator {
    return this.page.locator(".popup__list").nth(1).locator("button");
  }

  get customButton(): Locator {
    return this.presets.last();
  }

  get endTimeButton(): Locator {
    return this.page.locator(".popup__end-time button");
  }

  get timeInput(): Locator {
    return this.page.locator('input[type="time"]');
  }

  get setButton(): Locator {
    return this.page.getByRole("button", { name: "Set", exact: true });
  }
}
