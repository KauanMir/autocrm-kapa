import { test as setup, expect } from '@playwright/test'
import path from 'path'

const authFile = path.join(__dirname, '.auth/admin.json')

setup('authenticate as admin', async ({ page }) => {
  await page.goto('/login')

  await page.getByLabel(/e-mail/i).fill(process.env.TEST_ADMIN_EMAIL ?? 'admin@demo.com')
  await page.getByLabel(/senha/i).fill(process.env.TEST_ADMIN_PASSWORD ?? 'demo123456')
  await page.getByRole('button', { name: /entrar/i }).click()

  await page.waitForURL('/dashboard', { timeout: 15_000 })
  await expect(page).toHaveURL('/dashboard')

  await page.context().storageState({ path: authFile })
})
