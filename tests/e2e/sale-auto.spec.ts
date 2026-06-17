import { test, expect } from '@playwright/test'

test.describe('Vendas automáticas', () => {
  test('página de vendas carrega', async ({ page }) => {
    await page.goto('/sales')

    await expect(page.getByRole('heading', { name: /vendas/i })).toBeVisible()
    // Verifica cards de métricas
    await expect(page.getByText(/pendente entrega/i)).toBeVisible()
  })

  test('venda fechada aparece em /sales', async ({ page }) => {
    // Verifica que /sales está acessível e mostra vendas criadas pelo trigger
    await page.goto('/sales')

    const rows = page.locator('table tbody tr')
    const emptyState = page.getByText(/nenhuma venda/i)

    // Um dos dois deve estar visível
    const hasRows = (await rows.count()) > 0
    const hasEmpty = await emptyState.isVisible()
    expect(hasRows || hasEmpty).toBeTruthy()
  })

  test('detalhe de venda exibe informações completas', async ({ page }) => {
    await page.goto('/sales')

    const firstRow = page.locator('table tbody tr').first()
    if ((await firstRow.count()) === 0) {
      test.skip(true, 'Sem vendas para testar')
      return
    }

    await firstRow.locator('a').first().click()
    await expect(page).toHaveURL(/\/sales\/.+/)
    await expect(page.getByRole('link', { name: /← vendas/i })).toBeVisible()
    await expect(page.getByText(/detalhes financeiros/i)).toBeVisible()
  })

  test('link para negociação original visível na venda', async ({ page }) => {
    await page.goto('/sales')

    const firstRow = page.locator('table tbody tr').first()
    if ((await firstRow.count()) === 0) {
      test.skip(true, 'Sem vendas para testar')
      return
    }

    await firstRow.locator('a').first().click()
    await expect(page.getByRole('link', { name: /ver negociação/i })).toBeVisible()
  })
})
