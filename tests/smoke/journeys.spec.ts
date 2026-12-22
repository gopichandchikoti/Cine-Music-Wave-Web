import type { Server } from 'node:http'
import path from 'node:path'
import { expect, test } from '@playwright/test'
import express from 'express'
import { staticAssets } from '../../server/middlewares/static-assets.js'
import { STRONG_PASSWORD, startAccountServer } from '../security/harness.js'

const APP_PORT = '4173'
const APP_ORIGIN = `http://127.0.0.1:${APP_PORT}`
const STATIC_PORT = 4174

test('a new person can sign up, open both areas, sign out and sign in again', async ({ page }) => {
  const server = await startAccountServer({ PORT: APP_PORT, AUTH_PUBLIC_ORIGIN: APP_ORIGIN })
  const pageErrors: string[] = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
  try {
    await page.goto(APP_ORIGIN)
    await page.getByRole('button', { name: 'Create an account' }).click()
    await page.getByLabel('First name').fill('Wave')
    await page.getByLabel('Last name').fill('Test')
    await page.getByLabel('Username').fill('wave_smoke')
    await page.getByLabel('Email').fill('wave_smoke@example.test')
    await page.getByLabel('Password', { exact: true }).fill(STRONG_PASSWORD)
    await page.getByLabel('Confirm password').fill(STRONG_PASSWORD)
    await page.getByRole('button', { name: 'Create account', exact: true }).click()

    await expect(page.locator('.watch-shell')).toBeVisible()
    await page.goto(`${APP_ORIGIN}/music`)
    await expect(page.locator('.profile-trigger')).toBeVisible()
    await page.reload()
    await expect(page).toHaveURL(`${APP_ORIGIN}/music`)

    await page.locator('.profile-trigger').click()
    await page.getByRole('menuitem', { name: 'Sign out' }).click()
    await page.getByLabel('Email or username').fill('wave_smoke')
    await page.getByLabel('Password', { exact: true }).fill('not the right password')
    await page.getByRole('button', { name: 'Sign in', exact: true }).click()
    await expect(page.getByRole('alert')).toContainText('is not correct')
    await page.getByLabel('Password', { exact: true }).fill(STRONG_PASSWORD)
    await page.getByRole('button', { name: 'Sign in', exact: true }).click()
    await expect(page.locator('.profile-trigger')).toBeVisible()
    expect(pageErrors).toEqual([])
  } finally {
    await server.stop()
  }
})

test.describe('the client hosted without its server, as on the public demo', () => {
  let host: Server
  let apiStatus = 404

  test.beforeAll(async () => {
    const app = express()
    app.use('/api', (_request, response) => void response.status(apiStatus).send('unavailable'))
    app.use(staticAssets(path.resolve('dist')))
    host = await new Promise<Server>((resolve) => {
      const listening = app.listen(STATIC_PORT, '127.0.0.1', () => resolve(listening))
    })
  })
  test.afterAll(() => new Promise<void>((resolve) => void host.close(() => resolve())))

  test('explains itself and links to the setup guide', async ({ page }) => {
    apiStatus = 404
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(`http://127.0.0.1:${STATIC_PORT}/`)
    await expect(page.getByRole('heading', { name: 'This page is only the interface' })).toBeVisible()
    await expect(page.getByRole('link', { name: /GitHub/ })).toHaveAttribute('href', /Cine-Music-Wave-Web/)
    await expect(page.getByRole('button', { name: 'Retry' })).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })

  test('still offers a retry when a real server is briefly down', async ({ page }) => {
    apiStatus = 502
    await page.goto(`http://127.0.0.1:${STATIC_PORT}/`)
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible()
  })
})
