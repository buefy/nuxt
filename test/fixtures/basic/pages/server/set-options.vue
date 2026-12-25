<script setup lang="ts">
import { ConfigProgrammatic } from 'buefy'

// A mistake: all visitors share Buefy's options on the server
ConfigProgrammatic.setOptions({ defaultIconPack: 'fa' })
</script>

<template>
    <b-icon icon="home" />
</template>
