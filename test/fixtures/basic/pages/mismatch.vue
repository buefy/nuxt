<script setup lang="ts">
// Proves that the tests notice both kinds of hydration problem
const side = import.meta.server ? 'server' : 'browser'
</script>

<template>
    <div>
        <p>{{ side }}</p>
        <p :id="side">Attribute</p>
    </div>
</template>
