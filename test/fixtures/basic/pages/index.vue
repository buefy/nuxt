<script setup lang="ts">
const name = ref('Ada')
const date = ref(new Date(2026, 5, 15))
const toast = useToast()
const dialog = useDialog()
const snackbar = useSnackbar()
</script>

<template>
    <div>
        <b-field label="Name"><b-input v-model="name" /></b-field>
        <b-icon icon="home" />
        <b-datepicker v-model="date" :mobile-native="false" />
        <b-button type="is-primary" class="toast-button" @click="toast.open('Saved')">
            Toast
        </b-button>
        <b-button class="dialog-button" @click="dialog.confirm({ message: 'Sure?' })">
            Dialog
        </b-button>
        <b-button class="global-button" @click="$buefy.toast.open('Global')">Global</b-button>
        <p>{{ snackbar }}</p>
        <!-- @vue-expect-error `loading` is a boolean: proves that the tags have types -->
        <b-button loading="yes">Wrong</b-button>
    </div>
</template>
