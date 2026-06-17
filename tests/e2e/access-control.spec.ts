import { test, expect } from '@playwright/test'

test.describe('Controle de acesso', () => {
  test('admin vê filtro de vendedor em Leads', async ({ page }) => {
    await page.goto('/leads')
    // Admin deve ver o select de vendedor nos filtros
    const sellerFilter = page.getByRole('combobox', { name: /vendedor/i })
      .or(page.locator('select[name="seller"]'))
    await expect(sellerFilter.or(page.getByText(/todos/i))).toBeVisible()
  })

  test('admin acessa /sales sem ser redirecionado', async ({ page }) => {
    await page.goto('/sales')
    await expect(page).toHaveURL('/sales')
    await expect(page.getByRole('heading', { name: /vendas/i })).toBeVisible()
  })

  test('admin acessa /negotiations sem ser redirecionado', async ({ page }) => {
    await page.goto('/negotiations')
    await expect(page).toHaveURL('/negotiations')
    await expect(page.getByRole('heading', { name: /negociações/i })).toBeVisible()
  })

  test('admin acessa /reports sem ser redirecionado', async ({ page }) => {
    await page.goto('/reports')
    await expect(page).toHaveURL('/reports')
    await expect(page.getByRole('heading', { name: /relatórios/i })).toBeVisible()
  })

  test('admin acessa /settings sem ser redirecionado', async ({ page }) => {
    await page.goto('/settings')
    await expect(page).not.toHaveURL('/unauthorized')
  })

  test('navegação lateral exibe todos os itens para admin', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page.getByRole('link', { name: /leads/i })).toBeVisible()
    await expect(page.getByRole('link', { name: /negociações/i })).toBeVisible()
    await expect(page.getByRole('link', { name: /vendas/i })).toBeVisible()
    await expect(page.getByRole('link', { name: /relatórios/i })).toBeVisible()
  })
})
