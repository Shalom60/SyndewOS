import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { testConfig, testUsers } from '../fixtures/testConfig';

test.describe('Admin Login Tests', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigateToLoginPage(); // Navigate to landing page, then click sign-in to reach login form
  });

  test.describe('Positive Tests - Successful Login', () => {
    test('should successfully login with valid credentials and display dashboard', async ({ page }) => {
      // SYSTEM KEY: page parameter from Playwright test fixture
      // Arrange
      const email = testUsers.email; // CONFIG FILE: testUsers from fixtures
      const password = testUsers.password; // CONFIG FILE: testUsers from fixtures

      // Act
      await loginPage.login(email, password); 
      // await page.pause(); // SYSTEM KEY: Playwright debugging function 

      // Assert - Check if dashboard is visible
      const isDashboardVisible = await loginPage.isDashboardVisible();
      expect(isDashboardVisible).toBe(true);

      // Additional assertions
      const dashboardText = await loginPage.getDashboardText();
      expect(dashboardText).toBeTruthy();
      expect(dashboardText?.toLowerCase()).toContain('dashboard');

      // Verify URL changed (not on login page anymore)
      const currentUrl = await loginPage.getCurrentUrl();
      expect(currentUrl).not.toContain('login');
    });

    test('should maintain session after login', async () => {
      // Login
      await loginPage.login(testUsers.email, testUsers.password);
      await loginPage.waitForTimeout(2000);

      // Verify dashboard is still visible
      const isDashboardVisible = await loginPage.isDashboardVisible();
      expect(isDashboardVisible).toBe(true);
    });
  });

  test.describe('Negative Tests - Form Validation', () => {
    
    test('should show error when logging in with non-existent email', async () => {
      // Arrange
      const nonExistentEmail = 'nonexistent@example.com';
      const validPassword = testUsers.password;

      // Act
      await loginPage.fillUsernameOrEmail(nonExistentEmail);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();

      // Assert
      const isErrorVisible = await loginPage.isErrorMessageVisible();
      expect(isErrorVisible).toBe(true);
      const errorMessage = await loginPage.getErrorMessage();
      expect(errorMessage?.toLowerCase()).toContain('invalid');
    });

    test('should show error when logging in with incorrect password', async () => {
      // Arrange
      const validEmail = testUsers.email;
      const incorrectPassword = 'WrongPassword123!@#';

      // Act
      await loginPage.fillUsernameOrEmail(validEmail);
      await loginPage.fillPassword(incorrectPassword);
      await loginPage.clickSignInButton();

      // Assert
      const isErrorVisible = await loginPage.isErrorMessageVisible();
      expect(isErrorVisible).toBe(true);
      const errorMessage = await loginPage.getErrorMessage();
      expect(errorMessage?.toLowerCase()).toContain('invalid');
    });

    test('should show error when email field is empty', async () => {
      // Arrange
      const emptyEmail = '';
      const validPassword = testUsers.password; // CONFIG FILE: from fixtures

      // Act
      await loginPage.fillUsernameOrEmail(emptyEmail);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();

      // Assert
      // Check for field-level validation error (text underneath field, NOT alert)
      const isValidationErrorVisible = await loginPage.isUsernameOrEmailValidationErrorVisible();
      expect(isValidationErrorVisible).toBe(true);
    });

    test('should show error when password field is empty', async () => {
      // Arrange
      const validEmail = testUsers.email; // CONFIG FILE: from fixtures
      const emptyPassword = '';

      // Act
      await loginPage.fillUsernameOrEmail(validEmail);
      await loginPage.fillPassword(emptyPassword);
      await loginPage.clickSignInButton();

      // Assert
      const isValidationErrorVisible = await loginPage.isPasswordValidationErrorVisible();
      expect(isValidationErrorVisible).toBe(true);
    });

    test('should show error when both email and password are empty', async () => {
      // Arrange - leave both fields empty

      // Act
      await loginPage.fillUsernameOrEmail('');  // Focus on field with empty value
      await loginPage.fillPassword('');
      await loginPage.clickSignInButton();

      // Assert
      // Check for field-level validation errors (text underneath fields, NOT alert)
      const hasUsernameError = await loginPage.isUsernameOrEmailValidationErrorVisible();
      const hasPasswordError = await loginPage.isPasswordValidationErrorVisible();
      
      // Both fields should show validation errors
      expect(hasUsernameError).toBe(true);
      expect(hasPasswordError).toBe(true);
      
      // Alternative: use generic check for any validation errors
      // const hasAnyErrors = await loginPage.hasAnyFieldValidationErrors();
      // expect(hasAnyErrors).toBe(true);
    });

    // test('should show error for email with special characters', async () => {
    //   // Arrange
    //   const invalidEmail = 'user@@@example.com';
    //   const validPassword = testUsers.password;

    //   // Act
    //   await loginPage.fillUsernameOrEmail(invalidEmail);
    //   await loginPage.fillPassword(validPassword);
    //   await loginPage.clickSignInButton();

    //   // Assert
    //   const isErrorVisible = await loginPage.isErrorMessageVisible();
    //   expect(isErrorVisible).toBe(true);
    // });

    // test('should show error for email without domain', async () => {
    //   // Arrange
    //   const invalidEmail = 'userexample@';
    //   const validPassword = testUsers.password;

    //   // Act
    //   await loginPage.fillUsernameOrEmail(invalidEmail);
    //   await loginPage.fillPassword(validPassword);
    //   await loginPage.clickSignInButton();

    //   // Assert
    //   const isErrorVisible = await loginPage.isErrorMessageVisible();
    //   expect(isErrorVisible).toBe(true);
    // });

    // test('should show error for password with less than minimum required characters', async () => {
    //   // Arrange
    //   const validEmail = testUsers.email;
    //   const shortPassword = '123';

    //   // Act
    //   await loginPage.fillUsernameOrEmail(validEmail);
    //   await loginPage.fillPassword(shortPassword);
    //   await loginPage.clickSignInButton();

    //   // Assert
    //   const isErrorVisible = await loginPage.isErrorMessageVisible();
    //   expect(isErrorVisible).toBe(true);
    // });

    // test('should show error when email has leading/trailing spaces', async () => {
    //   // Arrange
    //   const emailWithSpaces = '  ' + testUsers.email + '  ';
    //   const validPassword = testUsers.password;

    //   // Act
    //   await loginPage.fillUsernameOrEmail(emailWithSpaces);
    //   await loginPage.fillPassword(validPassword);
    //   await loginPage.clickSignInButton();

    //   // Assert
    //   const isErrorVisible = await loginPage.isErrorMessageVisible();
    //   expect(isErrorVisible).toBe(true);
    // });
  });

  test.describe('Security Tests - XSS Prevention', () => {
    test('should prevent XSS attack via email field - alert payload', async () => {
      // Arrange
      const xssPayload = '<script>alert("XSS")</script>';
      const validPassword = testUsers.password;

      // Act
      await loginPage.fillUsernameOrEmail(xssPayload);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();

      // Assert - Ensure no alert is triggered
      let alertTriggered = false;
      loginPage.page.once('dialog', async (dialog) => {
        alertTriggered = true;
        await dialog.dismiss();
      });

      await loginPage.waitForTimeout(2000);
      expect(alertTriggered).toBe(false);

      // Should show validation error instead
      const isErrorVisible = await loginPage.isErrorMessageVisible();
      expect(isErrorVisible).toBe(true);
    });

    test('should prevent XSS attack via email field - img onerror payload', async () => {
      // Arrange
      const xssPayload = '<img src=x onerror="alert(\'XSS\')">';
      const validPassword = testUsers.password;

      // Act
      await loginPage.fillUsernameOrEmail(xssPayload);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();

      // Assert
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
      // Arrange
      const validEmail = testUsers.email;
      const xssPayload = '<script>alert("XSS in password")</script>';

      // Act
      await loginPage.fillUsernameOrEmail(validEmail);
      await loginPage.fillPassword(xssPayload);
      await loginPage.clickSignInButton();

      // Assert
      let alertTriggered = false;
      loginPage.page.once('dialog', async (dialog) => {
        alertTriggered = true;
        await dialog.dismiss();
      });

      await loginPage.waitForTimeout(2000);
      expect(alertTriggered).toBe(false);
    });

    test('should prevent XSS attack via email field - event handler payload', async () => {
      // Arrange
      const xssPayload = '" onmouseover="alert(\'XSS\')" "';
      const validPassword = testUsers.password;

      // Act
      await loginPage.fillUsernameOrEmail(xssPayload);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();

      // Assert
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
      // Arrange
      const xssPayload = '<svg onload="alert(\'XSS\')">';
      const validPassword = testUsers.password;

      // Act
      await loginPage.fillUsernameOrEmail(xssPayload);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();

      // Assert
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
      // Arrange
      const validEmail = testUsers.email;
      const xssPayload = '<img src=x onerror="alert(\'XSS\')">';

      // Act
      await loginPage.fillUsernameOrEmail(validEmail);
      await loginPage.fillPassword(xssPayload);
      await loginPage.clickSignInButton();

      // Assert
      let alertTriggered = false;
      loginPage.page.once('dialog', async (dialog) => {
        alertTriggered = true;
        await dialog.dismiss();
      });

      await loginPage.waitForTimeout(2000);
      expect(alertTriggered).toBe(false);
    });

    test('should not execute JavaScript code in email field', async ({ page }) => {
      // Arrange
      const validPassword = testUsers.password;
      const consoleLogPayload = '"; console.log("XSS"); "';

      // Monitor console messages
      let consoleMessageCaptured = false;
      page.on('console', (msg) => {
        if (msg.text().includes('XSS')) {
          consoleMessageCaptured = true;
        }
      });

      // Act
      await loginPage.fillUsernameOrEmail(consoleLogPayload);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();

      await loginPage.waitForTimeout(2000);

      // Assert - verify console.log was not executed
      expect(consoleMessageCaptured).toBe(false);
    });

    test('should encode HTML entities in error messages', async () => {
      // Arrange
      const xssPayload = '<script>alert("test")</script>@example.com';
      const validPassword = testUsers.password;

      // Act
      await loginPage.fillUsernameOrEmail(xssPayload);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();

      // Assert - Get the error message and verify it doesn't contain unescaped script tags
      const errorMessage = await loginPage.getErrorMessage();
      expect(errorMessage).toBeTruthy();
      // Should not contain raw script tags
      expect(errorMessage).not.toContain('<script>');
    });

    test('should prevent SQL injection via email field', async () => {
      // Arrange
      const sqlInjectionPayload = "' OR '1'='1";
      const validPassword = testUsers.password;

      // Act
      await loginPage.fillUsernameOrEmail(sqlInjectionPayload);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();

      // Assert
      const isErrorVisible = await loginPage.isErrorMessageVisible();
      expect(isErrorVisible).toBe(true);
      // Should not be logged in
      const isDashboardVisible = await loginPage.isDashboardVisible();
      expect(isDashboardVisible).toBe(false);
    });

    test('should prevent SQL injection via password field', async () => {
      // Arrange
      const validEmail = testUsers.email;
      const sqlInjectionPayload = "' OR '1'='1' --";

      // Act
      await loginPage.fillUsernameOrEmail(validEmail);
      await loginPage.fillPassword(sqlInjectionPayload);
      await loginPage.clickSignInButton();

      // Assert
      const isErrorVisible = await loginPage.isErrorMessageVisible();
      expect(isErrorVisible).toBe(true);
      const isDashboardVisible = await loginPage.isDashboardVisible();
      expect(isDashboardVisible).toBe(false);
    });

    test('should prevent command injection via email field', async () => {
      // Arrange
      const commandInjectionPayload = 'user@example.com; rm -rf /';
      const validPassword = testUsers.password;

      // Act
      await loginPage.fillUsernameOrEmail(commandInjectionPayload);
      await loginPage.fillPassword(validPassword);
      await loginPage.clickSignInButton();

      // Assert
      const isErrorVisible = await loginPage.isErrorMessageVisible();
      expect(isErrorVisible).toBe(true);
    });
  });

  test.describe('Security Tests - Rate Limiting & Brute Force', () => {
    test('should handle multiple failed login attempts gracefully', async () => {
      // Arrange
      const invalidPassword = 'WrongPassword123!@#';

      // Act - Try multiple failed attempts
      for (let i = 0; i < 3; i++) {
        await loginPage.fillUsernameOrEmail(testUsers.email);
        await loginPage.fillPassword(invalidPassword);
        await loginPage.clickSignInButton();
        await loginPage.waitForTimeout(500);
      }

      // Assert - Should show error (not locked out with server error)
      const isErrorVisible = await loginPage.isErrorMessageVisible();
      expect(isErrorVisible).toBe(true);

      // Dashboard should not be visible
      const isDashboardVisible = await loginPage.isDashboardVisible();
      expect(isDashboardVisible).toBe(false);
    });
  });

  test.describe('UI/UX Tests - Form Elements', () => {
     test('should clear fields when reset', async () => {
      // Act
      await loginPage.fillUsernameOrEmail(testUsers.email);
      await loginPage.fillPassword(testUsers.password);
      await loginPage.clearUsernameOrEmail();
      await loginPage.clearPassword();

      // Assert - fields should be empty
      
      const emailValue = await loginPage.getUsernameOrEmailValue();
      const passwordValue = await loginPage.getPasswordValue();

      expect(emailValue).toBe('');
      expect(passwordValue).toBe('');
    });
  });
});

// function pagepause() {
//     throw new Error('Function not implemented.');
// }

