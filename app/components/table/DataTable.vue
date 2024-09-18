<script setup lang="ts">
import { Icon } from '@iconify/vue';
import {
    FlexRender,
    getCoreRowModel,
    getExpandedRowModel,
    useVueTable,
    type AccessorKeyColumnDef,
    type ExpandedState,
    type RowSelectionState
} from '@tanstack/vue-table';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import InputText from 'primevue/inputtext';
import Menu from 'primevue/menu';
import Popover from 'primevue/popover';
import { computed, ref, Transition } from 'vue';
import DynamicForm from '../form/DynamicForm.vue';
import EllipsisPagination from '../pagination/EllipsisPagination.vue';
import Tooltip from '../tooltips/Tooltip.vue';
import { useConfirm } from 'primevue/useconfirm';
import ConfirmDialog from 'primevue/confirmdialog';
import Select from 'primevue/select';
import type { DynamicField } from '~/types/field';

type DataTableProps = {
    columns: AccessorKeyColumnDef<any, any>[]
    rows: any[]
    totalCount?: string
}

const props = defineProps<DataTableProps>()
const rowSelection = ref<RowSelectionState>({})

const expandedState = ref<ExpandedState>({});

const canDeleteMultiple = computed(() => Object.keys(rowSelection.value).length > 1);

const table = useVueTable({
    get data() {
        return props.rows
    },
    state: {
        get rowSelection() {
            return rowSelection.value
        },
        get expanded() {
            return expandedState.value
        }
    },
    onExpandedChange: (updateOrValue: any) => {
        expandedState.value =
            typeof updateOrValue === 'function'
                ? updateOrValue(expandedState.value)
                : updateOrValue
    },
    onRowSelectionChange: (updateOrValue: any) => {
        rowSelection.value =
            typeof updateOrValue === 'function'
                ? updateOrValue(rowSelection.value)
                : updateOrValue
    },
    columns: props.columns,
    getRowCanExpand: () => true,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
})

const menu = ref();
const menuIndexFocused = ref();
const items = ref([
    {
        label: 'Actions',
        items: [
            {
                action: "update",
                label: 'Update',
                icon: 'fa-solid:edit'
            },
            {
                action: "delete",
                label: "Delete",
                icon: 'fa-solid:trash',
            }
        ]
    }
]);

const toggle = (event: any, index: number) => {
    menuIndexFocused.value = index;
    menu.value[index].toggle(event);
};

const currentPage = ref(1)

function handleOnCurrentPageChange(pageNumber: number) {
    currentPage.value = pageNumber
}

/* handling filter dialog */

const isFilterDialogOpen = ref();

const filterFields = ref<DynamicField[]>([
    {
        name: "username",
        type: "string",
        label: "Username",
        value: "",
        inputAttributes: {
            placeholder: "Username",
            class: "h-[40]",
        }
    },
    {
        name: "text",
        type: "string",
        label: "Text",
        value: "",
        inputAttributes: {
            placeholder: "Text",
            class: "h-[40]",
        }
    }
]);

const filterDialogToggle = (event: any) => {
    isFilterDialogOpen.value.toggle(event);
}

/* handling sorting dialog */

const isSortDialogOpen = ref();

const sortFields = ref<DynamicField[]>([
    {
        name: "username",
        type: "sort",
        label: "Username",
        value: "",
    },
    {
        name: "text",
        type: "sort",
        label: "Text",
        value: "",
    }
]);

const sortDialogToggle = (event: any) => {
    isSortDialogOpen.value.toggle(event);
}

/* handling creating dialog */
const isCreatingDialogOpen = ref(false);

const creatingDialogFields = ref<DynamicField[]>([
    {
        name: "username",
        type: "string",
        label: "Username",
        value: "",
        inputAttributes: {
            placeholder: "Username",
            class: "h-[40]",
        }
    },
    {
        name: "text",
        type: "string",
        label: "Text",
        value: "",
        inputAttributes: {
            placeholder: "Text",
            class: "h-[40]",
        }
    }
]);

/* handling update dialog form */

const isUpdatingDialogOpen = ref(false);

const updatingDialogFields = ref<DynamicField[]>([
    {
        name: "username",
        type: "string",
        label: "Username",
        value: "",
        inputAttributes: {
            placeholder: "Username",
            class: "h-[40]",
        }
    },
    {
        name: "text",
        type: "string",
        label: "Text",
        value: "",
        inputAttributes: {
            placeholder: "Text",
            class: "h-[40]",
        }
    }
]);

