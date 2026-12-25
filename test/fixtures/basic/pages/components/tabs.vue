<script setup lang="ts">
const tab = ref(1)
const step = ref(1)
</script>

<template>
    <main>
        <b-tabs v-model="tab">
            <b-tab-item label="One">First tab</b-tab-item>
            <b-tab-item label="Two">Second tab</b-tab-item>
        </b-tabs>
        <b-steps v-model="step">
            <b-step-item label="One">First step</b-step-item>
            <b-step-item label="Two">Second step</b-step-item>
        </b-steps>
    </main>
</template>
