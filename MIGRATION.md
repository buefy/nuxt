# Moving to @buefy/nuxt

## From your own plugin

This is for Nuxt 3 and 4 apps that call `vueApp.use(Buefy)` in a plugin.

1. Install the module and Buefy 3.3.3 or later: `npm install @buefy/nuxt buefy@latest`
2. Delete the plugin, and any file in which you declared types for Buefy's components. If you leave the plugin, the app keeps loading all of Buefy.
3. Change `nuxt.config.ts`:

```diff
 export default defineNuxtConfig({
-    css: ['buefy/dist/css/buefy.css', '@mdi/font/css/materialdesignicons.min.css'],
-    build: { transpile: ['buefy'] },
+    modules: ['@buefy/nuxt'],
+    css: ['@mdi/font/css/materialdesignicons.min.css'],
+    buefy: {
+        options: { defaultIconPack: 'mdi' }, // what you gave to `vueApp.use(Buefy, …)`
+    },
 })
```

If you load your own Sass file, leave it in `css` and set `buefy.css` to `false`. Options that are functions go in `app.config.ts`, see the [README](README.md#options-that-are-functions).

Then check these:

- **Imports from `buefy`** keep working. You can remove those of components, and of `useToast()` and the others.
- **`$buefy`** keeps working, for example `$buefy.toast.open('Saved')`.
- **`<component is="BButton">`** with a string stops working, because components are no longer registered for the whole app. Import them from `#components`, see the [README](README.md#install).

## From nuxt-buefy

`nuxt-buefy` is for Nuxt 2 and Buefy 0.x. First move the app itself:

1. [Upgrade Nuxt](https://nuxt.com/docs/migration/overview) to version 4, which also moves the app to Vue 3.
2. Follow [Buefy's migration guide](https://buefy.org/documentation/migration) for the changes in its components and Sass variables.

Then replace the module:

```sh
npm uninstall nuxt-buefy
npm install @buefy/nuxt buefy @mdi/font
```

```diff
 export default defineNuxtConfig({
-    modules: ['nuxt-buefy'],
-    buefy: { css: true, materialDesignIcons: true, defaultIconPack: 'mdi' },
+    modules: ['@buefy/nuxt'],
+    css: ['@mdi/font/css/materialdesignicons.min.css'],
+    buefy: { options: { defaultIconPack: 'mdi' } },
 })
```

| `nuxt-buefy`                                     | `@buefy/nuxt`                                                   |
| ------------------------------------------------ | --------------------------------------------------------------- |
| `css`                                            | The same                                                        |
| `materialDesignIcons`, `materialDesignIconsHRef` | Gone. Install an icon pack and add its CSS to `css`             |
| Buefy's own options, directly in `buefy`         | In `buefy.options`                                              |
| Options in `modules: [['nuxt-buefy', { … }]]`    | Also possible: `modules: [['@buefy/nuxt', { options: { … } }]]` |
