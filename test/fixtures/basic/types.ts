import type { ModuleOptions } from '../../../src/module'

export const options: ModuleOptions['options'] = {
    defaultIconPack: 'fas',
    // @ts-expect-error functions only work in `app.config.ts`
    defaultDateFormatter: (date: Date) => date.toString(),
}

export function openToast() {
    // @ts-expect-error proves that the composables have types
    useToast().missing()
}

export const icons: ModuleOptions['options'] = {
    // @ts-expect-error also if the option accepts a list of functions, or is new in Buefy 3.6
    icons: () => null,
}
