import { test, expect, Page } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { CommonHelpers } from '../helpers/CommonHelpers';

test.describe('Functional Tests - Home Page', () => {
  let homePage: HomePage;

  test.beforeEach(async ({ page }: { page: Page }) => {
    homePage = new HomePage(page);
    await homePage.navigateToHome();
  });

  test('should load home page successfully', async ({ page }: { page: Page }) => {
    const isLoaded = await homePage.isPageLoaded();
    expect(isLoaded).toBeTruthy();
  });

  test('should verify page title', async ({ page }: { page: Page }) => {
    const title = await page.title();
    expect(title).toBeTruthy();
  });

  test('should verify page URL', async ({ page }: { page: Page }) => {
    expect(page.url()).toContain('workspace-dev.syndewos.com');
  });
});

test.describe('Functional Tests - Navigation', () => {
  test('should navigate between pages', async ({ page }: { page: Page }) => {
    await page.goto('/');
    expect(page.url()).toContain('workspace-dev.syndewos.com');
  });
});
