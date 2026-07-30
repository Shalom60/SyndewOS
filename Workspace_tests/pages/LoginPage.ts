import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  private readonly landingPageSignInButton = 'button:has-text("Sign in"):not(:has(img))';
  private readonly usernameOrEmailInput = 'textbox[name*="username"], textbox[name*="email"], input[type="text"], input[name*="username"], input[name*="email"]';
  private readonly passwordInput = 'textbox[name*="password"], input[type="password"]';
  private readonly signInButton = 'button:has-text("Sign In")';
  private readonly usernameOrEmailValidationError = ':has-text("Username or email is required"), :has-text("Email is required")';
  private readonly passwordValidationError = ':has-text("Password is required")';
  private readonly errorMessage = '[role="alert"], .error-message, .validation-error, .alert';
  private readonly homePageHeader = 'h1:has-text("Your day, organised."), h1:has-text("Welcome back"), h1:has-text("Workspace"), .workspace-header';
  private readonly loginResultSelector = 'h1:has-text("Your day, organised."), h1:has-text("Welcome back"), h1:has-text("Workspace"), .workspace-header, [role="alert"], .error-message, .validation-error, .alert';

  async navigateToLoginPage() {
    await this.goto('https://workspace-dev.syndewos.com/');
    await this.waitForLoadState();

    if (await this.page.isVisible(this.landingPageSignInButton)) {
      await Promise.all([
        this.page.waitForNavigation({ waitUntil: 'networkidle' }),
        this.page.click(this.landingPageSignInButton),
      ]);
    }

    await this.page.waitForSelector(this.usernameOrEmailInput, { state: 'visible', timeout: 15000 });
  }

  async login(usernameOrEmail: string, password: string) {
    await this.page.fill(this.usernameOrEmailInput, usernameOrEmail);
    await this.page.fill(this.passwordInput, password);
    await Promise.all([
      this.page.click(this.signInButton),
      this.page.waitForSelector(this.loginResultSelector, { state: 'visible', timeout: 60000 }),
    ]);
  }

  async isDashboardVisible(): Promise<boolean> {
    try {
      return await this.page.isVisible(this.homePageHeader);
    } catch {
      return false;
    }
  }

  async getDashboardText(): Promise<string | null> {
    try {
      return await this.page.textContent(this.homePageHeader);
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
