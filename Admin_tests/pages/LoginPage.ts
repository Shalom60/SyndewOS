/**
 * LOGIN PAGE OBJECT MODEL (POM)
 * 
 * ANALYZED WITH PLAYWRIGHT MCP SERVER - https://admin-dev.syndewos.com/
 * 
 * ACTUAL PAGE FLOW (Based on Playwright MCP Analysis):
 * 1. Landing Page: https://admin-dev.syndewos.com/
 *    - Has SyndewOS branding
 *    - Contains "Sign in" button on the right
 * 
 * 2. Login Page: https://platform-dev.syndewos.com/account/login (DIFFERENT DOMAIN!)
 *    - Username or Email field (NOT just email)
 *    - Password field
 *    - Sign In button
 *    - Remember me checkbox
 *    - Forgot password link
 */

import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  // ============ PAGE SELECTORS (From Playwright MCP Server Analysis) ============
  
  // Landing page button that navigates to login form
  private readonly landingPageSignInButton = 'button:has-text("Sign in")';

  // Login form inputs - Note: It's "Username or Email", NOT just email field
  private readonly usernameOrEmailInput = 'textbox[name*="username"], textbox[name*="email"], input[type="text"]';
  private readonly passwordInput = 'textbox[name*="password"], input[type="password"]';
  private readonly signInButton = 'button:has-text("Sign In")';
  
  // FIELD-LEVEL VALIDATION ERRORS (not alerts, but text underneath fields)
  // These appear as generic <div> elements directly under each input field
  private readonly usernameOrEmailValidationError = ':has-text("Username or email is required")';
  private readonly passwordValidationError = ':has-text("Password is required")';
 // private readonly anyValidationError = ':has-text("is required")'; // Catch all validation errors
  
  // Error and success indicators
  private readonly errorMessage = '[role="alert"], .error-message, .validation-error, .alert';
  private readonly dashboardText = 'h1:has-text("Dashboard"), h1:has-text("Welcome"), .dashboard-title';
  private readonly rememberMeCheckbox = 'input[type="checkbox"]';

  /**
   * Navigate to admin landing page and click sign-in button to reach login form
   * This handles the multi-step navigation: landing page → click sign in → login form
   */
  async navigateToLoginPage() {
    // Step 1: Navigate to admin landing page
    await this.page.goto('https://admin-dev.syndewos.com');
    await this.waitForLoadState();

    // Step 2: Wait for the landing page sign-in button to be visible
    await this.page.waitForSelector(this.landingPageSignInButton, { state: 'visible', timeout: 15000 });

    // Step 3: Click sign-in button and wait for navigation to the login form
    await Promise.all([
      this.page.waitForNavigation({ waitUntil: 'networkidle' }),
      this.page.click(this.landingPageSignInButton),
    ]);

    // Step 4: Confirm the login form is visible before continuing
    await this.page.waitForSelector(this.usernameOrEmailInput, { state: 'visible', timeout: 15000 });
  }

  /**
   * Perform complete login with username/email and password
   * Assumes user is already on the login form
   */
  async login(usernameOrEmail: string, password: string) {
    await this.page.fill(this.usernameOrEmailInput, usernameOrEmail);
    await this.page.fill(this.passwordInput, password);
    await this.page.click(this.signInButton);
    // Wait for navigation or response
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Check if dashboard is visible (login success indicator)
   */
  async isDashboardVisible(): Promise<boolean> {
    try {
      return await this.page.isVisible(this.dashboardText);
    } catch {
      return false;
    }
  }

  /**
   * Get dashboard text content
   */
  async getDashboardText(): Promise<string | null> {
    try {
      return await this.page.textContent(this.dashboardText);
    } catch {
      return null;
    }
  }

  /**
   * Get error message displayed on page
   */
  async getErrorMessage(): Promise<string | null> {
    try {
      return await this.page.textContent(this.errorMessage);
    } catch {
      return null;
    }
  }

  /**
   * Check if error message is visible
   */
  async isErrorMessageVisible(): Promise<boolean> {
    try {
      return await this.page.isVisible(this.errorMessage);
    } catch {
      return false;
    }
  }

  /**
   * Fill username/email input field
   */
  async fillUsernameOrEmail(usernameOrEmail: string) {
    await this.page.fill(this.usernameOrEmailInput, usernameOrEmail);
  }

  /**
   * Fill password input field
   */
  async fillPassword(password: string) {
    await this.page.fill(this.passwordInput, password);
  }

  /**
   * Click sign-in button
   */
  async clickSignInButton() {
    await this.page.click(this.signInButton);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Clear username/email field
   */
  async clearUsernameOrEmail() {
    await this.page.fill(this.usernameOrEmailInput, '');
  }

  /**
   * Clear password field
   */
  async clearPassword() {
    await this.page.fill(this.passwordInput, '');
  }

  /**
   * Check if username/email field is visible
   */
  async isUsernameOrEmailFieldVisible(): Promise<boolean> {
    try {
      return await this.page.isVisible(this.usernameOrEmailInput);
    } catch {
      return false;
    }
  }

  /**
   * Check if password field is visible
   */
  async isPasswordFieldVisible(): Promise<boolean> {
    try {
      return await this.page.isVisible(this.passwordInput);
    } catch {
      return false;
    }
  }

  /**
   * Get current page URL
   */
  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  /**
   * Wait for specific timeout
   */
  async waitForTimeout(ms: number) {
    await this.page.waitForTimeout(ms);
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

async getUsernameOrEmailValue(): Promise<string> {
  return this.page.inputValue(this.usernameOrEmailInput);
}

async getPasswordValue(): Promise<string> {
  return this.page.inputValue(this.passwordInput);
}
  // async hasAnyFieldValidationErrors(): Promise<boolean> {
  //   try {
  //     return await this.page.isVisible(this.anyValidationError);
  //   } catch {
  //     return false;
  //   }
  // }
}
