import { Page } from '@playwright/test';

export class CommonHelpers {
  static async waitForElement(page: Page, selector: string, timeout: number = 5000) {
    await page.waitForSelector(selector, { timeout });
  }

  static async clickElement(page: Page, selector: string) {
    await page.click(selector);
  }

  static async fillInput(page: Page, selector: string, value: string) {
    await page.fill(selector, value);
  }

  static async getText(page: Page, selector: string) {
    return await page.textContent(selector);
  }
}
