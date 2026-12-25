import { createRequire } from 'node:module'
import { join } from 'node:path'

import {
    addComponent,
    addImports,
    addPlugin,
    addTypeTemplate,
    createResolver,
    defineNuxtModule,
} from '@nuxt/kit'
import type { BuefyConfigOptions } from 'buefy'

import { createThemeScript } from './theme'

export interface ThemeOptions {
    /** The `storage-key` of your theme switcher. */
    storageKey?: string
    /** The names of the themes that users can choose. `system` isn't needed. */
    themes?: string[]
}

export interface ModuleOptions {
    /** Load Buefy's CSS, with Bulma. Turn it off if you use your own Sass file. */
    css?: boolean
    /** Set up toasts, dialogs and other components that are opened from code. */
    programmatic?: boolean
    /** Apply the saved theme before the page is shown. Use it with `BThemeSwitcher`. */
    theme?: boolean | ThemeOptions
    /** Buefy's options. Set those that are functions in `app.config.ts` instead. */
    options?: BuefyConfigOptions
}

const composables = [
    'useDialog',
    'useLoading',
    'useModal',
    'useNotification',
    'useSnackbar',
    'useToast',
]

/** The names of all components in the installed version of Buefy. */
function getComponentNames(rootDir: string): string[] {
    const require = createRequire(join(rootDir, 'package.json'))
    let path: string
    try {
        path = require.resolve('buefy')
    } catch {
        throw new Error('[@buefy/nuxt] Buefy is not installed. Run `npm install buefy`.')
    }
    return Object.keys(require(path)).filter((name) => /^B[A-Z]/.test(name))
}

export default defineNuxtModule<ModuleOptions>({
    meta: {
        name: '@buefy/nuxt',
        configKey: 'buefy',
        compatibility: { nuxt: '>=3.21.0' },
    },
    defaults: {
        css: true,
        programmatic: true,
        theme: false,
        options: {},
    },
    setup(options, nuxt) {
        const { resolve } = createResolver(import.meta.url)

        // Node can't import Buefy's ES module build by itself
        nuxt.options.build.transpile.push('buefy', resolve('./runtime'))

        for (const name of getComponentNames(nuxt.options.rootDir)) {
            addComponent({ name, export: name, filePath: 'buefy' })
        }

        // First, so that the styles of the app override it
        if (options.css) nuxt.options.css.unshift('buefy/dist/css/buefy.css')

        // `app.config.ts` overrides these, and can hold functions
        const appConfig = nuxt.options.appConfig as { buefy?: BuefyConfigOptions }
        appConfig.buefy = { ...options.options, ...appConfig.buefy }
        addTypeTemplate({
            filename: 'types/buefy.d.ts',
            getContents: () => `import type { BuefyConfigOptions } from 'buefy'

declare module 'nuxt/schema' {
    interface AppConfigInput {
        buefy?: BuefyConfigOptions
    }
}

export {}
`,
        })

        if (options.programmatic) {
            addPlugin(resolve('./runtime/programmatic'))
            addImports(composables.map((name) => ({ name, from: 'buefy' })))
        }
        addPlugin(resolve('./runtime/options'))

        if (options.theme) {
            const theme = options.theme === true ? {} : options.theme
            const configured = options.options?.defaultThemeSwitcherThemes?.map((item) =>
                typeof item === 'string' ? item : item.value,
            )
            nuxt.options.app.head.script ??= []
            nuxt.options.app.head.script.unshift({
                key: 'buefy-theme',
                innerHTML: createThemeScript(
                    theme.storageKey ?? 'theme',
                    theme.themes ?? configured ?? ['light', 'dark'],
                ),
            })
        }
    },
})
