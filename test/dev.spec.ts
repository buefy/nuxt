import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

import { setup } from '@nuxt/test-utils/e2e'
import { afterAll, describe, expect, it } from 'vitest'

import { browserOptions, fixture, open } from './utils'

const { version } = createRequire(import.meta.url)('nuxt/package.json') as { version: string }
/** Before 4.3, Nuxt 4 resets a page when it changes, also in an app without Buefy. */
const keepsState = !/^4\.[0-2]\./.test(version)

describe('development server', async () => {
    // A copy, because the test changes a page
    const rootDir = fixture('.dev')
    rmSync(rootDir, { recursive: true, force: true })
    mkdirSync(rootDir)
    for (const name of ['app.vue', 'nuxt.config.ts', 'package.json', 'tsconfig.json']) {
        cpSync(join(fixture('basic'), name), join(rootDir, name))
    }
    const page = join(rootDir, 'pages/index.vue')
    mkdirSync(join(rootDir, 'pages'))
    writeFileSync(
        page,
        `<script setup lang="ts">
const text = ref('')
</script>

<template>
    <main>
        <b-input v-model="text" />
        <b-button>Before</b-button>
    </main>
</template>
`,
    )
    afterAll(() => rmSync(rootDir, { recursive: true, force: true }))
    await setup({ rootDir, dev: true, browser: true, browserOptions })

    it('updates a page without a reload, also with a component that is new', async () => {
        // The first load in development compiles everything
        const { page: tab, problems } = await open('/', undefined, 60_000)
        await tab.waitForSelector('.button:has-text("Before")')
        // A reload would lose this
        await tab.fill('.input', 'Ada')
        await tab.evaluate(() => Object.assign(window, { sameDocument: true }))

        const source = readFileSync(page, 'utf8')
        writeFileSync(
            page,
            source.replace('Before</b-button>', 'After</b-button><b-tag>New</b-tag>'),
        )
        await tab.waitForSelector('.button:has-text("After")')
        await tab.waitForSelector('.tag:has-text("New")')
        expect(await tab.evaluate(() => 'sameDocument' in window)).toBe(true)
        if (keepsState) expect(await tab.inputValue('.input')).toBe('Ada')
        await tab.close()
        expect(problems).toEqual([])
    }, 120_000)
})
