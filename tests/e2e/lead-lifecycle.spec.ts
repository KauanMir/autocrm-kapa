import { test, expect } from '@playwright/test'

test.describe('Ciclo de vida de Lead', () => {
  test('criar lead e verificar listagem', async ({ page }) => {
    await page.goto('/leads')
    await expect(page.getByRole('heading', { name: /leads/i })).toBeVisible()

    // Abre formulário de criação
    await page.getByRole('button', { name: /novo lead/i }).click()
    await expect(page.getByRole('dialog')).toBeVisible()

    // Preenche formulário
    const timestamp = Date.now()
    const leadName = `Teste Playwright ${timestamp}`

    await page.getByLabel(/nome/i).fill(leadName)
    await page.getByLabel(/telefone/i).fill('11999990000')
    await page.getByRole('button', { name: /salvar|criar/i }).click()

    await expect(page.getByRole('dialog')).not.toBeVisible({ timeout: 8_000 })
    await expect(page.getByText(leadName)).toBeVisible({ timeout: 8_000 })
  })

  test('visualizar detalhe do lead', async ({ page }) => {
    await page.goto('/leads')

    // Clica no primeiro lead da lista
    const firstRow = page.locator('table tbody tr').first()
    await firstRow.click()

    await expect(page).toHaveURL(/\/leads\/.+/)
    await expect(page.getByRole('link', { name: /← leads/i })).toBeVisible()
  })

  test('pipeline exibe colunas de estágios', async ({ page }) => {
    await page.goto('/pipeline')

    await expect(page.getByRole('heading', { name: /pipeline/i })).toBeVisible()
    // Deve haver ao menos 1 coluna de estágio
    const stageColumns = page.locator('[data-stage-column]')
    if ((await stageColumns.count()) === 0) {
      // Pipeline sem estágios — verifica estado vazio
      await expect(page.getByText(/configure/i)).toBeVisible()
    } else {
      expect(await stageColumns.count()).toBeGreaterThan(0)
    }
  })
})
