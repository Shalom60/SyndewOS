import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  async navigateToHome() {
    await this.goto('/');
    await this.waitForLoadState();
  }

  async isPageLoaded() {
    return await this.page.isVisible('body');
  }
}
