<script setup lang="ts">
import { BButton, BTag } from '#components'

const image = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg"/%3E'
const button = ref(false)
</script>

<template>
    <main>
        <b-carousel :autoplay="false">
            <b-carousel-item>One</b-carousel-item>
            <b-carousel-item>Two</b-carousel-item>
        </b-carousel>
        <b-carousel-list :data="[{ image, alt: 'A' }]" />
        <b-image :src="image" alt="A" ratio="1by1" />
        <b-collapse>
            <template #trigger>Toggle</template>
            Content
        </b-collapse>
        <b-message title="Title" type="is-info" has-icon>Text</b-message>
        <b-notification type="is-info" has-icon>Text</b-notification>
        <b-skeleton :count="2" />
        <b-icon icon="home" />
        <component :is="button ? BButton : BTag">Chosen at runtime</component>
        <b-dropdown append-to-body>
            <template #trigger><b-button>Menu</b-button></template>
            <b-dropdown-item value="a">A</b-dropdown-item>
        </b-dropdown>
        <b-tooltip label="Help" append-to-body><span>Tooltip</span></b-tooltip>
    </main>
</template>
