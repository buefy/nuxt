import { fileURLToPath } from 'node:url'

import { $fetch, createPage, setup, url } from '@nuxt/test-utils/e2e'
import { describe, expect, it } from 'vitest'

describe('@buefy/nuxt', async () => {
    await setup({
        rootDir: fileURLToPath(new URL('./fixtures/basic', import.meta.url)),
        browser: true,
        browserOptions: {
            type: 'chromium',
            // Set it to use a browser that is already installed
            launch: { executablePath: process.env.CHROMIUM_PATH || undefined },
        },
    })

    /** Opens a page and collects what goes wrong in it. */
    async function open(path: string) {
        const problems: string[] = []
        const page = await createPage()
        page.on('console', (message) => {
            if (['error', 'warning'].includes(message.type())) problems.push(message.text())
        })
        page.on('pageerror', (error) => problems.push(error.message))
        await page.goto(url(path), {
            waitUntil: 'networkidle',
        })
        return { page, problems }
    }

    it('renders components on the server', async () => {
        const html = await $fetch<string>('/')
        expect(html).toMatch(/<button class="[^"]*\bbutton is-primary\b/)
        expect(html).not.toMatch(/<b-(button|input|field)/)
    })

    it('uses the options of nuxt.config.ts and app.config.ts', async () => {
        const html = await $fetch<string>('/')
        expect(html).toContain('fas fa-home')
        expect(html).toContain('year 2026')
    })

    it('prefers composables of the app', async () => {
        expect(await $fetch<string>('/')).toContain('snackbar of the app')
    })

    it('hydrates, and opens toasts and dialogs', async () => {
        const { page, problems } = await open('/')
        await page.click('.toast-button')
        await page.waitForSelector('.toast:has-text("Saved")')
        await page.click('.global-button')
        await page.waitForSelector('.toast:has-text("Global")')
        await page.click('.dialog-button')
        await page.waitForSelector('.dialog:has-text("Sure?")')
        expect(problems).toEqual([])
        await page.close()
    })

    it('loads the CSS', async () => {
        const { page } = await open('/')
        const display = await page
            .locator('.toast-button')
            .evaluate((element) => getComputedStyle(element).display)
        expect(display).toBe('inline-flex')
        await page.close()
    })

    it('applies the saved theme before the app starts', async () => {
        const page = await createPage()
        await page.addInitScript(() => localStorage.setItem('theme', 'dark'))
        // Without the scripts of the app, only the script in the head can do it
        await page.route('**/_nuxt/**', (route) => route.abort())
        await page.goto(url('/'))
        expect(await page.getAttribute('html', 'data-theme')).toBe('dark')
        await page.close()
    })

    // Buefy makes the ids of tabs from Vue's internal `uid`, which keeps counting on
    // the server. Change it to `it` when that is fixed in Buefy
    it.fails('hydrates tabs after many requests', async () => {
        for (let i = 0; i < 5; i++) await $fetch('/ids')
        const { page, problems } = await open('/ids')
        expect(problems).toEqual([])
        await page.close()
    })
})
