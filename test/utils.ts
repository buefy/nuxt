import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

import { createPage, url } from '@nuxt/test-utils/e2e'
import type { TestOptions } from '@nuxt/test-utils/e2e'

type PageOptions = Parameters<typeof createPage>[1]

export const fixture = (name: string) =>
    fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url))

/** `BROWSER=firefox npm test` runs the tests in another browser. */
export const browserType = (process.env.BROWSER || 'chromium') as 'chromium' | 'firefox' | 'webkit'

export const browserOptions: TestOptions['browserOptions'] = {
    type: browserType,
    // Set it to use a Chromium that is already installed
    launch: {
        executablePath: (browserType === 'chromium' && process.env.CHROMIUM_PATH) || undefined,
    },
}

const { version } = createRequire(import.meta.url)('buefy/package.json') as { version: string }

/**
 * For tests of bugs that Buefy 3.4 fixes: they have to fail before it, and pass from then on.
 * - Ids of the color picker: https://github.com/buefy/buefy/pull/4526
 * - Dialog that stays after its page: https://github.com/buefy/buefy/issues/4533
 */
export const fixedInBuefy34 = { fails: version.startsWith('3.3.') }

/** Buefy 3.6 can set options for one app. */
export const hasOptionsPerApp = !/^3\.[3-5]\./.test(version)

/** Since Buefy 3.6 too: https://buefy.org/next/documentation/icon-sources */
export const hasIconAdapters = hasOptionsPerApp

/** Opens a page and collects what goes wrong in it. */
export async function open(path: string, options?: PageOptions, timeout = 10_000) {
    const problems: string[] = []
    const page = await createPage(undefined, options)
    page.setDefaultTimeout(timeout)
    page.on('console', (message) => {
        const source = message.location().url
        // Playwright's own script in Firefox
        if (source.startsWith('chrome://juggler/')) return
        if (['error', 'warning'].includes(message.type())) {
            problems.push(`${message.text()} (${source})`)
        }
    })
    page.on('pageerror', (error) => problems.push(error.message))
    await page.goto(/^http/.test(path) ? path : url(path), { waitUntil: 'networkidle' })
    // A quiet network doesn't mean that the app has started, mostly in a slow browser
    await page.waitForFunction(() => {
        const { useNuxtApp } = window as { useNuxtApp?: () => { isHydrating?: boolean } }
        return useNuxtApp?.().isHydrating === false
    })
    return { page, problems }
}
