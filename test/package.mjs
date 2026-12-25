// Installs the packed module in a new app, like a user does, and checks that it works.
// Usage: node test/package.mjs <npm|pnpm>
import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { globSync, mkdtempSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium } from 'playwright-core'

const manager = process.argv[2] ?? 'npm'
const root = fileURLToPath(new URL('..', import.meta.url))
const app = mkdtempSync(join(tmpdir(), 'buefy-nuxt-'))
const port = 4517

const run = (command, args, cwd = app) =>
    execFileSync(command, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })

const files = {
    'nuxt.config.ts': `export default defineNuxtConfig({
    modules: ['@buefy/nuxt'],
    compatibilityDate: '2025-01-01',
    buefy: { options: { defaultIconPack: 'fas' } },
})`,
    'app.config.ts': `export default defineAppConfig({
    buefy: { defaultDateFormatter: (date: Date) => date.toLocaleDateString('en-GB') },
})`,
    'app.vue': `<script setup lang="ts">
const toast = useToast()
</script>

<template>
    <b-button type="is-primary" icon-left="check" @click="toast.open('Saved')">Save</b-button>
    <!-- @vue-expect-error \`loading\` is a boolean: proves that the tags have types -->
    <b-button loading="yes">Wrong</b-button>
</template>`,
    'tsconfig.json': '{ "extends": "./.nuxt/tsconfig.json" }',
    // pnpm stops at install scripts that aren't allowed, and skips releases of the last day
    'pnpm-workspace.yaml': 'allowBuilds:\n  esbuild: true\nminimumReleaseAge: 0\n',
}

let server
let browser
try {
    run('npm', ['pack', '--pack-destination', app], root)
    const tarball = readdirSync(app).find((name) => name.endsWith('.tgz'))
    files['package.json'] = JSON.stringify({
        private: true,
        type: 'module',
        dependencies: {
            '@buefy/nuxt': `file:./${tarball}`,
            buefy: 'latest',
            nuxt: 'latest',
            vue: 'latest',
        },
        devDependencies: { typescript: '^5.9.0', 'vue-tsc': '^3.0.0' },
    })
    for (const [name, content] of Object.entries(files)) writeFileSync(join(app, name), content)

    if (manager === 'pnpm') run('npx', ['--yes', 'pnpm@latest', 'install'])
    else run('npm', ['install', '--no-audit', '--no-fund'])

    for (const name of ['buefy', 'vue']) {
        const copies = new Set(
            globSync(`node_modules/{,.pnpm/*/node_modules/,**/node_modules/}${name}/package.json`, {
                cwd: app,
            }).map((path) => realpathSync(join(app, path))),
        )
        assert.equal(copies.size, 1, `${name} is installed ${copies.size} times`)
    }

    const nuxt = join(app, 'node_modules/.bin/nuxt')
    run(nuxt, ['typecheck'])
    run(nuxt, ['build'])

    server = spawn('node', ['.output/server/index.mjs'], {
        cwd: app,
        env: { ...process.env, HOST: '127.0.0.1', PORT: String(port) },
        stdio: ['ignore', 'pipe', 'inherit'],
    })
    await new Promise((resolve, reject) => {
        server.stdout.once('data', resolve)
        server.once('exit', () => reject(new Error('The server stopped')))
    })

    browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
    const page = await browser.newPage()
    const problems = []
    page.on('pageerror', (error) => problems.push(error.message))
    page.on('console', (message) => {
        if (['error', 'warning'].includes(message.type())) problems.push(message.text())
    })
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' })
    await page.click('.button.is-primary')
    await page.waitForSelector('.toast:has-text("Saved")', { timeout: 10_000 })
    assert.deepEqual(problems, [])
    console.log(`The packed module works in a new app with ${manager}`)
} finally {
    await browser?.close()
    server?.kill()
    rmSync(app, { recursive: true, force: true })
}
