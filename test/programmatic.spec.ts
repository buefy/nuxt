import { $fetch, fetch, setup } from '@nuxt/test-utils/e2e'
import { describe, expect, it } from 'vitest'

import { browserOptions, fixture, hasOptionsPerApp, open } from './utils'

describe('programmatic components', async () => {
    await setup({ rootDir: fixture('basic'), browser: true, browserOptions })

    it.each([
        ['dialog', '.dialog:has-text("Dialog content")'],
        ['loading', '.loading-overlay'],
        ['modal', '.modal:has-text("Modal content")'],
        ['notification', '.notification:has-text("Notification content")'],
        ['snackbar', '.snackbar:has-text("Snackbar content")'],
        ['toast', '.toast:has-text("Toast content")'],
    ])('opens a %s', async (name, selector) => {
        const { page, problems } = await open('/programmatic')
        await page.click(`.open-${name}`)
        await page.waitForSelector(selector)
        await page.close()
        expect(problems).toEqual([])
    })

    it('fails the request that opens one on the server, and no others', async () => {
        expect((await fetch('/server/open')).status).toBe(500)
        expect((await fetch('/programmatic')).status).toBe(200)
    })

    it('gives each request the options of the app', async () => {
        expect(await $fetch<string>('/server/set-options')).toContain('fa fa-home')
        expect(await $fetch<string>('/')).toContain('fas fa-home')
    })

    it.runIf(hasOptionsPerApp)('keeps options that a request sets to itself', async () => {
        const requests = Array.from({ length: 20 }, async (_, index) => {
            const pack = ['mdi', 'fab', ''][index % 3]
            const query = { pack, wait: (index * 7) % 50 }
            const html = await $fetch<string>('/server/own-options', { query })
            expect(html).toMatch(new RegExp(`<i class="${pack || 'fas'} `))
        })
        await Promise.all(requests)
    })
})
