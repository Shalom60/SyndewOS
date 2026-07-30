/**
 * Admin login page class.
 * This is suite-specific because the admin login flow and URLs are different.
 */
import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  private readonly landingPageSignInButton = 'button:has-text("Sign in")';
  private readonly usernameOrEmailInput = 'textbox[name*="username"], textbox[name*="email"], input[type="text"]';
  private readonly passwordInput = 'textbox[name*="password"], input[type="password"]';
  private readonly signInButton = 'button:has-text("Sign In")';
  private readonly usernameOrEmailValidationError = ':has-text("Username or email is required")';
  private readonly passwordValidationError = ':has-text("Password is required")';
  private readonly errorMessage = '[role="alert"], .error-message, .validation-error, .alert';
  private readonly dashboardText = 'h1:has-text("Dashboard"), h1:has-text("Welcome"), .dashboard-title';

  async navigateToLoginPage() {
    await this.page.goto('https://admin-dev.syndewos.com');
    await this.waitForLoadState();

    await this.page.waitForSelector(this.landingPageSignInButton, { state: 'visible', timeout: 15000 });
    await Promise.all([
      this.page.waitForNavigation({ waitUntil: 'networkidle' }),
      this.page.click(this.landingPageSignInButton),
    ]);
    await this.page.waitForSelector(this.usernameOrEmailInput, { state: 'visible', timeout: 15000 });
  }

  async login(usernameOrEmail: string, password: string) {
    await this.page.fill(this.usernameOrEmailInput, usernameOrEmail);
    await this.page.fill(this.passwordInput, password);
    await this.page.click(this.signInButton);
    await this.page.waitForLoadState('networkidle');
  }

  async isDashboardVisible(): Promise<boolean> {
    try {
      return await this.page.isVisible(this.dashboardText);
    } catch {
      return false;
    }
  }

  async getDashboardText(): Promise<string | null> {
    try {
      return await this.page.textContent(this.dashboardText);
    } catch {
      return null;
    }
  }

  async getErrorMessage(): Promise<string | null> {
    try {
      return await this.page.textContent(this.errorMessage);
    } catch {
      return null;
    }
  }

  async isErrorMessageVisible(): Promise<boolean> {
    try {
      return await this.page.isVisible(this.errorMessage);
    } catch {
      return false;
    }
  }

  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  async fillUsernameOrEmail(usernameOrEmail: string) {
    await this.page.fill(this.usernameOrEmailInput, usernameOrEmail);
  }

  async fillPassword(password: string) {
    await this.page.fill(this.passwordInput, password);
  }

  async clickSignInButton() {
    await this.page.click(this.signInButton);
    await this.page.waitForLoadState('networkidle');
  }

  async clearUsernameOrEmail() {
    await this.page.fill(this.usernameOrEmailInput, '');
  }

  async clearPassword() {
    await this.page.fill(this.passwordInput, '');
  }

  async getUsernameOrEmailValue(): Promise<string> {
    return this.page.inputValue(this.usernameOrEmailInput);
  }

  async getPasswordValue(): Promise<string> {
    return this.page.inputValue(this.passwordInput);
  }

  async isUsernameOrEmailValidationErrorVisible(): Promise<boolean> {
    try {
      return await this.page.isVisible(this.usernameOrEmailValidationError);
    } catch {
      return false;
    }
  }

  async isPasswordValidationErrorVisible(): Promise<boolean> {
    try {
      return await this.page.isVisible(this.passwordValidationError);
    } catch {
      return false;
    }
  }
}