/* handling delete confirm dialog */
const confirm = useConfirm();

const requireConfirmation = () => {
    confirm.require({
        group: 'headless',
        header: 'Are you sure?',
        message: 'Please confirm to proceed.',
        accept: () => {
            /*  */
        },
        reject: () => {
            /*  */
        }
    });
};

/* handling page numbers */
const selectedPageNumber = ref(10);

const pageNumbers = ref([
    { name: 10, code: 10 },
    { name: 30, code: 30 },
    { name: 50, code: 50 },
])

/* handling actions */

const handlingAction = (action: string) => {
    switch (action) {
        case "update": {
            isUpdatingDialogOpen.value = true;
        } break;
        case "delete": {
            requireConfirmation()
        } break;
    }
}

const show = ref(false);

</script>

<template>
    <!-- filter phrase -->
    <Popover ref="isFilterDialogOpen">
        <div class="w-[25rem]">
            <span class="font-medium block mb-2">Filters</span>
            <DynamicForm :fieldList="filterFields"
                :dynamicFormLayoutAttrs="{ class: `grid grid-cols-2 gap-y-2 md-grid-cols-2 md:gap-2` }">
                <template #btn-submit>
                    <Button label="Submit" type="submit" size="small" class="mt-2 w-full">Find</Button>
                </template>
            </DynamicForm>
        </div>
    </Popover>

    <!-- sorting phrase -->

    <Popover ref="isSortDialogOpen">
        <div class="w-[10rem]">
            <span class="font-medium block mb-2">Sorts</span>
            <DynamicForm :fieldList="sortFields"
                :dynamicFormLayoutAttrs="{ class: `grid grid-cols-1 gap-y-1 md-grid-cols-1 md:gap-1` }">
                <template #btn-submit>
                    <Button label="Submit" type="submit" size="small" class="mt-2 w-full">Execute</Button>
                </template>
            </DynamicForm>
        </div>
    </Popover>

    <!-- creating dialog phrase -->
    <Dialog v-model:visible="isCreatingDialogOpen" :dismissableMask="true" :style="{ width: `550px` }" :modal="true"
        class="headless-ui-shadow border border-solid border-[#c3c3c3]"
        :pt="{ pcCloseButton: { class: `bg-gray-400` } }"
        :closeButtonProps="{ class: `!bg-gray-300 !border-gray-300 !w-[2rem] !h-[2rem] !hover:bg-gray-400 !hover:border-gray-400` }">
        <template #closeicon>
            <Icon icon="fa-solid:times" />
        </template>
        <template #header>
            <div class="title font-bold text-lg">Create form</div>
            <div class="icon absolute top-0 left-[50%] translate-x-[-50%] translate-y-[-50%]">
                <div class="wrapper p-3 rounded-full bg-[var(--default-blue)] flex st-shadow">
                    <Icon icon="fa-solid:plus" height="none"
                        :style="{ width: '24px', height: '24px', color: `white` }" />
                </div>
            </div>
        </template>
        <template #default>
            <DynamicForm :fieldList="creatingDialogFields"
                :dynamicFormLayoutAttrs="{ class: `grid grid-cols-2 gap-1 md-grid-cols-2 md:gap-1` }">
                <template #btn-submit>
                    <Button label="Submit" type="submit" class="mt-3 w-full">Create</Button>
                </template>
            </DynamicForm>
        </template>
    </Dialog>

    <!-- updating dialog phrase -->
    <Dialog v-model:visible="isUpdatingDialogOpen" :dismissableMask="true" :style="{ width: `550px` }" :modal="true"
        class="headless-ui-shadow border border-solid border-[#c3c3c3]"
        :pt="{ pcCloseButton: { class: `bg-gray-400` } }"
        :closeButtonProps="{ class: `!bg-gray-300 !border-gray-300 !w-[2rem] !h-[2rem] !hover:bg-gray-400 !hover:border-gray-400` }">
        <template #closeicon>
            <Icon icon="fa-solid:times" />
        </template>
        <template #header>
            <div class="title font-bold text-lg">Update form</div>
            <div class="icon absolute top-0 left-[50%] translate-x-[-50%] translate-y-[-50%]">
                <div class="wrapper p-3 rounded-full bg-[var(--default-blue)] flex st-shadow">
                    <Icon icon="fa-solid:edit" height="none"
                        :style="{ width: '24px', height: '24px', color: `white` }" />
                </div>
            </div>
        </template>
        <template #default>
            <DynamicForm :fieldList="updatingDialogFields"
                :dynamicFormLayoutAttrs="{ class: `grid grid-cols-2 gap-1 md-grid-cols-2 md:gap-1` }">
                <template #btn-submit>
                    <Button label="Submit" type="submit" class="mt-3 w-full">Update</Button>
                </template>
            </DynamicForm>
        </template>
    </Dialog>

    <!-- handling delete confirm dialog -->
    <ConfirmDialog group="headless">
        <template #container="{ message, acceptCallback, rejectCallback }">
            <div class="flex flex-col items-center p-8 bg-surface-0 dark:bg-surface-900 rounded">
                <span class="font-bold text-2xl block mb-2 mt-6">{{ message.header }}</span>
                <p class="mb-0">{{ message.message }}</p>
                <div class="flex items-center gap-2 mt-6">
                    <Button label="Delete" @click="acceptCallback" severity="danger"></Button>
                    <Button label="Cancel" outlined @click="rejectCallback" severity="warn"></Button>
                </div>
            </div>
        </template>
    </ConfirmDialog>


    <div
        class="customized-scrollbar table-layout overflow-auto bg-white st-shadow border border-solid border-[#d8d8d8] rounded-md">
        <table class="customized-scrollbar table data-table min-w-full border-collapse overflow-auto whitespace-nowrap">
            <thead class="dynamic-table-thead bg-[#F2F4F7] st-shadow bg-white">
                <tr>
                    <th :colspan="100" class="bg-white border-solid">
                        <div class="table-tools flex justify-between">
                            <div class="panel-left flex gap-x-1">
                                <Button size="small" @click="isCreatingDialogOpen = !isCreatingDialogOpen">
                                    <Icon icon="fa-solid:plus"></Icon>
                                    <span>Add</span>
                                </Button>
                                <Button size="small" severity="warn">
                                    <Icon icon="fa-solid:file"></Icon>
                                    <span>Export</span>
                                </Button>
                                <Button size="small" severity="danger" v-if="canDeleteMultiple">
                                    <Icon icon="fa-solid:trash"></Icon>
                                    <span>Delete</span>
                                </Button>
                            </div>
                            <div class="panel-right flex gap-x-1">
                                <IconField class="mr-2">
                                    <InputIcon>
                                        <Icon icon="fa-solid:search" />
                                    </InputIcon>
                                    <InputText placeholder="Global search..." />
                                </IconField>
                                <Button size="small" severity="info" @click="filterDialogToggle">
                                    <Icon icon="fa-solid:filter"></Icon>
                                    <span>Filter</span>
                                </Button>
                                <Button size="small" severity="info" @click="sortDialogToggle">
                                    <Icon icon="fa-solid:sort"></Icon>
                                    <span>Sort</span>
                                </Button>
                            </div>
                        </div>
                    </th>
                </tr>
                <tr v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
                    <th v-for="header in headerGroup.headers" :key="header.id" class="" :class="[header.id]">
                        <FlexRender v-if="!header.isPlaceholder" :render="header.column.columnDef.header"
                            :props="header.getContext()" />
                    </th>
                    <th class="actions">
                        Actions
                    </th>
                </tr>
            </thead>
            <tbody class="dynamic-table-tbody">
                <template v-for="(row, index) in table.getRowModel().rows" :key="row.id">
                    <tr :class="{ 'bg-[rgba(0,35,171,0.07)]': row.getIsSelected() || menuIndexFocused === index }">

                        <td v-for="cell in row.getVisibleCells()" :key="cell.id"
                            class="border-solid border-b border-[#d8d8d8]" :class="[cell.column.id]">
                            <div>
                                <template v-if="cell.getContext().getValue()">
                                    <Tooltip :content="cell.getContext().getValue() as string" theme="customized">
                                        <span class="overflow-hidden text-ellipsis">
                                            <FlexRender :render="cell.column.columnDef.cell"
                                                :props="cell.getContext()" />
                                        </span>
                                    </Tooltip>
                                </template>
                                <template v-else>
                                    <span class="overflow-hidden text-ellipsis">
                                        <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
                                    </span>
                                </template>
                            </div>


                        </td>
                        <td class="border-solid border-b border-[#d8d8d8] actions">
                            <div class="card flex justify-center">
                                <button type="button" @click="toggle($event, index)" aria-haspopup="true"
                                    aria-controls="overlay_menu"
                                    class="flex rounded bg-gray-400 text-white p-1.5 transition-[background-color] hover:bg-gray-500">
                                    <Icon icon="fa-solid:ellipsis-v" />
                                </button>
                                <Menu ref="menu" id="overlay_menu" :model="items" :popup="true"
                                    @hide="menuIndexFocused = null"
                                    :pt="{ submenuLabel: { class: `!p-0` }, list: { class: `!p-[12px]` } }">
                                    <template #submenulabel="{ item }">
                                        <span class="font-medium block">{{ item.label }}</span>
                                    </template>
                                    <template #item="{ item, props }">
                                        <button
                                            class="flex items-center w-full transition-[background-color] hover:bg-gray-400 hover:text-white rounded"
                                            v-bind="props.action" @click="handlingAction(item.action)">
                                            <Icon :icon="item.icon" />
                                            <span>{{ item.label }}</span>
                                        </button>
                                    </template>
                                </Menu>
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td colspan="100" class="!h-0 !p-0">
                            <Transition name="child-table">
                                <div v-if="row.getIsExpanded()">
                                    <div class="p-5">
                                        <table class="st-shadow rounded">
                                            <thead>
                                                <tr>
                                                    <th>No</th>
                                                    <th>Name</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr>
                                                    <td>test</td>
                                                    <td>test</td>
                                                </tr>
                                                <tr>
                                                    <td>test</td>
                                                    <td>test</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </Transition>
                        </td>
                    </tr>
                </template>

            </tbody>
            <tfoot>
                <tr>
                    <td colspan="100">
                        <div class="card flex">
                            <div class="flex items-center">Display 1-{{ selectedPageNumber }} of total {{ totalCount }}
                                rows
                            </div>
                            <div class="flex justify-end grow">
                                <EllipsisPagination :currentPage @on-page-change="handleOnCurrentPageChange"
                                    :totalPages="Math.ceil(100 / 10)" />
                            </div>
                            <div class="flex justify-end grow">
                                <Select v-model="selectedPageNumber" :options="pageNumbers" style="width: 80px;"
                                    optionLabel="name" optionValue="code" placehoder="page"
                                    :labelStyle="{ overflow: 'unset' }" />
                            </div>
                        </div>
                    </td>
                </tr>
            </tfoot>
        </table>
    </div>
