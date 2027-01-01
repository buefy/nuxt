<script setup lang="ts">
const notification = useNotification()
const open = () => notification.open({ message: 'Saved', type: 'is-success', hasIcon: true })
</script>

<template>
    <main>
        <b-button class="home" icon-left="home" @click="open">Home</b-button>
        <b-icon class="logo" icon="logo" />
        <b-icon class="search" icon="search" />
        <b-pagination :total="60" :per-page="10" />
    </main>
</template>
