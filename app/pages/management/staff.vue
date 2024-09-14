<script setup lang="tsx">
import DataTable from '@/components/table/DataTable.vue';
import { faker } from '@faker-js/faker';
import { createColumnHelper } from '@tanstack/vue-table';
import Checkbox from 'primevue/checkbox';
import { h } from 'vue';
import type User from '~/interfaces/models/user.model';
import { useAuthStore } from '~/store/auth';

function createUser() {
    return {
        id: faker.number.int(100),
        name: faker.person.fullName(),
        email: faker.internet.email(),
        role: faker.helpers.arrayElement(['Admin', 'Manager', 'Employee']),
        department: faker.helpers.arrayElement(['HR', 'Finance', 'Marketing', 'IT']),
    }
}

const data = faker.helpers.multiple(createUser, { count: 20 })

const columnHelper = createColumnHelper<User>()

const userColumns = [
    columnHelper.accessor("select", {
        header: ({ table }: { table: any }) => {
            return (
                <Checkbox
                    binary
                    modelValue={table.getIsAllRowsSelected()}
                    indeterminate={table.getIsSomeRowsSelected()}
                    onChange={table.getToggleAllRowsSelectedHandler()}
                />

            )
        },
        cell: ({ row }) => {
            return (
                <Checkbox
                    binary
                    modelValue={row.getIsSelected()}
                    onChange={row.getToggleSelectedHandler()}
                />
            )
        },
        footer: props => props.column.id,
    }),
    columnHelper.accessor("no", {
        id: "no",
        cell: info => h("span", {}, info.row.index + 1),
        header: () => "No",
        footer: props => props.column.id,
    }),
    columnHelper.accessor("name", {
        id: "user",
        cell: info => info.getValue(),
        header: () => "User",
        footer: props => props.column.id,
    }),
    columnHelper.accessor("email", {
        id: 'text', cell: info => info.getValue(),
        header: () => "Text",
        footer: props => props.column.id,
    }),
    columnHelper.accessor("role", {
        id: 'type', cell: info => info.getValue(),
        header: () => "Role type",
        footer: props => props.column.id,
    }),
    columnHelper.accessor("department", {
        id: 'type', cell: info => info.getValue(),
        header: () => "Department type",
        footer: props => props.column.id,
    }),
]



</script>
<template>
    <div class="staff-management h-full">
        <DataTable :rows="data" :columns="userColumns" />
    </div>
</template>