<script setup lang="ts">
const rows = [
    { id: 2, name: 'Alan' },
    { id: 1, name: 'Ada' },
]
const columns = [{ field: 'name', label: 'Name', sortable: true, searchable: true }]
const tree = [{ id: 1, label: 'Parent', children: [{ id: 2, label: 'Child' }] }]
</script>

<template>
    <main>
        <b-table
            :data="rows"
            :columns="columns"
            checkable
            paginated
            detailed
            detail-key="id"
            :opened-detailed="[1]">
            <template #detail="{ row }">Details of {{ row.name }}</template>
        </b-table>
        <b-table :data="rows" default-sort="name">
            <b-table-column v-slot="{ row }" field="name" label="Name" sortable>
                {{ row.name }}
            </b-table-column>
        </b-table>
        <b-tree :data="tree" />
        <b-progress :value="40" show-value />
        <b-progress>
            <template #bar><b-progress-bar :value="40" show-value /></template>
        </b-progress>
        <b-taglist attached><b-tag>A</b-tag><b-tag closable>B</b-tag></b-taglist>
        <b-badge value="3"><b-button>Inbox</b-button></b-badge>
    </main>
</template>
