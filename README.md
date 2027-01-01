# @buefy/nuxt

[Buefy](https://buefy.org) for [Nuxt](https://nuxt.com) 3 and 4. It imports Buefy's components when you use them, and sets up the styles, toasts and dialogs.

> **Public preview.** The module is tested and ready to try, but options can still change before 1.0. Please [report problems](https://github.com/buefy/nuxt/issues).

## Install

```sh
npx nuxt module add @buefy/nuxt
```

This also installs Buefy (3.3.3 or newer), and adds the module to `nuxt.config.ts`. To do it by hand, run `npm install buefy @buefy/nuxt` and add the module yourself:

```ts
export default defineNuxtConfig({
    modules: ['@buefy/nuxt'],
})
```

Buefy's components now work in every page and component, without imports:

```vue
<script setup lang="ts">
const name = ref('')
const toast = useToast()
</script>

<template>
    <b-field label="Name">
        <b-input v-model="name" />
    </b-field>
    <b-button type="is-primary" @click="toast.open(`Hello ${name}`)">Greet</b-button>
</template>
```

`useDialog`, `useLoading`, `useModal`, `useNotification`, `useSnackbar` and `useToast` are imported automatically too. If your app has its own composable with one of these names, that one is used.

If a component's name is only known at runtime, import the component. `<component is="BButton">` with a string doesn't work, because only the components that you use are added to the app:

```vue
<script setup lang="ts">
import { BButton, BTag } from '#components'

const props = defineProps<{ button: boolean }>()
</script>

<template>
    <component :is="props.button ? BButton : BTag">Hello</component>
</template>
```

Icons need the CSS of an icon pack. For Buefy's default, run `npm install @mdi/font` and add `css: ['@mdi/font/css/materialdesignicons.min.css']` to `nuxt.config.ts`. With Buefy 3.6, you can also use [icons without an icon font](#icons-without-an-icon-font).

Do you already use Buefy in a Nuxt app, with your own plugin or with `nuxt-buefy`? See [MIGRATION.md](MIGRATION.md).

## Versions

| Package | Supported            | Tested                                |
| ------- | -------------------- | ------------------------------------- |
| Nuxt    | 4, and 3.21 or later | 3.21.0, 4.1.0, and the latest 3 and 4 |
| Buefy   | 3.3.3 or later       | 3.3.3 and the latest                  |
| Node.js | What Nuxt supports   | 22, 24 and 26                         |

Use a recent version of Nuxt. With current dependencies, new installs of Nuxt 4.0 can't load their own scripts, and `nuxt generate` fails in some older versions of Nuxt 3 and 4, with or without this module.

## Options

```ts
export default defineNuxtConfig({
    modules: ['@buefy/nuxt'],
    buefy: {
        css: true,
        programmatic: true,
        theme: false,
        options: { defaultIconPack: 'fas' },
    },
})
```

| Option         | Default | Description                                                                                              |
| -------------- | ------- | -------------------------------------------------------------------------------------------------------- |
| `css`          | `true`  | Loads Buefy's CSS, with Bulma. Turn it off if you use [your own Sass file][sass].                        |
| `programmatic` | `true`  | Sets up `useToast()`, `$buefy.toast` and the others. Turn it off if you don't use them, to ship less JS. |
| `theme`        | `false` | Applies the saved theme before the page is shown. See below.                                             |
| `options`      | `{}`    | [Buefy's options][options], except those that are functions. See below.                                  |

### Your own Sass

Install `sass`, turn off `css`, and load your own file:

```ts
export default defineNuxtConfig({
    modules: ['@buefy/nuxt'],
    css: ['~/assets/main.scss'],
    buefy: { css: false },
})
```

```scss
@use 'bulma/sass' with (
    $primary: #ff0000
);
@use 'buefy/src/scss/buefy';
```

### Options that are functions

Put them in `app.config.ts`, because `nuxt.config.ts` can't pass functions to the app. The same goes for `iconAliases` with a component. The build warns you if it finds a function in `buefy.options`.

```ts
export default defineAppConfig({
    buefy: {
        defaultDateFormatter: (date: Date) => date.toLocaleDateString('en-GB'),
    },
})
```

### Icons without an icon font

Buefy 3.6 can take its icons from any source, such as Lucide, [Nuxt Icon][nuxt-icon] or your own SVG components. Set its `icons` option in `app.config.ts`, because it takes functions, called adapters:

```ts
import { House, X } from '@lucide/vue'
import { buefyIcons, componentIcons } from 'buefy'
import type { IconRequest } from 'buefy'

export default defineAppConfig({
    buefy: {
        icons: [
            // `home` is a name that your templates use, `close` is an icon of Buefy
            componentIcons({ home: House, close: X }, { stroke: true }),
            // With Nuxt Icon: <b-icon icon="lucide:search" />
            ({ name }: IconRequest) =>
                name.includes(':') ? { component: 'Icon', props: { name }, stroke: true } : null,
            // Buefy's own SVG icons, for the rest of its controls
            buefyIcons,
        ],
    },
})
```

Use only the adapters that you need. The icons are also in the HTML from the server. [Buefy's docs][icons] have more examples, and the names of all its icons.

For your own `.vue` icons, put them in `components/global/` and answer with their name, such as `{ component: 'AppLogo' }`. In Nuxt 3, `app.config.ts` can't import `.vue` files.

Always use a list, even for one adapter. If your app extends a [layer][layers] that sets `icons` too, Nuxt joins the lists, and yours comes first. With functions instead of lists, Nuxt would call yours with the one of the layer, and all icons would silently come from the icon font again.

### Themes

With [`<b-theme-switcher>`][switcher], turn on `theme` to avoid a flash of the wrong theme while the page loads. If you use your own themes or `storage-key`, name them:

```ts
buefy: {
    theme: { storageKey: 'my-theme', themes: ['light', 'dark', 'ocean'] },
}
```

This adds a small inline script. If your content security policy blocks it, it blocks Nuxt's own inline scripts too. [`nuxt-security`](https://nuxt-security.vercel.app) allows them all with a nonce.

## Server rendering

The module works with server rendering, for static sites, and with `ssr: false`. When the server renders your pages, some things need care:

- **Toasts, dialogs and others that you open from code** only work in the browser. Open them after a click or in `onMounted`. During server rendering they throw `Cannot read properties of undefined (reading 'createElement')`.
- **Options for one visitor**, such as their language, need Buefy 3.6. Set them with `$buefy.config.setOptions()`, which only changes the options of the current request. Don't use `ConfigProgrammatic.setOptions()` for this. It changes the options for all visitors, and so does `$buefy.config.setOptions()` before Buefy 3.6.
- **Date and time pickers** can cause hydration warnings, because the server doesn't know the visitor's language, time zone or clock:
    - Set `defaultLocale` in `buefy.options`, such as `'en-US'`. Otherwise the server and the browser each use their own language.
    - Put a date picker that shows the current month in [`<ClientOnly>`][client-only], because it marks today. It does so without a value too. Do the same with a picker that shows a time, unless the server and all visitors use the same time zone.

## Known problems

These are bugs in Buefy 3.3, not in the module. Update to Buefy 3.4 to fix them:

- `<b-colorpicker>` causes hydration warnings, because its ids differ between the server and the browser.
- A `<b-dialog>` in a template that is still open when the visitor goes to another page stays open.
- `<b-dropdown append-to-body>` blocks clicks at the top of the page, even when it is closed ([#4615](https://github.com/buefy/buefy/issues/4615)).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) to set up the module, run its tests and release it.

## License

[MIT](LICENSE)

[sass]: https://buefy.org/documentation/sass
[options]: https://buefy.org/documentation/constructor-options
[client-only]: https://nuxt.com/docs/api/components/client-only
[switcher]: https://buefy.org/documentation/themeswitcher
[icons]: https://buefy.org/next/documentation/icon-sources
[nuxt-icon]: https://nuxt.com/modules/icon
[layers]: https://nuxt.com/docs/getting-started/layers
