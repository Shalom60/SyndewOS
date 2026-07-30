import { Page } from '@playwright/test';

export class BasePage {
  constructor(readonly page: Page) {}

  async goto(url: string = 'https://account-dev.syndewos.com') {
    // Uses baseURL from playwright.config.ts (https://account-dev.syndewos.com)
    await this.page.goto(url);
  }

  async waitForLoadState() {
    await this.page.waitForLoadState('networkidle');
  }

  async waitForTimeout(ms: number) {
    await this.page.waitForTimeout(ms);
  }

  async takeScreenshot(name: string) {
    await this.page.screenshot({ path: `screenshots/${name}.png` });
  }
}
