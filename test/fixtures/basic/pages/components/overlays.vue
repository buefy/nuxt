<script setup lang="ts">
const open = reactive({ dialog: false, loading: false, modal: false, sidebar: false })
</script>

<template>
    <main>
        <b-button class="open-dialog" @click="open.dialog = true">Dialog</b-button>
        <b-button class="open-loading" @click="open.loading = true">Loading</b-button>
        <b-button class="open-modal" @click="open.modal = true">Modal</b-button>
        <b-button class="open-sidebar" @click="open.sidebar = true">Sidebar</b-button>

        <b-dialog v-if="open.dialog" v-model="open.dialog" message="Dialog content" />
        <b-loading v-model="open.loading" />
        <b-modal v-model="open.modal"><p class="box">Modal content</p></b-modal>
        <b-sidebar v-model="open.sidebar" fullheight>Sidebar content</b-sidebar>
    </main>
</template>
