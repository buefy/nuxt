<script setup lang="ts">
// A mistake: there is no `document` on the server
useToast().open('Toast content')
</script>

<template>
    <div />
</template>
