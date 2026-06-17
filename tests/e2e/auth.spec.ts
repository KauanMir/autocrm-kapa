import { test, expect } from '@playwright/test'

test.describe('Autenticação', () => {
  test.use({ storageState: { cookies: [], origins: [] } }) // sem autenticação prévia

  test('login com credenciais válidas redireciona para dashboard', async ({ page }) => {
    await page.goto('/login')

    await expect(page.getByRole('heading', { name: /entrar/i })).toBeVisible()

    await page.getByLabel(/e-mail/i).fill(process.env.TEST_ADMIN_EMAIL ?? 'admin@demo.com')
    await page.getByLabel(/senha/i).fill(process.env.TEST_ADMIN_PASSWORD ?? 'demo123456')
    await page.getByRole('button', { name: /entrar/i }).click()

    await page.waitForURL('/dashboard', { timeout: 15_000 })
    await expect(page).toHaveURL('/dashboard')
    await expect(page.getByText('Dashboard')).toBeVisible()
  })

  test('credenciais inválidas exibem mensagem de erro', async ({ page }) => {
    await page.goto('/login')

    await page.getByLabel(/e-mail/i).fill('invalido@email.com')
    await page.getByLabel(/senha/i).fill('senhaerrada')
    await page.getByRole('button', { name: /entrar/i }).click()

    await expect(page.getByText(/inválido|incorreto|erro/i)).toBeVisible({ timeout: 8_000 })
    await expect(page).toHaveURL('/login')
  })

  test('logout redireciona para login', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel(/e-mail/i).fill(process.env.TEST_ADMIN_EMAIL ?? 'admin@demo.com')
    await page.getByLabel(/senha/i).fill(process.env.TEST_ADMIN_PASSWORD ?? 'demo123456')
    await page.getByRole('button', { name: /entrar/i }).click()
    await page.waitForURL('/dashboard', { timeout: 15_000 })

    // Trigger logout via user menu
    await page.getByRole('button', { name: /menu do usuário|user menu/i }).click()
    await page.getByRole('menuitem', { name: /sair|logout/i }).click()

    await page.waitForURL('/login', { timeout: 8_000 })
    await expect(page).toHaveURL('/login')
  })
})
