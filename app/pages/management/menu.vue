<script setup lang="tsx">
import Null from "@/components/feature/Null.vue";
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { Icon } from "@iconify/vue";
import { apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
import message from "@/constants/message.constant";
import dayjs from "@/helpers/dayjs.helper";
import type Menu from "@/interfaces/models/menu.model";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import { createdMenuSchema, updatedMenuSchema } from "@/schemas/menu.schema";
import type DataTableFilter from "@/types/dataTableFilter";
import type { DynamicField } from "@/types/field";
import { removeObjectKeysWithFalsyValues } from "@/utils/object";
import { createColumnHelper } from "@tanstack/vue-table";
import Checkbox from "primevue/checkbox";
import qs from "qs";
import { compile, h } from "vue";
import Breadcrumb from "~/components/Breadcrumb.vue";
import PreLoad from "~/components/PreLoad.vue";
import type Permission from "~/interfaces/models/permission.model";
import { useSideBarStore } from "~/store/sidebar";
import { RoleSystem } from "~/interfaces/models/role.model";
import { usePreAuthStore } from "~/store/preAuth";
import { useFeatureStore } from "~/store/feature";

const sideBarStore = useSideBarStore();

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const preAuth = storeToRefs(preAuthStore);


const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const dataTableFilters = ref<DataTableFilter>({
    limit: 10,
});

const rowStatus = ref<RowStatus>("idle");

const globalSearch = ref("");

const totalCountMenus = ref("");
const numberOfRowPerPage = ref(10);

const {
    data: menuData,
    status,
    refresh: menuRefresh,
} = useAsyncData(`menus:${dataTableFilters.value}`, () =>
    $ppFetch<Response<Menu[]>>(apiPath.menu.getAll, {
        query: dataTableFilters.value,
        onRequest() {
            rowStatus.value = "loading";
        },
        onResponse(context: any) {
            const xTotalLength = context.response.headers.get("X-total-length");
            totalCountMenus.value = xTotalLength !== "0" ? xTotalLength || "" : "";
            if (totalCountMenus.value) {
                rowStatus.value = "found";
            } else {
                rowStatus.value = "not found";
            }
        },
        onResponseError() {
            rowStatus.value = "not found";
        },
        onRefresh() {
            menuRefresh();
        },
    }),
);

watch(dataTableFilters, () => {
    menuRefresh();
});

const { data: menuSelectors, refresh: menuSelectorRefresh } = useAsyncData(`menuSelectors`, () =>
    $ppFetch<Response<Menu[]>>(apiPath.menu.selector, {
        ignoreResponseError: true,
        method: "get",
    }),
);

const { data: permissionSelectors } = useAsyncData(`permissionSelectors`, () =>
    $ppFetch<Response<Permission[]>>(apiPath.permission.selector, {
        ignoreResponseError: true,
        method: "get",
    }),
);

const currentPage = ref(1);

const data = computed(() => {
    const result = (menuData.value?.data || []).map((value, index) => ({
        no: dataTableFilters.value.limit ? (index + 1 + (currentPage.value - 1) * dataTableFilters.value.limit).toString() : (index + 1).toString(),
        readable_created_at: dayjs.utc(value.created_at).tz().format(dateStr.dateTime),
        readable_updated_at: dayjs.utc(value.updated_at).tz().format(dateStr.dateTime),
        ...value,
    }));
    return result;
});

const columnHelper = createColumnHelper<Menu>();

const expandColumn = columnHelper.accessor("expand", {
    enableResizing: false,
    header: ({ table }) => {
        return (
            <button
                onClick={table.getToggleAllRowsExpandedHandler()}
                class={{ "flex items-center": true }}
            >
                <Icon
                    icon={"fa-solid:angle-right"}
                    class={{ "rotate-90": table.getIsAllRowsExpanded(), "flex items-center": true }}
                />
            </button>
        );
    },
    cell: ({ row }) => {
        return (
            <button onClick={row.getToggleExpandedHandler()} class={{ "flex items-center": true }}>
                <Icon
                    icon={"fa-solid:angle-right"}
                    class={{ "rotate-90": row.getIsExpanded(), "flex items-center": true }}
                />
            </button>
        );
    },
    footer: (props) => props.column.id,
});

const selectColumn = columnHelper.accessor("select", {
    enableResizing: false,
    header: ({ table }: { table: any }) => {
        return h(Checkbox, {
            binary: true,
            modelValue: table.getIsAllRowsSelected(),
            indeterminate: table.getIsSomeRowsSelected(),
            onChange: table.getToggleAllRowsSelectedHandler(),
        });
    },
    cell: ({ row }) => {
        return h(Checkbox, {
            binary: true,
            modelValue: row.getIsSelected(),
            onChange: row.getToggleSelectedHandler(),
        });
    },
    footer: (props) => props.column.id,
});

const mainColumns = [
    columnHelper.accessor("no", {
        enableResizing: false,
        id: "no",
        cell: (info) => info.getValue(),
        header: () => "No",
        footer: (props) => props.column.id,
    }),
    columnHelper.accessor("title", {
        id: "title",
        cell: (info) => info.getValue(),
        header: () => "Title",
        footer: (props) => props.column.id,
    }),
    columnHelper.accessor("url", {
        id: "url",
        cell: (info) => info.getValue() || h(Null),
        header: () => "Url",
        footer: (props) => props.column.id,
    }),
    columnHelper.accessor("icon", {
        id: "icon",
        cell: (info) => info.getValue() || h(Null),
        header: () => "Icon",
        footer: (props) => props.column.id,
    }),
    columnHelper.accessor("order_number", {
        id: "order_number",
        cell: (info) => info.getValue() || h(Null),
        header: () => "Order number",
        footer: (props) => props.column.id,
    }),
    columnHelper.accessor("readable_created_at", {
        id: "readable_created_at",
        cell: (info) => info.getValue(),
        header: () => "Created at",
        footer: (props) => props.column.id,
    }),
    columnHelper.accessor("readable_updated_at", {
        id: "readable_updated_at",
        cell: (info) => info.getValue(),
        header: () => "Updated at",
        footer: (props) => props.column.id,
    }),
];

const menuColumns = ref([...mainColumns]);

watch(rowStatus, () => {
    menuColumns.value = [
        ...(rowStatus.value === "found" ? [expandColumn] : []),
        ...(rowStatus.value === "found" ? [selectColumn] : []),
        ...mainColumns,
    ];
});

const titleFieldFilter = ref<DynamicField>({
    name: "filter_like_by_title",
    type: "string",
    label: "Title",
    value: "",
    inputAttributes: {
        placeholder: "Name",
        class: "h-[40px]",
    },
});

const urlFieldFilter = ref<DynamicField>({
    name: "filter_like_by_url",
    type: "string",
    label: "Url",
    value: "",
    inputAttributes: {
        placeholder: "Url",
        class: "h-[40px]",
    },
});

const iconFieldFilter = ref<DynamicField>({
    name: "filter_like_by_icon",
    type: "string",
    label: "Icon",
    value: "",
    inputAttributes: {
        placeholder: "Icon",
        class: "h-[40px]",
    },
});

const orderNumberFieldFilter = ref<DynamicField>({
    name: "filter_like_by_order_number",
    type: "string",
    label: "Order number",
    value: 0,
    inputAttributes: {
        placeholder: "Order number",
        class: "h-[40px]",
    },
});

const createdAtBetweenFieldFilter = ref<DynamicField>({
    name: "filter_date_time_between_by_created_at",
    type: "date",
    label: "Created at",
    value: "",
    fieldControllerAttributes: {
        class: "col-span-full",
    },
    inputAttributes: {
        showTime: true,
        selectionMode: "range",
        placeholder: "Created at (between)",
        class: "h-[40px]",
    },
});

const updatedAtBetweenFieldFilter = ref<DynamicField>({
    name: "filter_date_time_between_by_updated_at",
    type: "date",
    label: "Updated at",
    value: "",
    fieldControllerAttributes: {
        class: "col-span-full",
    },
    inputAttributes: {
        showTime: true,
        selectionMode: "range",
        placeholder: "Updated at (between)",
        class: "h-[40px]",
    },
});

const titleFieldSort = ref<DynamicField>({
    name: "sort_by_title",
    type: "sort",
    label: "Title",
    value: "",
});

const urlFieldSort = ref<DynamicField>({
    name: "sort_by_url",
    type: "sort",
    label: "Url",
    value: "",
});

const iconFieldSort = ref<DynamicField>({
    name: "sort_by_icon",
    type: "sort",
    label: "Icon",
    value: "",
});

const orderNumberFieldSort = ref<DynamicField>({
    name: "sort_by_order_number",
    type: "sort",
    label: "Order number",
    value: "",
});

const createdAtFieldSort = ref<DynamicField>({
    name: "sort_by_created_at",
    type: "sort",
    label: "created_at",
    value: "",
});

const updatedAtFieldSort = ref<DynamicField>({
    name: "sort_by_updated_at",
    type: "sort",
    label: "updated_at",
    value: "",
});

function handleFieldFilterChange(e: any) {
    switch (e.name) {
        case "filter_like_by_title":
            {
                titleFieldFilter.value.value = e.value;
            }
            break;
        case "filter_like_by_url":
            {
                urlFieldFilter.value.value = e.value;
            }
            break;
        case "filter_like_by_icon":
            {
                iconFieldFilter.value.value = e.value;
            }
            break;
        case "filter_like_by_order_number":
            {
                orderNumberFieldFilter.value.value = e.value;
            }
            break;
        case "filter_date_time_between_by_created_at":
            {
                createdAtBetweenFieldFilter.value.value = e.value;
            }
            break;
        case "filter_date_time_between_by_updated_at":
            {
                updatedAtBetweenFieldFilter.value.value = e.value;
            }
            break;
    }
}

function handleGlobalSearchSubmit() {
    const dataTableFiltersCurrent = {
        ...dataTableFilters.value,
        filter_global: globalSearch.value,
    } as any;

    if (currentPage.value > 1) {
        delete dataTableFiltersCurrent["offset"];
        currentPage.value = 1;
    }

    dataTableFilters.value = removeObjectKeysWithFalsyValues(dataTableFiltersCurrent);
}

function handleFieldSortChange(e: any) {
    switch (e.name) {
        case "sort_by_title":
            {
                titleFieldSort.value.value = e.value;
            }
            break;
        case "sort_by_url":
            {
                urlFieldSort.value.value = e.value;
            }
            break;
        case "sort_by_icon":
            {
                iconFieldSort.value.value = e.value;
            }
            break;
        case "sort_by_order_number":
            {
                iconFieldSort.value.value = e.value;
            }
            break;
        case "sort_by_created_at":
            {
                createdAtFieldSort.value.value = e.value;
            }
            break;
        case "sort_by_updated_at":
            {
                updatedAtFieldSort.value.value = e.value;
            }
            break;
    }
}

function handleFilterSubmit(e: any) {
    const createdAtBetween =
        e.filter_date_time_between_by_created_at &&
            e.filter_date_time_between_by_created_at.length === 2
            ? [
                dayjs
                    .utc(e.filter_date_time_between_by_created_at[0])
                    .second(0)
                    .format(dateStr.dbDatetime),
                dayjs
                    .utc(e.filter_date_time_between_by_created_at[1])
                    .second(59)
                    .format(dateStr.dbDatetime),
            ].join(", ")
            : "";

    const updatedAtBetween =
        e.filter_date_time_between_by_updated_at &&
            e.filter_date_time_between_by_updated_at.length === 2
            ? [
                dayjs
                    .utc(e.filter_date_time_between_by_updated_at[0])
                    .second(0)
                    .format(dateStr.dbDatetime),
                dayjs
                    .utc(e.filter_date_time_between_by_updated_at[1])
                    .second(59)
                    .format(dateStr.dbDatetime),
            ].join(", ")
            : "";

    const dataTableFiltersCurrent = {
        ...dataTableFilters.value,
        ...e,
        ...(createdAtBetween && {
            filter_date_time_between_by_created_at: createdAtBetween,
        }),
        ...(updatedAtBetween && {
            filter_date_time_between_by_updated_at: updatedAtBetween,
        }),
    };

    if (currentPage.value > 1) {
        delete dataTableFiltersCurrent["offset"];
        currentPage.value = 1;
    }

    dataTableFilters.value = removeObjectKeysWithFalsyValues(dataTableFiltersCurrent) as any;
}

function handleSortSubmit(e: any) {
    dataTableFilters.value = removeObjectKeysWithFalsyValues({
        ...dataTableFilters.value,
        ...e,
    }) as any;
}

function handleResetFilters(e: any) {
    titleFieldFilter.value.value = "";
    urlFieldFilter.value.value = "";
    iconFieldFilter.value.value = "";
    orderNumberFieldFilter.value.value = 0;
    createdAtBetweenFieldFilter.value.value = "";
    updatedAtBetweenFieldFilter.value.value = "";

    titleFieldSort.value.value = "";
    urlFieldSort.value.value = "";
    iconFieldSort.value.value = "";
    orderNumberFieldSort.value.value = "";
    createdAtFieldSort.value.value = "";
    updatedAtFieldSort.value.value = "";

    globalSearch.value = "";

    dataTableFilters.value = {
        limit: 10,
    };
}

function handlePageSelectionChange(e: any) {
    const dataTableFiltersCurrent = {
        ...dataTableFilters.value,
        limit: e,
    } as any;

    if (currentPage.value > 1) {
        delete dataTableFiltersCurrent["offset"];
        currentPage.value = 1;
    }

    if (e === "ALL") {
        delete dataTableFiltersCurrent["limit"];
    }

    numberOfRowPerPage.value = e === "ALL" ? parseInt(totalCountMenus.value) : e;
    dataTableFilters.value = removeObjectKeysWithFalsyValues(dataTableFiltersCurrent);
}

function handlePaginationChange(e: any) {
    dataTableFilters.value = removeObjectKeysWithFalsyValues({
        ...dataTableFilters.value,
        offset: (e - 1) * numberOfRowPerPage.value,
    }) as any;
    currentPage.value = e;
}

const isCreatedDialogOpen = ref(false);
const isUpdatedDialogOpen = ref(false);

const titleCreatedField = ref<DynamicField>({
    name: "title",
    type: "string",
    label: "Title",
    value: "",
    inputAttributes: {
        placeholder: "Title",
        class: "h-[40px]",
    },
});

const urlCreatedField = ref<DynamicField>({
    name: "url",
    type: "string",
    label: "Url",
    value: "",
    inputAttributes: {
        placeholder: "Url",
        class: "h-[40px]",
    },
});

const iconCreatedField = ref<DynamicField>({
    name: "icon",
    type: "string",
    label: "Icon",
    value: "",
    inputAttributes: {
        placeholder: "Icon",
        class: "h-[40px]",
    },
});

const orderNumberCreatedField = ref<DynamicField>({
    name: "order_number",
    type: "number",
    label: "Order number",
    value: 0,
    inputAttributes: {
        minFractionDigits: 0,
        maxFractionDigits: 0,
        placeholder: "Order number",
        class: "h-[40px]",
    },
});

const parentMenuCreatedField = ref<DynamicField>({
    name: "parent_menu",
    type: "selector",
    label: "Parent menu",
    value: "",
    options: [],
    inputAttributes: {
        appendToBody: true,
        placeholder: "Parent menu",
        label: "title",
        class: "h-[40px]",
    },
});

const subMenusCreatedField = ref<DynamicField>({
    name: "sub_menus",
    type: "selector",
    label: "Sub menus",
    value: "",
    options: [],
    inputAttributes: {
        multiple: true,
        appendToBody: true,
        placeholder: "Sub menus",
        label: "title",
        class: "h-[40px]",
    },
});

const permissionCreatedField = ref<DynamicField>({
    name: "permission",
    type: "selector",
    label: "Permission",
    value: "",
    options: [],
    fieldControllerAttributes: {
        class: "col-span-full",
    },
    inputAttributes: {
        appendToBody: true,
        placeholder: "Permission",
        label: "name",
        class: "h-[40px]",
    },
});

const idActiveUpdated = ref();

const titleUpdatedField = ref<DynamicField>({
    name: "title",
    type: "string",
    label: "Title",
    value: "",
    inputAttributes: {
        placeholder: "Title",
        class: "h-[40px]",
    },
});

const urlUpdatedField = ref<DynamicField>({
    name: "url",
    type: "string",
    label: "Url",
    value: "",
    canBeNull: true,
    isNull: false,
    inputAttributes: {
        placeholder: "Url",
        class: "h-[40px]",
    },
});

const iconUpdatedField = ref<DynamicField>({
    name: "icon",
    type: "string",
    label: "Icon",
    value: "",
    canBeNull: true,
    isNull: false,
    inputAttributes: {
        placeholder: "Icon",
        class: "h-[40px]",
    },
});

const orderNumberUpdatedField = ref<DynamicField>({
    name: "order_number",
    type: "number",
    label: "Order number",
    value: 0,
    inputAttributes: {
        minFractionDigits: 0,
        maxFractionDigits: 0,
        placeholder: "Order number",
        class: "h-[40px]",
    },
});

const parentMenuUpdatedField = ref<DynamicField>({
    name: "parent_menu",
    type: "selector",
    label: "Parent menu",
    value: "",
    canBeNull: true,
    isNull: false,
    options: [],
    inputAttributes: {
        appendToBody: true,
        placeholder: "Parent menu",
        label: "title",
        class: "h-[40px]",
    },
});

const subMenusUpdatedField = ref<DynamicField>({
    name: "sub_menus",
    type: "selector",
    label: "Sub menus",
    value: "",
    canBeNull: true,
    isNull: false,
    options: [],
    inputAttributes: {
        multiple: true,
        appendToBody: true,
        placeholder: "Sub menus",
        label: "title",
        class: "h-[40px]",
    },
});

const permissionUpdatedField = ref<DynamicField>({
    name: "permission",
    type: "selector",
    label: "Permission",
    value: "",
    canBeNull: true,
    isNull: false,
    options: [],
    fieldControllerAttributes: {
        class: "col-span-full",
    },
    inputAttributes: {
        appendToBody: true,
        placeholder: "Permission",
        label: "name",
        class: "h-[40px]",
    },
});

function handleCreatedFormFieldsChange(e: any) {
    switch (e.name) {
        case "title":
            {
                titleCreatedField.value.value = e.value;
            }
            break;
        case "url":
            {
                urlCreatedField.value.value = e.value;
            }
            break;
        case "icon":
            {
                iconCreatedField.value.value = e.value;
            }
            break;
        case "order_number":
            {
                orderNumberCreatedField.value.value = e.value;
            }
            break;
        case "parent_menu":
            {
                parentMenuCreatedField.value.value = e.value;
            }
            break;
        case "sub_menus":
            {
                subMenusCreatedField.value.value = e.value;
            }
            break;
        case "permission":
            {
                permissionCreatedField.value.value = e.value;
            }
            break;
    }
}

async function handleCreatedFormFieldsSubmit(e: any) {
    const resCreated = await $ppFetch<Response<any>>(apiPath.menu.createOne, {
        ignoreResponseError: true,
        method: "post",
        body: {
            title: e.title,
            url: e.url,
            icon: e.icon,
            order_number: e.order_number,
            ...(e.parent_menu.id && {
                parent_menu_id: e.parent_menu.id,
            }),
            ...(e.sub_menus && {
                sub_menu_ids: e.sub_menus.map((sub_menu: any) => sub_menu.id),
            }),
            ...(e.permission && {
                permission_id: e.permission.id,
            }),
        },
    });

    if (!resCreated.errors) {
        addToast(message.created, "success");
        isCreatedDialogOpen.value = false;
        const dataTableFiltersCurrent = dataTableFilters.value;
        if (currentPage.value > 1) {
            delete dataTableFiltersCurrent["offset"];
            currentPage.value = 1;
        }
        dataTableFilters.value = {
            ...dataTableFiltersCurrent,
        };
        menuSelectorRefresh();
        sideBarStore.fetchSideBar();
    } else {
        addToast(JSON.stringify(resCreated.errors), "error");
    }
}

function handleCreatedFormOnUpdatingData() {
    parentMenuCreatedField.value.options = menuSelectors.value?.data;
    subMenusCreatedField.value.options = menuSelectors.value?.data;
    permissionCreatedField.value.options = permissionSelectors.value?.data;
}

function handleCreatedFormOnHidden(e: any) {
    titleCreatedField.value.value = "";
    urlCreatedField.value.value = "";
    iconCreatedField.value.value = "";
    orderNumberCreatedField.value.value = 0;
    parentMenuCreatedField.value.value = "";
    subMenusCreatedField.value.value = "";
    parentMenuCreatedField.value.options = [];
    subMenusCreatedField.value.options = [];
    permissionCreatedField.value.value = "";
    permissionCreatedField.value.options = [];
}

function handleUpdatedFormFieldsChange(e: any) {
    switch (e.name) {
        case "title":
            {
                titleUpdatedField.value.value = e.value;
            }
            break;
        case "url":
            {
                urlUpdatedField.value.isNull = e.isNull;
                if (e.value !== undefined) {
                    urlUpdatedField.value.value = e.value;
                }
            }
            break;
        case "icon":
            {
                iconUpdatedField.value.isNull = e.isNull;
                if (e.value !== undefined) {
                    iconUpdatedField.value.value = e.value;
                }
            }
            break;
        case "order_number":
            {
                orderNumberUpdatedField.value.value = e.value;
            }
            break;
        case "parent_menu":
            {
                parentMenuUpdatedField.value.isNull = e.isNull;
                if (e.value !== undefined) {
                    console.log(e.value);
                    parentMenuUpdatedField.value.value = e.value;
                }
            }
            break;
        case "sub_menus":
            {
                subMenusUpdatedField.value.isNull = e.isNull;
                if (e.value !== undefined) {
                    subMenusUpdatedField.value.value = e.value;
                }
            }
            break;

        case "permission":
            {
                permissionUpdatedField.value.isNull = e.isNull;
                if (e.value !== undefined) {
                    permissionUpdatedField.value.value = e.value;
                }
            }
            break;
    }
}

async function handleUpdatedFormFieldsSubmit(e: any) {
    /* const menuGroups = data.value.find((value) => value.id === idActiveUpdated.value)?.groups; */
    const resUpdated = await $ppFetch<Response<any>>(
        apiPath.menu.updateOne + "/" + idActiveUpdated.value,
        {
            ignoreResponseError: true,
            method: "PUT",
            body: {
                title: e.title,
                url: e.url,
                icon: e.icon,
                order_number: e.order_number,
                ...(urlUpdatedField.value.isNull && {
                    clear_url: true,
                }),
                ...(iconUpdatedField.value.isNull && {
                    clear_icon: true,
                }),
                ...(parentMenuUpdatedField.value.isNull
                    ? {
                        clear_parent_menu: true,
                    }
                    : {
                        ...(e.parent_menu && {
                            parent_menu_id: e.parent_menu.id,
                        }),
                    }),
                ...(subMenusUpdatedField.value.isNull
                    ? {
                        clear_sub_menus: true,
                    }
                    : {
                        ...(e.sub_menus && {
                            sub_menu_ids: e.sub_menus.map((sub_menu: any) => sub_menu.id),
                        }),
                    }),
                ...(permissionUpdatedField.value.isNull
                    ? {
                        clear_permission: true,
                    }
                    : {
                        ...(e.permission && {
                            permission_id: e.permission.id,
                        }),
                    }),
            },
        },
    );

    if (!resUpdated.errors) {
        addToast(message.updated, "success");
        isUpdatedDialogOpen.value = false;

        dataTableFilters.value = {
            ...dataTableFilters.value,
        };
        menuSelectorRefresh();
        sideBarStore.fetchSideBar();
    } else {
        addToast(JSON.stringify(resUpdated.errors), "error");
    }
}

function handleUpdatedFormOnUpdatingData(e: any) {
    const parentMenu = {
        id: data.value[e]?.parent_menu?.id,
        title: data.value[e]?.parent_menu?.title,
    };
    const subMenus = filterArrayObjectByKey(
        menuSelectors.value?.data || [],
        data.value[e]?.sub_menus || [],
        "id",
    ).map((sub_menu) => ({ id: sub_menu.id, title: sub_menu.title }));

    const permission = permissionSelectors.value?.data.find(
        (selector) => selector.id === data.value[e]?.permission_id,
    );
    idActiveUpdated.value = data.value[e]?.id || "";
    titleUpdatedField.value.value = data.value[e]?.title || "";
    urlUpdatedField.value.value = data.value[e]?.url || "";
    iconUpdatedField.value.value = data.value[e]?.icon || "";
    orderNumberUpdatedField.value.value = data.value[e]?.order_number || 0;
    parentMenuUpdatedField.value.value = data.value[e]?.parent_menu?.id ? parentMenu : "";
    subMenusUpdatedField.value.value = subMenus.length > 0 ? subMenus : "";
    parentMenuUpdatedField.value.options = menuSelectors.value?.data || [];
    subMenusUpdatedField.value.options = menuSelectors.value?.data || [];
    permissionUpdatedField.value.value = permission || "";
    permissionUpdatedField.value.options = permissionSelectors.value?.data || [];
}

function handleUpdatedFormOnHidden(e: any) {
    idActiveUpdated.value = "";
    titleUpdatedField.value.value = "";
    urlUpdatedField.value.value = "";
    iconUpdatedField.value.value = "";
    orderNumberUpdatedField.value.value = 0;
    parentMenuUpdatedField.value.value = "";
    subMenusUpdatedField.value.value = "";
    parentMenuUpdatedField.value.options = [];
    subMenusUpdatedField.value.options = [];
    permissionUpdatedField.value.value = "";
    permissionUpdatedField.value.options = [];

    urlUpdatedField.value.isNull = false;
    iconUpdatedField.value.isNull = false;
    parentMenuUpdatedField.value.isNull = false;
    permissionUpdatedField.value.isNull = false;
    subMenusUpdatedField.value.isNull = false;
}

async function handleDeleteOne(index: number) {
    const res = await $ppFetch<Response<any>>(apiPath.menu.delete + "/" + data.value[index]?.id, {
        ignoreResponseError: true,
        method: "DELETE",
    });

    if (!res.errors) {
        addToast(message.deleted, "success");
        const dataTableFiltersCurrent = dataTableFilters.value;
        if (currentPage.value > 1) {
            delete dataTableFiltersCurrent["offset"];
        }
        dataTableFilters.value = {
            ...dataTableFiltersCurrent,
        };

        dataTableFilters.value = {
            ...dataTableFilters.value,
        };
        menuSelectorRefresh();
    } else {
        addToast(JSON.stringify(res.errors), "error");
    }
}

async function handleDeleteAll(indexes: number[]) {
    const ids = data.value.filter((_, index) => indexes.includes(index)).map((value) => value.id);
    const res = await $ppFetch<Response<any>>(
        apiPath.menu.delete +
        qs.stringify({ id: ids }, { arrayFormat: "repeat", addQueryPrefix: true }),
        {
            ignoreResponseError: true,
            method: "DELETE",
        },
    );

    if (!res.errors) {
        addToast(message.deleted, "success");
        const dataTableFiltersCurrent = dataTableFilters.value;
        if (currentPage.value > 1) {
            delete dataTableFiltersCurrent["offset"];
        }
        dataTableFilters.value = {
            ...dataTableFiltersCurrent,
        };

        dataTableFilters.value = {
            ...dataTableFilters.value,
        };
        menuSelectorRefresh();
    } else {
        addToast(JSON.stringify(res.errors), "error");
    }
}

function handleExportXlsxTableData() {
    exportTableToExcelFromJson(data.value)
}

const isRoleAllowed = computed(() => hasAtLeastOnePermissionOrRole([RoleSystem.SUPERADMIN], preAuth.activeUser.value?.role_names || []));

const breadcrumbList = ref(
    generateBreadcrumb([
        { name: "home", url: "/management/home", onlyIcon: "ic:baseline-home" },
        { name: "menus", url: "/management/menus" },
    ]),
);



</script>
<template>
    <PreLoad>
        <NoPermissionAllowed v-if="!isRoleAllowed && !featureStore.globalLoading" />
        <template v-else>
            <div class="management-breadcrumb mb-4">
                <Breadcrumb :breadcrumbList />
            </div>
            <DataTable id="menu-management" create-form-title="Create menu" update-form-title="Update menu" :rows="data"
                :rowStatus :childTables="[
                    { title: 'Permission', accessor: 'permission', type: 'object', columns: ['name'] },
                    { title: 'Parent menu', accessor: 'parent_menu', type: 'object', columns: ['title'] },
                    { title: 'Sub menus', accessor: 'sub_menus', type: 'array', columns: ['title'] },
                ]" :columns="menuColumns" :totalCount="totalCountMenus" v-model:globalSearch="globalSearch"
                @globalSearchSubmit="handleGlobalSearchSubmit" :fieldsFilter="[
                    titleFieldFilter,
                    urlFieldFilter,
                    iconFieldFilter,
                    orderNumberFieldFilter,
                    createdAtBetweenFieldFilter,
                    updatedAtBetweenFieldFilter,
                ]" :fieldsSort="[
                    titleFieldSort,
                    urlFieldSort,
                    iconFieldSort,
                    orderNumberFieldSort,
                    createdAtFieldSort,
                    updatedAtFieldSort,
                ]" :numberOfRowPerPage :currentPage v-model:isCreatedDialogOpen="isCreatedDialogOpen"
                v-model:isUpdatedDialogOpen="isUpdatedDialogOpen" :createdFormFields="[
                    titleCreatedField,
                    urlCreatedField,
                    iconCreatedField,
                    orderNumberCreatedField,
                    parentMenuCreatedField,
                    subMenusCreatedField,
                    permissionCreatedField,
                ]" :updatedFormFields="[
                    titleUpdatedField,
                    urlUpdatedField,
                    iconUpdatedField,
                    orderNumberUpdatedField,
                    parentMenuUpdatedField,
                    subMenusUpdatedField,
                    permissionUpdatedField,
                ]" :createdFormSchema="createdMenuSchema" :updatedFormSchema="updatedMenuSchema"
                @exportXlsxTableData="handleExportXlsxTableData"
                @createdFormOnUpdatingData="handleCreatedFormOnUpdatingData"
                @createdFormFieldsChange="handleCreatedFormFieldsChange"
                @createdFormFieldsSubmit="handleCreatedFormFieldsSubmit"
                @createdFormOnHidden="handleCreatedFormOnHidden"
                @updatedFormFieldsChange="handleUpdatedFormFieldsChange"
                @updatedFormFieldsSubmit="handleUpdatedFormFieldsSubmit"
                @updatedFormOnHidden="handleUpdatedFormOnHidden"
                @updatedFormOnUpdatingData="handleUpdatedFormOnUpdatingData" @deleteAll="handleDeleteAll"
                @deleteOne="handleDeleteOne" @pageSelectionChange="handlePageSelectionChange"
                @paginationChange="handlePaginationChange" @fieldFilterChange="handleFieldFilterChange"
                @resetFilters="handleResetFilters" @filterSubmit="handleFilterSubmit"
                @fieldSortChange="handleFieldSortChange" @sortSubmit="handleSortSubmit" />
        </template>
    </PreLoad>
</template>