</template>

<style scoped>
.data-table {
    width: 100%;
    position: relative;
}

.data-table>thead {
    position: sticky;
    top: 0;
    z-index: 50;
}

.data-table thead {
    background-color: #E6E6E6;
    font-weight: 500;
    width: 100%;
}

.data-table tfoot {
    box-shadow: rgba(50, 50, 93, 0.25) 0px -2px 1px -1px, rgba(0, 0, 0, 0.3) 0px -1px 1px -1px;
    position: sticky;
    bottom: 0;
    background-color: white;
    z-index: 50;
    font-weight: 500;
}

th,
td {
    vertical-align: middle;
    text-align: left;
    height: 50px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}

th:not(:first-child),
td:not(:first-child) {
    padding-left: 1.5rem;
    padding-right: 1.5rem;
    padding-top: 0.75rem;
    padding-bottom: 0.75rem;
    text-align: left;
}

th:first-of-type,
td:first-of-type {
    padding-left: 1rem;
    padding-right: 1rem;
    padding-top: 0.75rem;
    padding-bottom: 0.75rem;
}

.table>thead>tr>th:first-of-type,
.table>tbody>tr>td:first-of-type {
    min-width: 0.5%;
}

.table>thead>tr>th:first-of-type,
.table>tbody>tr>td:first-of-type {
    padding-left: 1rem;
    padding-right: 1rem;
    padding-top: 0.75rem;
    padding-bottom: 0.75rem;
}

.shadow-inner-top {
    box-shadow: inset 0 2px 8px -3px rgba(96, 96, 96, 0.5);
}

.table>thead>tr>th {
    vertical-align: middle;
}

.table>tbody>tr>td {
    vertical-align: middle;
}

.table th.update,
th.expand,
th.actions,
th.select,
th.delete,
th.check {
    text-align: center !important;
}

.table td.update,
td.expand,
td.actions,
th.select,
td.delete,
td.check {
    padding: 0 1rem !important;
    text-align: center !important;
    width: 0.5%;
    min-width: 0.5%;
}

.child-table-enter-active,
.child-table-leave-active {
    transition: all 0.5s ease;
    max-height: 500px;
}

.child-table-enter-from,
.child-table-leave-to {
    transition: all 0.5s ease;
    opacity: 0;
    max-height: 0px;
}
</style>