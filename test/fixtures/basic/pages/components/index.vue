<script setup lang="ts">
import { groups } from '../../groups'
</script>

<template>
    <nav>
        <NuxtLink v-for="group in groups" :key="group" :to="`/components/${group}`">
            {{ group }}
        </NuxtLink>
    </nav>
</template>
