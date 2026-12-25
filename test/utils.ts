import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

import { createPage, url } from '@nuxt/test-utils/e2e'
import type { TestOptions } from '@nuxt/test-utils/e2e'

type PageOptions = Parameters<typeof createPage>[1]

export const fixture = (name: string) =>
    fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url))

export const browserOptions: TestOptions['browserOptions'] = {
    type: 'chromium',
    // Set it to use a browser that is already installed
    launch: { executablePath: process.env.CHROMIUM_PATH || undefined },
}

const { version } = createRequire(import.meta.url)('buefy/package.json') as { version: string }

/**
 * For tests of bugs that Buefy 3.4 fixes: they have to fail before it, and pass from then on.
 * - Ids of the color picker: https://github.com/buefy/buefy/pull/4526
 * - Dialog that stays after its page: https://github.com/buefy/buefy/issues/4533
 */
export const fixedInBuefy34 = { fails: version.startsWith('3.3.') }

/** Opens a page and collects what goes wrong in it. */
export async function open(path: string, options?: PageOptions) {
    const problems: string[] = []
    const page = await createPage(undefined, options)
    page.setDefaultTimeout(10_000)
    page.on('console', (message) => {
        if (['error', 'warning'].includes(message.type())) {
            problems.push(`${message.text()} (${message.location().url})`)
        }
    })
    page.on('pageerror', (error) => problems.push(error.message))
    await page.goto(/^http/.test(path) ? path : url(path), { waitUntil: 'networkidle' })
    return { page, problems }
}
