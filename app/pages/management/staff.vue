<script setup lang="tsx">
import DataTable from '@/components/table/DataTable.vue';
import { faker } from '@faker-js/faker';
import { createColumnHelper } from '@tanstack/vue-table';
import Checkbox from 'primevue/checkbox';
import { h } from 'vue';
import { apiBaseUrl, apiPath } from '~/constants/api.constant';
import type Response from '~/interfaces/models/response.model';
import type User from '~/interfaces/models/user.model';
import { Icon } from "@iconify/vue";

const totalCountUsers = ref("");
const { data: userData, status } = await useFetch<Response<User[]>>(apiBaseUrl + apiPath.user.getAll, {
    onResponse(context) {
        totalCountUsers.value = context.response.headers.get("X-total-length") || "";
    }
});

const data = userData.value?.data || [];

const columnHelper = createColumnHelper<User>()

const userColumns = [
    columnHelper.accessor("expand", {
        header: ({ table }) => {
            return (
                <button onClick={table.getToggleAllRowsExpandedHandler()}>
                    <Icon icon={"fa-solid:angle-right"} class={{ "rotate-90": table.getIsAllRowsExpanded(), "flex items-center": true }} />
                </button >
            )
        },
        cell: ({ row }) => {
            return (
                <button onClick={row.getToggleExpandedHandler()}>
                    <Icon icon={"fa-solid:angle-right"} class={{ "rotate-90": row.getIsExpanded(), "flex items-center": true }} />
                </button >
            )
        },
        footer: props => props.column.id,
    }),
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
    columnHelper.accessor("username", {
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
]

</script>
<template>
    <div class="staff-management h-full">
        <DataTable :rows="data" :columns="userColumns" :totalCount="totalCountUsers" />
    </div>
</template>