import { Page } from '@playwright/test';

export class BasePage {
  constructor(readonly page: Page) {}

  async goto(url: string = 'https://workspace-dev.syndewos.com/') {
    // Resolve relative paths against the workspace base URL.
    const targetUrl = url.startsWith('http') ? url : `https://workspace-dev.syndewos.com${url}`;
    await this.page.goto(targetUrl);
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
