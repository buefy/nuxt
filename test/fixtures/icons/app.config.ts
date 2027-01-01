import { buefyIcons, componentIcons } from 'buefy'
import type { IconRequest } from 'buefy'

import { HomeIcon } from './HomeIcon'

export default defineAppConfig({
    buefy: {
        icons: [
            componentIcons({ home: HomeIcon }, { stroke: true }),
            // By its name, because this file can't import `.vue` files in Nuxt 3
            ({ name }: IconRequest) => (name === 'logo' ? { component: 'AppLogo' } : null),
            buefyIcons,
        ],
    },
})
