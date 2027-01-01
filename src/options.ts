import type { BuefyConfigOptions } from 'buefy'

/** Buefy's options that `nuxt.config.ts` can hold: all except those that are functions. */
export type BuefyStaticOptions = {
    [
        K in keyof BuefyConfigOptions as [
            Extract<BuefyConfigOptions[K], (...args: never[]) => unknown>,
        ] extends [never]
            ? K
            : never
    ]: BuefyConfigOptions[K]
}

/** The keys of `options` that hold a function, at any depth. */
export function findFunctions(options: object): string[] {
    const seen = new Set<unknown>()
    const hasFunction = (value: unknown): boolean => {
        if (typeof value === 'function') return true
        if (!value || typeof value !== 'object' || seen.has(value)) return false
        seen.add(value)
        return Object.values(value).some(hasFunction)
    }
    return Object.entries(options)
        .filter(([, value]) => {
            // Two options can share an object, so each one starts again
            seen.clear()
            return hasFunction(value)
        })
        .map(([key]) => key)
}
