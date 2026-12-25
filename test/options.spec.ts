import { describe, expect, it } from 'vitest'

import { getComponentNames } from '../src/components'
import { findFunctions } from '../src/options'

describe('findFunctions', () => {
    it('finds functions at any depth', () => {
        const component = { setup: () => {} }
        const options = {
            defaultIconPack: 'fas',
            defaultDateFormatter: () => '',
            iconAliases: { home: { component } },
            other: { component },
        }
        expect(findFunctions(options)).toEqual(['defaultDateFormatter', 'iconAliases', 'other'])
    })

    it('accepts plain data, also when it refers to itself', () => {
        const pack: Record<string, unknown> = { sizes: { default: '' }, iconPrefix: null }
        pack.self = pack
        expect(findFunctions({ customIconPacks: { pack }, defaultMonthNames: ['Jan'] })).toEqual([])
    })
})

describe('getComponentNames', () => {
    it('says from where Buefy cannot be found', () => {
        expect(() => getComponentNames('/no-app')).toThrow('Cannot find `buefy` from /no-app')
    })
})
