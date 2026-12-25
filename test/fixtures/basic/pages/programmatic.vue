<script setup lang="ts">
const dialog = useDialog()
const loading = useLoading()
const modal = useModal()
const notification = useNotification()
const toast = useToast()
</script>

<template>
    <div>
        <button class="open-dialog" @click="dialog.alert('Dialog content')">Dialog</button>
        <button class="open-loading" @click="loading.open({})">Loading</button>
        <button class="open-modal" @click="modal.open('Modal content')">Modal</button>
        <button class="open-notification" @click="notification.open('Notification content')">
            Notification
        </button>
        <!-- This app has its own `useSnackbar` -->
        <button class="open-snackbar" @click="$buefy.snackbar.open('Snackbar content')">
            Snackbar
        </button>
        <button class="open-toast" @click="toast.open('Toast content')">Toast</button>
    </div>
</template>
