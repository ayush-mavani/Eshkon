/**
 * Playwright E2E tests for preview functionality
 */

import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Preview Page', () => {
  test('should render preview page', async ({ page }) => {
    // Note: This test assumes a page exists at /preview/example
    // In a real scenario, you'd seed test data first
    await page.goto('/preview/example');
    
    // Check that page loads without errors
    await expect(page).toHaveTitle(/Page Studio|Test Page/);
  });

  test('should handle CTA interaction', async ({ page }) => {
    await page.goto('/preview/example');
    
    // Look for CTA buttons/links
    const ctaButton = page.getByRole('link', { name: /click|cta|learn more/i }).first();
    
    if (await ctaButton.isVisible()) {
      await expect(ctaButton).toBeVisible();
      // Test keyboard navigation
      await ctaButton.focus();
      await expect(ctaButton).toBeFocused();
    }
  });

  test('@a11y should pass accessibility checks', async ({ page }) => {
    await page.goto('/preview/example');
    
    // Run axe accessibility checks
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    
    // Save a11y report
    const fs = require('fs');
    fs.writeFileSync('a11y-report.json', JSON.stringify(accessibilityScanResults, null, 2));
    
    // Fail on critical violations
    if (accessibilityScanResults.violations.length > 0) {
      console.error('Accessibility violations:', accessibilityScanResults.violations);
      throw new Error(`Found ${accessibilityScanResults.violations.length} accessibility violations`);
    }
  });
});

