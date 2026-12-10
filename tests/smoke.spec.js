const { test, expect } = require('@playwright/test');

test.describe('Comando Técnico — smoke tests', () => {
  test('abre o menu e permite entrar no fluxo de nova carreira', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto('/');
    await expect(page).toHaveTitle(/Comando Técnico/i);
    await expect(page.locator('[data-act="go:career"]')).toBeVisible();
    await page.locator('[data-act="go:career"]').click();
    await expect(page.locator('body')).toContainText(/Carreiras/i);
    await expect(page.locator('body')).toContainText(/Nova Carreira/i);
    expect(pageErrors, 'erros JavaScript não tratados').toEqual([]);
  });

  test('mantém o menu utilizável em tela de celular', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.locator('[data-act="go:career"]')).toBeVisible();
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1);
  });

  test('não deixa a tela inicial vazia', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('body')).not.toBeEmpty();
    await expect(page.locator('body')).toContainText(/Comando Técnico|Carreiras/i);
  });
});
