const { test, expect } = require('@playwright/test');

test.describe('Comando Técnico — smoke tests', () => {
  test('abre a página inicial e apresenta Nova Carreira', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto('/');
    await expect(page).toHaveTitle(/Comando Técnico/i);
    await expect(page.locator('body')).toContainText(/Nova Carreira/i);
    expect(pageErrors, 'erros JavaScript não tratados').toEqual([]);
  });

  test('mantém o layout utilizável em tela de celular', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.locator('body')).toContainText(/Nova Carreira/i);
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1);
  });

  test('não deixa a tela inicial vazia', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('body')).not.toBeEmpty();
    await expect(page.locator('body')).toContainText(/Comando Técnico|Nova Carreira/i);
  });
});
