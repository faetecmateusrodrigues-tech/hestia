import { expect, test } from '@playwright/test';

import { hasCredentials, missingCredentials, signIn } from './helpers';

test.describe('small screens', () => {
  test('login shows the brand band and the form without horizontal scroll', async ({ page }) => {
    await page.goto('/login');

    await expect(page.getByRole('heading', { name: 'Bem-vindo de volta' })).toBeVisible();
    await expect(
      page.getByText('Encomendas, reservas, visitantes e avisos num só lugar.'),
    ).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('tables turn into cards and nothing is cut off', async ({ page }) => {
    test.skip(!hasCredentials, missingCredentials);
    await signIn(page, 'resident');
    await page.goto('/reservas');

    await expect(page.getByRole('heading', { name: 'Reservas' })).toBeVisible();
    await expect(page.locator('thead')).toBeHidden();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
