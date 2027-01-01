import { h } from 'vue'

/** A component in plain code, like those of icon libraries. */
export const HomeIcon = () =>
    h('svg', { class: 'home-icon', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor' }, [
        h('path', { d: 'M3 12L12 3L21 12' }),
    ])
