<script setup lang="ts">
const { pack, wait } = useRoute().query
const { $buefy } = useNuxtApp().vueApp.config.globalProperties
if (pack) $buefy.config.setOptions({ defaultIconPack: String(pack) })
// Other requests are handled in the meantime
await useAsyncData(() => new Promise((resolve) => setTimeout(() => resolve(true), Number(wait))))
</script>

<template>
    <b-icon icon="home" />
</template>
