import type { ModuleOptions } from '../../../src/module'

export const options: ModuleOptions['options'] = {
    defaultIconPack: 'fas',
    // @ts-expect-error functions only work in `app.config.ts`
    defaultDateFormatter: (date: Date) => date.toString(),
}
