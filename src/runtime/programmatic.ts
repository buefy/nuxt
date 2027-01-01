import { ConfigProgrammatic, Dialog, Loading, Modal, Notification, Snackbar, Toast } from 'buefy'

import { defineNuxtPlugin } from '#imports'

export default defineNuxtPlugin({
    name: 'buefy:programmatic',
    setup({ vueApp }) {
        for (const plugin of [Dialog, Loading, Modal, Notification, Snackbar, Toast]) {
            vueApp.use(plugin)
        }
        // Since Buefy 3.6, the options plugin has set the one of this app
        vueApp.config.globalProperties.$buefy.config ??= ConfigProgrammatic
    },
})
