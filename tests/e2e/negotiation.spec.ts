import { test, expect } from '@playwright/test'

test.describe('Negociações', () => {
  test('página de negociações carrega', async ({ page }) => {
    await page.goto('/negotiations')

    await expect(page.getByRole('heading', { name: /negociações/i })).toBeVisible()
    // Verifica cards de métricas
    await expect(page.getByText(/abertas/i)).toBeVisible()
  })

  test('abrir detalhe de negociação existente', async ({ page }) => {
    await page.goto('/negotiations')

    const firstLink = page.locator('table tbody tr a').first()
    if ((await firstLink.count()) === 0) {
      // Sem negociações — verifica estado vazio
      await expect(page.getByText(/nenhuma negociação/i)).toBeVisible()
      return
    }

    await firstLink.click()
    await expect(page).toHaveURL(/\/negotiations\/.+/)
    await expect(page.getByRole('link', { name: /← negociações/i })).toBeVisible()
  })

  test('filtros de negociação funcionam', async ({ page }) => {
    await page.goto('/negotiations')

    // Filtra por status
    await page.getByRole('combobox').first().click()
    await page.getByRole('option', { name: /aberta/i }).click()

    await expect(page).toHaveURL(/status=aberta/)
  })
})
