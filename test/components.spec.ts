import { $fetch, setup } from '@nuxt/test-utils/e2e'
import { describe, expect, it } from 'vitest'

import { groups } from './fixtures/basic/groups'
import { browserOptions, fixedInBuefy34, fixture, open } from './utils'

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }

/** What overlays can leave behind when the visitor goes to another page. */
const outsideApp = () => ({
    elements: Array.from(document.body.children, (element) => element.id || element.className),
    classes: document.documentElement.className + document.body.className,
    scroll: document.body.style.cssText,
})

describe('components', async () => {
    await setup({ rootDir: fixture('basic'), browser: true, browserOptions })

    it('notices hydration problems', async () => {
        const { page, problems } = await open('/mismatch')
        expect(problems.join()).toContain('Hydration text content mismatch')
        expect(problems.join()).toContain('Hydration attribute mismatch')
        await page.close()
    })

    it('renders a component that is chosen at runtime', async () => {
        const html = await $fetch<string>('/components/layout')
        expect(html).toMatch(/<span class="tag[^>]*>.*Chosen at runtime/)
    })

    describe.each(groups)('%s', (group) => {
        const path = `/components/${group}`
        const known = group === 'colorpicker' ? fixedInBuefy34 : {}

        it('hydrates', known, async () => {
            // The server has handled other requests before, so ids must not come from a counter
            expect(await $fetch<string>(path)).not.toMatch(/<b-[a-z]/)
            const { page, problems } = await open(path)
            expect(await page.locator('main').isVisible()).toBe(true)
            await page.close()
            expect(problems).toEqual([])
        })

        it('hydrates on a phone', known, async () => {
            await $fetch(path)
            const { page, problems } = await open(path, phone)
            await page.close()
            expect(problems).toEqual([])
        })

        it('opens from another page, and leaves nothing behind', async () => {
            const { page, problems } = await open('/components')
            const before = await page.evaluate(outsideApp)
            await page.click(`a[href="${path}"]`)
            await page.waitForSelector('main')
            await page.goBack()
            await page.waitForSelector('nav a')
            await expect.poll(() => page.evaluate(outsideApp)).toEqual(before)
            await page.close()
            expect(problems).toEqual([])
        })
    })

    describe.each([
        ['dialog', '.dialog', fixedInBuefy34],
        ['loading', '.loading-overlay', {}],
        ['modal', '.modal:has-text("Modal content")', {}],
        ['sidebar', '.sidebar-content', {}],
    ])('open %s', (name, selector, known) => {
        /** Goes to the page with a link, and opens it there. */
        async function openOverlay() {
            const { page, problems } = await open('/components')
            const before = await page.evaluate(outsideApp)
            await page.click('a[href="/components/overlays"]')
            await page.click(`.open-${name}`)
            await page.waitForSelector(selector)
            return { page, problems, before }
        }

        it('shows', async () => {
            const { page, problems } = await openOverlay()
            await page.close()
            expect(problems).toEqual([])
        })

        it('goes away with its page', known, async () => {
            const { page, before } = await openOverlay()
            await page.goBack()
            await page.waitForSelector('nav a')
            await expect.poll(() => page.evaluate(outsideApp)).toEqual(before)
            await page.close()
        })
    })
})
