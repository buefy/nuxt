# @buefy/nuxt

[Buefy](https://buefy.org) for [Nuxt](https://nuxt.com) 3 and 4. It imports Buefy's components when you use them, and sets up the styles, toasts and dialogs.

> **Not published to npm yet.**

## Install

```sh
npx nuxt module add @buefy/nuxt
```

This also installs Buefy, and adds the module to `nuxt.config.ts`. To do it by hand, run `npm install buefy @buefy/nuxt` and add the module yourself:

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

Icons need the CSS of an icon pack. For Buefy's default, run `npm install @mdi/font` and add `css: ['@mdi/font/css/materialdesignicons.min.css']` to `nuxt.config.ts`.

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

### Options that are functions

Put them in `app.config.ts`, because `nuxt.config.ts` can't pass functions to the app. The same goes for `iconAliases` with a component. The build warns you if it finds a function in `buefy.options`.

```ts
export default defineAppConfig({
    buefy: {
        defaultDateFormatter: (date: Date) => date.toLocaleDateString('en-GB'),
    },
})
```

### Themes

With [`<b-theme-switcher>`][switcher], turn on `theme` to avoid a flash of the wrong theme while the page loads. If you use your own themes or `storage-key`, name them:

```ts
buefy: {
    theme: { storageKey: 'my-theme', themes: ['light', 'dark', 'ocean'] },
}
```

This adds a small inline script. If your content security policy blocks it, it blocks Nuxt's own inline scripts too. [`nuxt-security`](https://nuxt-security.vercel.app) allows them all with a nonce.

### Server rendering

Buefy keeps its options in one place for the whole server. Don't call `ConfigProgrammatic.setOptions` with values for one visitor, such as their language, because other visitors get them too.

## Known problem

`<b-tabs>` can cause hydration warnings, because Buefy generates different ids on the server and in the browser. This has to be fixed in Buefy.

## Development

```sh
npm install
npx playwright-core install chromium
npm run dev:prepare
npm run dev         # the test app
npm test
npm run test:types
```

To use a Chromium that is already installed, set `CHROMIUM_PATH` for `npm test`.

## License

[MIT](LICENSE)

[sass]: https://buefy.org/documentation/sass
[options]: https://buefy.org/documentation/constructor-options
[switcher]: https://buefy.org/documentation/themeswitcher
