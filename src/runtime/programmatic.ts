import { ConfigProgrammatic, Dialog, Loading, Modal, Notification, Snackbar, Toast } from 'buefy'

import { defineNuxtPlugin } from '#imports'

export default defineNuxtPlugin({
    name: 'buefy:programmatic',
    setup({ vueApp }) {
        for (const plugin of [Dialog, Loading, Modal, Notification, Snackbar, Toast]) {
            vueApp.use(plugin)
        }
        vueApp.config.globalProperties.$buefy.config = ConfigProgrammatic
    },
})
