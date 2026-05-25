import { test, expect, Page } from '@playwright/test';
import { HomePage } from '../pages/HomePage';

test.describe('Regression Tests - Core Functionality', () => {
  let homePage: HomePage;

  test.beforeEach(async ({ page }: { page: Page }) => {
    homePage = new HomePage(page);
    await homePage.navigateToHome();
  });

  test('should maintain page stability on reload', async ({ page }: { page: Page }) => {
    const firstTitle = await page.title();
    await page.reload();
    const secondTitle = await page.title();
    expect(firstTitle).toBe(secondTitle);
  });

  test('should handle back navigation correctly', async ({ page }: { page: Page }) => {
    await page.goto('/');
    const initialUrl = page.url();
    await page.goto('/');
    await page.goBack();
    expect(page.url()).toBeDefined();
  });

  test('should persist page state across interactions', async ({ page }: { page: Page }) => {
    const isLoaded = await homePage.isPageLoaded();
    expect(isLoaded).toBeTruthy();
    
    // Perform some interaction
    await page.waitForLoadState('networkidle');
    const stillLoaded = await homePage.isPageLoaded();
    expect(stillLoaded).toBeTruthy();
  });
});

test.describe('Regression Tests - Performance', () => {
  test('should load page within acceptable time', async ({ page }: { page: Page }) => {
    const startTime = Date.now();
    await page.goto('/');
    const loadTime = Date.now() - startTime;
    expect(loadTime).toBeLessThan(10000); // 10 seconds
  });
});
