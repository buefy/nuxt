import { $fetch, setup } from '@nuxt/test-utils/e2e'
import { describe, expect, it } from 'vitest'

import { browserOptions, fixture, hasIconAdapters, open } from './utils'

/** Without the styles, which Nuxt 3 puts in the HTML too. */
const getContent = async () => (await $fetch<string>('/')).match(/<main>.*<\/main>/s)![0]

describe.skipIf(!hasIconAdapters)('icon adapters in app.config.ts', async () => {
    await setup({ rootDir: fixture('icons'), browser: true, browserOptions })

    it('renders the icons on the server', async () => {
        const html = await getContent()
        expect(html).toContain('class="home-icon"')
        expect(html).toContain('class="app-logo"')
        // From `buefyIcons`
        expect(html).toMatch(/<a[^>]*pagination-previous.*?<svg/s)
        // Nothing is left for the icon font
        expect(html).not.toContain('mdi-')
    })

    it("asks the app's adapters first, and then those of its layer", async () => {
        const html = await getContent()
        expect(html).toContain('M2 2L8 8')
        expect(html).not.toContain('M1 1L9 9')
    })

    it('hydrates, and uses them in components that are opened from code', async () => {
        const { page, problems } = await open('/')
        for (const icon of ['.home .home-icon', '.logo .app-logo', '.search svg']) {
            expect(await page.locator(icon).count(), icon).toBe(1)
        }
        await page.click('.home')
        await page.waitForSelector('.notification .media-left svg')
        await page.close()
        expect(problems).toEqual([])
    })
})
