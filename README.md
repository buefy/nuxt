# @buefy/nuxt

[Buefy](https://buefy.org) for [Nuxt](https://nuxt.com) 3 and 4. It imports Buefy's components when you use them, and sets up the styles, toasts and dialogs.

> **Not published to npm yet.**

## Install

```sh
npm install buefy
npx nuxt module add @buefy/nuxt
```

The second command also adds the module to `nuxt.config.ts`:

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

`useDialog`, `useLoading`, `useModal`, `useNotification`, `useSnackbar` and `useToast` are imported automatically too.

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
| `options`      | `{}`    | [Buefy's options][options].                                                                              |

### Options that are functions

Put them in `app.config.ts`, because `nuxt.config.ts` can't pass functions to the app:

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

This adds a small inline script, so a strict content security policy has to allow it.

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
