import {
    addComponent,
    addImports,
    addPlugin,
    addTypeTemplate,
    createResolver,
    defineNuxtModule,
    useLogger,
} from '@nuxt/kit'
import type { BuefyConfigOptions } from 'buefy'

import { getComponentNames, getExportNames } from './components'
import { findFunctions } from './options'
import type { BuefyStaticOptions } from './options'
import { createThemeScript } from './theme'

export type { BuefyStaticOptions }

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
    options?: BuefyStaticOptions
}

const composables = [
    'useDialog',
    'useLoading',
    'useModal',
    'useNotification',
    'useSnackbar',
    'useToast',
]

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

        for (const key of findFunctions(options.options ?? {})) {
            useLogger('@buefy/nuxt').warn(
                `\`buefy.options.${key}\` holds a function, which nuxt.config.ts can't pass to the app. Set it in \`buefy\` in app.config.ts instead.`,
            )
        }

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
            // The low priority lets the app and its layers have their own
            addImports(composables.map((name) => ({ name, from: 'buefy', priority: -1000 })))
        }
        // Buefy 3.6 can keep the options of each app, and so of each request, apart
        addPlugin(
            resolve(
                getExportNames(nuxt.options.rootDir).includes('BuefyOptions')
                    ? './runtime/app-options'
                    : './runtime/options',
            ),
        )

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
