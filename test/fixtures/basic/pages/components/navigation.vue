<script setup lang="ts">
const current = ref(2)
</script>

<template>
    <main>
        <b-navbar>
            <template #brand
                ><b-navbar-item tag="router-link" to="/">Brand</b-navbar-item></template
            >
            <template #start>
                <b-navbar-item href="#">Home</b-navbar-item>
                <b-navbar-dropdown label="More">
                    <b-navbar-item href="#">About</b-navbar-item>
                </b-navbar-dropdown>
            </template>
            <template #end><b-navbar-item tag="div">End</b-navbar-item></template>
        </b-navbar>
        <b-breadcrumb>
            <b-breadcrumb-item tag="router-link" to="/">Home</b-breadcrumb-item>
            <b-breadcrumb-item active>Page</b-breadcrumb-item>
        </b-breadcrumb>
        <b-menu>
            <b-menu-list label="Menu">
                <b-menu-item label="Parent" expanded><b-menu-item label="Child" /></b-menu-item>
            </b-menu-list>
        </b-menu>
        <b-pagination v-model="current" :total="100" :per-page="10">
            <template #default="{ page }"><b-pagination-button :page="page" /></template>
        </b-pagination>
        <b-theme-switcher />
    </main>
</template>
