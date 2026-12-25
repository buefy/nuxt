<script setup lang="ts">
const date = ref(new Date(2026, 0, 15, 10, 30))
</script>

<template>
    <main>
        <b-datepicker v-model="date" inline />
        <b-datetimepicker v-model="date" inline />
        <b-timepicker v-model="date" inline />
        <b-clockpicker v-model="date" inline />
        <!-- These show the native inputs on phones -->
        <b-datepicker v-model="date" />
        <b-datetimepicker v-model="date" />
        <b-timepicker v-model="date" />
        <b-clockpicker v-model="date" />
    </main>
</template>
