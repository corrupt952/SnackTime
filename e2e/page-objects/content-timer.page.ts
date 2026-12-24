import { expect, Locator } from "@playwright/test";
import { BasePage } from "./base.page";

export class ContentTimerPage extends BasePage {
  get timers(): Locator {
    return this.page.locator("#snack-time-root");
  }

  async verifyTimerCount(count: number): Promise<void> {
    await expect(this.timers).toHaveCount(count);
    for (const timer of await this.timers.all()) {
      await expect(timer).toBeVisible();
    }
  }

  async bringToFront(): Promise<void> {
    const client = await this.page.context().newCDPSession(this.page);
    await client.send("Page.bringToFront");
  }

  async getTimerBox() {
    return (await this.timers.boundingBox())!;
  }

  async getViewportSize(): Promise<{ width: number; height: number }> {
    return await this.page.evaluate(() => {
      const { clientWidth, clientHeight } = (globalThis as any).document.documentElement;
      return { width: clientWidth, height: clientHeight };
    });
  }

  async dragTimerTo(x: number, y: number): Promise<void> {
    await this.timers.hover();
    await this.page.mouse.down();
    await this.page.mouse.move(x, y, { steps: 5 });
    await this.page.mouse.up();
  }
}
