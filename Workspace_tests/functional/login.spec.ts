import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { testUsers } from '../fixtures/testConfig';

test.setTimeout(1800000);

test.describe('Workspace Login Tests', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigateToLoginPage();
  });

  test.describe('Positive Tests - Successful Login', () => {
    test('should successfully login with valid credentials and display the workspace home page header', async () => {
      const email = testUsers.email;
      const password = testUsers.password;

      await loginPage.login(email, password);

      const isHomeHeaderVisible = await loginPage.isDashboardVisible();
      expect(isHomeHeaderVisible).toBe(true);

      const homeHeaderText = await loginPage.getDashboardText();
      expect(homeHeaderText).toBeTruthy();
      expect((homeHeaderText?.toLowerCase() || '')).toMatch(/your day|welcome back|workspace/);

      const currentUrl = await loginPage.getCurrentUrl();
      expect(currentUrl).not.toContain('login');
    });

    test('should maintain session after login', async () => {
      await loginPage.login(testUsers.email, testUsers.password);
      await loginPage.waitForTimeout(2000);

      const isHomeHeaderVisible = await loginPage.isDashboardVisible();
      expect(isHomeHeaderVisible).toBe(true);
    });
  });

  test.describe('Negative Tests - Form Validation', () => {
    test('should show error when logging in with non-existent email', async () => {
      const nonExistentEmail = 'nonexistent@example.com';
      const validPassword = testUsers.password;

      await loginPage.fillUsernameOrEmail(nonExistentEmail);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();

      const isErrorVisible = await loginPage.isErrorMessageVisible();
      expect(isErrorVisible).toBe(true);
      const errorMessage = await loginPage.getErrorMessage();
      expect(errorMessage?.toLowerCase()).toContain('invalid');
    });

    test('should show error when logging in with incorrect password', async () => {
      const validEmail = testUsers.email;
      const incorrectPassword = 'WrongPassword123!@#';

      await loginPage.fillUsernameOrEmail(validEmail);
      await loginPage.fillPassword(incorrectPassword);
      await loginPage.clickSignInButton();

      const isErrorVisible = await loginPage.isErrorMessageVisible();
      expect(isErrorVisible).toBe(true);
      const errorMessage = await loginPage.getErrorMessage();
      expect(errorMessage?.toLowerCase()).toContain('invalid');
    });

    test('should show error when email field is empty', async () => {
      const emptyEmail = '';
      const validPassword = testUsers.password;

      await loginPage.fillUsernameOrEmail(emptyEmail);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();

      const isValidationErrorVisible = await loginPage.isUsernameOrEmailValidationErrorVisible();
      expect(isValidationErrorVisible).toBe(true);
    });

    test('should show error when password field is empty', async () => {
      const validEmail = testUsers.email;
      const emptyPassword = '';

      await loginPage.fillUsernameOrEmail(validEmail);
      await loginPage.fillPassword(emptyPassword);
      await loginPage.clickSignInButton();

      const isValidationErrorVisible = await loginPage.isPasswordValidationErrorVisible();
      expect(isValidationErrorVisible).toBe(true);
    });

    test('should show error when both email and password are empty', async () => {
      await loginPage.fillUsernameOrEmail('');
      await loginPage.fillPassword('');
      await loginPage.clickSignInButton();

      const hasUsernameError = await loginPage.isUsernameOrEmailValidationErrorVisible();
      const hasPasswordError = await loginPage.isPasswordValidationErrorVisible();
      expect(hasUsernameError).toBe(true);
      expect(hasPasswordError).toBe(true);
    });
  });

  test.describe('Security Tests - XSS Prevention', () => {
    test('should prevent XSS attack via email field - alert payload', async () => {
      const xssPayload = '<script>alert("XSS")</script>';
      const validPassword = testUsers.password;

      await loginPage.fillUsernameOrEmail(xssPayload);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();

      let alertTriggered = false;
      loginPage.page.once('dialog', async (dialog) => {
        alertTriggered = true;
        await dialog.dismiss();
      });

      await loginPage.waitForTimeout(2000);
      expect(alertTriggered).toBe(false);

      const isErrorVisible = await loginPage.isErrorMessageVisible();
      expect(isErrorVisible).toBe(true);
    });

    test('should prevent XSS attack via email field - img onerror payload', async () => {
      const xssPayload = '<img src=x onerror="alert(\'XSS\')">';
      const validPassword = testUsers.password;

      await loginPage.fillUsernameOrEmail(xssPayload);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();

      let alertTriggered = false;
      loginPage.page.once('dialog', async (dialog) => {
        alertTriggered = true;
        await dialog.dismiss();
      });

      await loginPage.waitForTimeout(2000);
      expect(alertTriggered).toBe(false);

      const isErrorVisible = await loginPage.isErrorMessageVisible();
      expect(isErrorVisible).toBe(true);
    });

    test('should prevent XSS attack via password field - script tag payload', async () => {
      const validEmail = testUsers.email;
      const xssPayload = '<script>alert("XSS in password")</script>';

      await loginPage.fillUsernameOrEmail(validEmail);
      await loginPage.fillPassword(xssPayload);
      await loginPage.clickSignInButton();

      let alertTriggered = false;
      loginPage.page.once('dialog', async (dialog) => {
        alertTriggered = true;
        await dialog.dismiss();
      });

      await loginPage.waitForTimeout(2000);
      expect(alertTriggered).toBe(false);
    });

    test('should prevent XSS attack via email field - event handler payload', async () => {
      const xssPayload = '" onmouseover="alert(\'XSS\')" "';
      const validPassword = testUsers.password;

      await loginPage.fillUsernameOrEmail(xssPayload);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();

      let alertTriggered = false;
      loginPage.page.once('dialog', async (dialog) => {
        alertTriggered = true;
        await dialog.dismiss();
      });

      await loginPage.waitForTimeout(2000);
      expect(alertTriggered).toBe(false);

      const isErrorVisible = await loginPage.isErrorMessageVisible();
      expect(isErrorVisible).toBe(true);
    });

    test('should prevent XSS attack via email field - SVG payload', async () => {
      const xssPayload = '<svg onload="alert(\'XSS\')">';
      const validPassword = testUsers.password;

      await loginPage.fillUsernameOrEmail(xssPayload);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();

      let alertTriggered = false;
      loginPage.page.once('dialog', async (dialog) => {
        alertTriggered = true;
        await dialog.dismiss();
      });

      await loginPage.waitForTimeout(2000);
      expect(alertTriggered).toBe(false);

      const isErrorVisible = await loginPage.isErrorMessageVisible();
      expect(isErrorVisible).toBe(true);
    });

    test('should prevent XSS attack via password field - img onerror payload', async () => {
      const validEmail = testUsers.email;
      const xssPayload = '<img src=x onerror="alert(\'XSS\')">';

      await loginPage.fillUsernameOrEmail(validEmail);
      await loginPage.fillPassword(xssPayload);
      await loginPage.clickSignInButton();

      let alertTriggered = false;
      loginPage.page.once('dialog', async (dialog) => {
        alertTriggered = true;
        await dialog.dismiss();
      });

      await loginPage.waitForTimeout(2000);
      expect(alertTriggered).toBe(false);
    });

    test('should not execute JavaScript code in email field', async ({ page }) => {
      const validPassword = testUsers.password;
      const consoleLogPayload = '"; console.log("XSS"); "';

      let consoleMessageCaptured = false;
      page.on('console', (msg) => {
        if (msg.text().includes('XSS')) {
          consoleMessageCaptured = true;
        }
      });

      await loginPage.fillUsernameOrEmail(consoleLogPayload);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();
      await loginPage.waitForTimeout(2000);

      expect(consoleMessageCaptured).toBe(false);
    });

    test('should encode HTML entities in error messages', async () => {
      const xssPayload = '<script>alert("test")</script>@example.com';
      const validPassword = testUsers.password;

      await loginPage.fillUsernameOrEmail(xssPayload);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();

      const errorMessage = await loginPage.getErrorMessage();
      expect(errorMessage).toBeTruthy();
      expect(errorMessage).not.toContain('<script>');
    });

    test('should prevent SQL injection via email field', async () => {
      const sqlInjectionPayload = "' OR '1'='1";
      const validPassword = testUsers.password;

      await loginPage.fillUsernameOrEmail(sqlInjectionPayload);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();

      const isErrorVisible = await loginPage.isErrorMessageVisible();
      expect(isErrorVisible).toBe(true);
      const isDashboardVisible = await loginPage.isDashboardVisible();
      expect(isDashboardVisible).toBe(false);
    });

    test('should prevent SQL injection via password field', async () => {
      const validEmail = testUsers.email;
      const sqlInjectionPayload = "' OR '1'='1' --";

      await loginPage.fillUsernameOrEmail(validEmail);
      await loginPage.fillPassword(sqlInjectionPayload);
      await loginPage.clickSignInButton();

      const isErrorVisible = await loginPage.isErrorMessageVisible();
      expect(isErrorVisible).toBe(true);
      const isDashboardVisible = await loginPage.isDashboardVisible();
      expect(isDashboardVisible).toBe(false);
    });

    test('should prevent command injection via email field', async () => {
      const commandInjectionPayload = 'user@example.com; rm -rf /';
      const validPassword = testUsers.password;

      await loginPage.fillUsernameOrEmail(commandInjectionPayload);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();

      const isErrorVisible = await loginPage.isErrorMessageVisible();
      expect(isErrorVisible).toBe(true);
    });
  });

  test.describe('Security Tests - Rate Limiting & Brute Force', () => {
    test('should handle multiple failed login attempts gracefully', async () => {
      const invalidPassword = 'WrongPassword123!@#';

      for (let i = 0; i < 3; i++) {
        await loginPage.fillUsernameOrEmail(testUsers.email);
        await loginPage.fillPassword(invalidPassword);
        await loginPage.clickSignInButton();
        await loginPage.waitForTimeout(500);
      }

      const isErrorVisible = await loginPage.isErrorMessageVisible();
      expect(isErrorVisible).toBe(true);

      const isDashboardVisible = await loginPage.isDashboardVisible();
      expect(isDashboardVisible).toBe(false);
    });
  });

  test.describe('UI/UX Tests - Form Elements', () => {
    test('should clear fields when reset', async () => {
      await loginPage.fillUsernameOrEmail(testUsers.email);
      await loginPage.fillPassword(testUsers.password);
      await loginPage.clearUsernameOrEmail();
      await loginPage.clearPassword();

      const emailValue = await loginPage.getUsernameOrEmailValue();
      const passwordValue = await loginPage.getPasswordValue();

      expect(emailValue).toBe('');
      expect(passwordValue).toBe('');
    });
  });
});
