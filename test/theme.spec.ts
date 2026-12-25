import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { createThemeScript } from '../src/theme'

describe('createThemeScript', () => {
    const setAttribute = vi.fn()
    let stored: string | null

    beforeEach(() => {
        vi.stubGlobal('localStorage', { getItem: () => stored })
        vi.stubGlobal('document', { documentElement: { setAttribute } })
    })
    afterEach(() => {
        vi.unstubAllGlobals()
        setAttribute.mockClear()
    })

    const run = (themes: string[]) => new Function(createThemeScript('theme', themes))()

    it('applies a saved theme', () => {
        stored = 'dark'
        run(['light', 'dark'])
        expect(setAttribute).toHaveBeenCalledWith('data-theme', 'dark')
    })

    it.each([null, 'unknown', 'system'])('ignores %s', (value) => {
        stored = value
        run(['light', 'dark', 'system'])
        expect(setAttribute).not.toHaveBeenCalled()
    })

    it('does nothing when storage is blocked', () => {
        vi.stubGlobal('localStorage', {
            getItem: () => {
                throw new Error('blocked')
            },
        })
        expect(() => run(['dark'])).not.toThrow()
    })

    it('cannot close the script element', () => {
        expect(createThemeScript('</script>', ['</script>'])).not.toContain('</script>')
    })
})
