import { pathIcons } from 'buefy'

export default defineAppConfig({
    buefy: {
        // The app has its own `home`, but no `search`
        icons: [pathIcons({ home: 'M1 1L9 9', search: 'M2 2L8 8' })],
    },
})
