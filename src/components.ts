import { createRequire } from 'node:module'
import { join } from 'node:path'

/** The names of all components in the installed version of Buefy. */
export function getComponentNames(rootDir: string): string[] {
    return getExportNames(rootDir).filter((name) => /^B[A-Z]/.test(name))
}

/** The names of everything that the installed version of Buefy exports. */
export function getExportNames(rootDir: string): string[] {
    const require = createRequire(join(rootDir, 'package.json'))
    let path: string
    try {
        path = require.resolve('buefy')
    } catch {
        throw new Error(
            `[@buefy/nuxt] Cannot find \`buefy\` from ${rootDir}. Add it to the app's own dependencies: \`npm install buefy\`.`,
        )
    }
    return Object.keys(require(path))
}
