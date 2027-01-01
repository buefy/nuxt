import { execFile } from 'node:child_process'
import { readdir, readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { extname, join } from 'node:path'
import { promisify } from 'node:util'

import { setup } from '@nuxt/test-utils/e2e'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { browserOptions, fixture, hasOptionsPerApp, open } from './utils'

const types: Record<string, string> = {
    '.css': 'text/css',
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.json': 'application/json',
}

/** Serves files only, like a static host. */
async function serve(directory: string) {
    const server = createServer(async (request, response) => {
        const { pathname } = new URL(request.url!, 'http://localhost')
        // Browsers always ask for it
        if (pathname === '/favicon.ico') return response.writeHead(204).end()
        const file = extname(pathname) ? pathname : join(pathname, 'index.html')
        try {
            const content = await readFile(join(directory, file))
            response.setHeader('content-type', types[extname(file)] ?? 'application/octet-stream')
            response.end(content)
        } catch {
            response.writeHead(404).end()
        }
    })
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    return server
}

// Some old versions of Nuxt can't generate it, see ci.yml
const modes = process.env.SKIP_STATIC ? ['spa'] : ['static', 'spa']

describe.each(modes)('custom app (%s)', async (mode) => {
    const rootDir = fixture('custom')
    await setup({ rootDir, browser: true, browserOptions, build: false, server: false })
    let server: Server
    let origin: string

    beforeAll(async () => {
        await promisify(execFile)('npx', ['nuxt', 'generate', rootDir], {
            env: { ...process.env, NODE_ENV: 'production', FIXTURE_MODE: mode },
        })
        server = await serve(join(rootDir, '.output', mode, 'public'))
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
    })
    afterAll(() => server?.close())

    it(`${mode === 'static' ? 'has' : 'leaves out'} the components in the HTML`, async () => {
        const html = await (await fetch(`${origin}/about`)).text()
        expect(html.includes('First tab')).toBe(mode === 'static')
    })

    it("uses the app's own Sass, and only that", async () => {
        const { page, problems } = await open(origin)
        const color = await page
            .locator('.button.is-primary')
            .evaluate((element) => getComputedStyle(element).backgroundColor)
        expect(color).toBe('rgb(255, 0, 0)')
        await page.click('.button.is-primary')
        await page.waitForSelector('.tabs')
        await page.close()
        expect(problems).toEqual([])
    })

    it('hydrates or renders a page that is opened directly', async () => {
        const { page, problems } = await open(`${origin}/about`)
        await page.waitForSelector('.tabs')
        await page.close()
        expect(problems).toEqual([])
    })

    it('bundles only the components that the app uses', async () => {
        const directory = join(rootDir, '.output', mode, 'public/_nuxt')
        const names = (await readdir(directory)).filter((name) => name.endsWith('.js'))
        const files = await Promise.all(
            names.map((name) => readFile(join(directory, name), 'utf8')),
        )
        const code = files.join('')
        // Class names, because minifying keeps them
        expect(code).toContain('tab-content')
        for (const name of ['b-clockpicker', 'colorpicker', 'taginput', 'carousel-items']) {
            expect(code).not.toContain(name)
        }
    })

    it('leaves out the programmatic components', async () => {
        const { page } = await open(origin)
        const properties = await page.evaluate(() => {
            const root = document.querySelector('#__nuxt') as unknown as {
                __vue_app__: { config: { globalProperties: { $buefy?: object } } }
            }
            const { $buefy } = root.__vue_app__.config.globalProperties
            return $buefy && Object.keys($buefy)
        })
        // Buefy's own plugin for options adds `config`
        expect(properties).toEqual(hasOptionsPerApp ? ['config'] : undefined)
        await page.close()
    })

    it('applies its own theme before the app starts', async () => {
        const { page } = await open(origin)
        await page.evaluate(() => localStorage.setItem('custom-theme', 'ocean'))
        await page.route('**/_nuxt/*.js', (route) => route.abort())
        await page.reload()
        expect(await page.getAttribute('html', 'data-theme')).toBe('ocean')
        await page.close()
    })
})
