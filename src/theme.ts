/** JSON that is safe inside a `<script>` element. */
const toScript = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c')

/**
 * Sets the saved theme on `<html>` before the first paint. Bulma follows the
 * operating system when there is no `data-theme`, so `system` needs nothing.
 */
export function createThemeScript(storageKey: string, themes: string[]): string {
    const names = themes.filter((name) => name !== 'system')
    return `try{var t=localStorage.getItem(${toScript(storageKey)});if(${toScript(names)}.indexOf(t)>=0)document.documentElement.setAttribute('data-theme',t)}catch(e){}`
}
