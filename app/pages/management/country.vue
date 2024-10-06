<script setup lang="tsx">
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { Icon } from "@iconify/vue";
import { createColumnHelper } from "@tanstack/vue-table";
import Checkbox from "primevue/checkbox";
import Image from "primevue/image";
import qs from "qs";
import { h } from "vue";
import Null from "~/components/feature/Null.vue";
import { apiBaseUrl, apiPath } from "~/constants/api.constant";
import { dateStr } from "~/constants/feature.constant";
import message from "~/constants/message.constant";
import dayjs from "~/helpers/dayjs.helper";
import type Country from "~/interfaces/models/country.model";
import type Response from "~/interfaces/models/response.model";
import { useToast } from "~/lib/toast/useToast";
import { createdCountrySchema, updatedCountrySchema } from "~/schemas/country.schema";
import type DataTableFilter from "~/types/dataTableFilter";
import type { DynamicField } from "~/types/field";

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const dataTableFilters = ref<DataTableFilter>({
  limit: 10,
});

const rowStatus = ref<RowStatus>("idle");

const globalSearch = ref("");

const totalCountCountries = ref("");
const numberOfRowPerPage = ref(10);
const {
  data: countryData,
  status,
  refresh: countryRefresh,
} = await useAsyncData(`data:${dataTableFilters.value}`, () =>
  $ppFetch<Response<Country[]>>(apiPath.country.getAll, {
    query: dataTableFilters.value,
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context: any) {
      const xTotalLength = context.response.headers.get("X-total-length");
      totalCountCountries.value = xTotalLength !== "0" ? xTotalLength || "" : "";
    },
  }),
);

watch(dataTableFilters, () => {
  countryRefresh();
});

const currentPage = ref(1);

const data = computed(() => {
  const result = (countryData.value?.data || []).map((value, index) => ({
    no: (index + 1).toString(),
    readable_created_at: dayjs.utc(value.created_at).tz().format(dateStr.dateTime),
    readable_updated_at: dayjs.utc(value.updated_at).tz().format(dateStr.dateTime),
    ...value,
  }));
  if (result.length > 0) {
    rowStatus.value = "found";
  } else {
    rowStatus.value = "not found";
  }
  return result;
});

const columnHelper = createColumnHelper<Country>();

const selectColumn = columnHelper.accessor("select", {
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
    id: "no",
    cell: (info) => info.getValue(),
    header: () => "No",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("name", {
    id: "name",
    cell: (info) => info.getValue(),
    header: () => "Name",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("code", {
    id: "code",
    cell: (info) => info.getValue(),
    header: () => "Code",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("capital", {
    id: "capital",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Capital",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("official_language", {
    id: "official_language",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Official language",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("currency", {
    id: "currency",
    cell: (info) => info.getValue(),
    header: () => "Currency",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("flag_image_path", {
    id: "flag_image_path",
    cell: (info) =>
      info.getValue()
        ? h(Image, {
            src: apiBaseUrl + "/images/country-flag-images?q=compressed_" + info.getValue(),
            preview: true,
            imageClass: "flex justify-center items-center",
            width: 40,
          })
        : h(Null),
    header: () => "Flag image",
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

const countryColumns = ref([...mainColumns]);

watch(rowStatus, () => {
  countryColumns.value = [...(rowStatus.value === "found" ? [selectColumn] : []), ...mainColumns];
});

const nameFieldFilter = ref<DynamicField>({
  name: "filter_like_by_name",
  type: "string",
  label: "Name",
  value: "",
  inputAttributes: {
    placeholder: "Name",
    class: "h-[40px]",
  },
});

const codeFieldFilter = ref<DynamicField>({
  name: "filter_like_by_code",
  type: "string",
  label: "Code",
  value: "",
  inputAttributes: {
    placeholder: "Code",
    class: "h-[40px]",
  },
});

const capitalFieldFilter = ref<DynamicField>({
  name: "filter_like_by_capital",
  type: "string",
  label: "Capital",
  value: "",
  inputAttributes: {
    placeholder: "Capital",
    class: "h-[40px]",
  },
});

const officialLanguageFieldFilter = ref<DynamicField>({
  name: "filter_like_by_official_language",
  type: "string",
  label: "Official language",
  value: "",
  inputAttributes: {
    placeholder: "Official language",
    class: "h-[40px]",
  },
});

const currencyFieldFilter = ref<DynamicField>({
  name: "filter_like_by_currency",
  type: "string",
  label: "Currency",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Currency",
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

const nameFieldSort = ref<DynamicField>({
  name: "sort_by_name",
  type: "sort",
  label: "Name",
  value: "",
});

const codeFieldSort = ref<DynamicField>({
  name: "sort_by_code",
  type: "sort",
  label: "Code",
  value: "",
});

const capitalFieldSort = ref<DynamicField>({
  name: "sort_by_capital",
  type: "sort",
  label: "Capital",
  value: "",
});

const officialLanguageFieldSort = ref<DynamicField>({
  name: "sort_by_official_language",
  type: "sort",
  label: "Official language",
  value: "",
});

const currencyFieldSort = ref<DynamicField>({
  name: "sort_by_currency",
  type: "sort",
  label: "Currency",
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
    case "filter_like_by_name":
      {
        nameFieldFilter.value.value = e.value;
      }
      break;
    case "filter_like_by_code":
      {
        codeFieldFilter.value.value = e.value;
      }
      break;
    case "filter_like_by_capital":
      {
        capitalFieldFilter.value.value = e.value;
      }
      break;
    case "filter_like_by_official_language":
      {
        officialLanguageFieldFilter.value.value = e.value;
      }
      break;
    case "filter_like_by_currency":
      {
        currencyFieldFilter.value.value = e.value;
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
    case "sort_by_name":
      {
        nameFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_code":
      {
        codeFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_capital":
      {
        capitalFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_official_language":
      {
        officialLanguageFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_currency":
      {
        currencyFieldSort.value.value = e.value;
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
  nameFieldFilter.value.value = "";
  codeFieldFilter.value.value = "";
  capitalFieldFilter.value.value = "";
  officialLanguageFieldFilter.value.value = "";
  currencyFieldFilter.value.value = "";
  createdAtBetweenFieldFilter.value.value = "";
  updatedAtBetweenFieldFilter.value.value = "";

  nameFieldSort.value.value = "";
  codeFieldSort.value.value = "";
  capitalFieldSort.value.value = "";
  officialLanguageFieldSort.value.value = "";
  currencyFieldSort.value.value = "";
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
  numberOfRowPerPage.value = e;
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

const nameCreatedField = ref<DynamicField>({
  name: "name",
  type: "string",
  label: "Name",
  value: "",
  inputAttributes: {
    placeholder: "Name",
    class: "h-[40px]",
  },
});

const codeCreatedField = ref<DynamicField>({
  name: "code",
  type: "string",
  label: "Code",
  value: "",
  inputAttributes: {
    placeholder: "Code",
    class: "h-[40px]",
  },
});

const capitalCreatedField = ref<DynamicField>({
  name: "capital",
  type: "string",
  label: "Capital",
  value: "",
  inputAttributes: {
    placeholder: "Capital",
    class: "h-[40px]",
  },
});

const officialLanguageCreatedField = ref<DynamicField>({
  name: "official-language",
  type: "string",
  label: "Official language",
  value: "",
  inputAttributes: {
    placeholder: "Official language",
    class: "h-[40px]",
  },
});

const currencyCreatedField = ref<DynamicField>({
  name: "currency",
  type: "string",
  label: "Currency",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Currency",
    class: "h-[40px]",
  },
});

const flagImageCreatedField = ref<DynamicField>({
  name: "country-flag-image",
  type: "image",
  label: "Flag image",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Flag image",
    class: "h-[40px]",
  },
});

const idActiveUpdated = ref();

const nameUpdatedField = ref<DynamicField>({
  name: "name",
  type: "string",
  label: "Name",
  value: "",
  inputAttributes: {
    placeholder: "Name",
    class: "h-[40px]",
  },
});

const codeUpdatedField = ref<DynamicField>({
  name: "code",
  type: "string",
  label: "Code",
  value: "",
  inputAttributes: {
    placeholder: "Code",
    class: "h-[40px]",
  },
});

const capitalUpdatedField = ref<DynamicField>({
  name: "capital",
  type: "string",
  label: "Capital",
  value: "",
  inputAttributes: {
    placeholder: "Capital",
    class: "h-[40px]",
  },
});

const officialLanguageUpdatedField = ref<DynamicField>({
  name: "official-language",
  type: "string",
  label: "Official language",
  value: "",
  inputAttributes: {
    placeholder: "Official language",
    class: "h-[40px]",
  },
});

const currencyUpdatedField = ref<DynamicField>({
  name: "currency",
  type: "string",
  label: "Currency",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Currency",
    class: "h-[40px]",
  },
});

const flagImageUpdatedField = ref<DynamicField>({
  name: "country-flag-image",
  type: "image",
  label: "Flag image",
  defaultValue: "",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Flag image",
    class: "h-[40px]",
  },
});

const deleteFlagImageUdatedField = ref<DynamicField>({
  name: "delete-flag-image",
  type: "checkbox",
  label: "Do you would like to delete the image?",
  value: false,
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    class: "h-[40px]",
  },
});

function handleCreatedFormFieldsChange(e: any) {
  switch (e.name) {
    case "name":
      {
        nameCreatedField.value.value = e.value;
      }
      break;
    case "code":
      {
        codeCreatedField.value.value = e.value;
      }
      break;
    case "capital":
      {
        capitalCreatedField.value.value = e.value;
      }
      break;
    case "official-language":
      {
        officialLanguageCreatedField.value.value = e.value;
      }
      break;
    case "currency":
      {
        currencyCreatedField.value.value = e.value;
      }
      break;
    case "country-flag-image":
      {
        flagImageCreatedField.value.value = e.value;
      }
      break;
  }
}

async function handleCreatedFormFieldsSubmit(e: any) {
  const resCreated = await $fetch<Response<any>>(apiPath.country.createOne, {
    ignoreResponseError: true,
    method: "post",
    body: {
      name: e.name,
      code: e.code,
      capital: e.capital || null,
      official_language: e["official-language"] || null,
      currency: e.currency,
    },
  });

  if (e["country-flag-image"]) {
    const formData = new FormData();
    formData.append("image", e["country-flag-image"]);
    const resUploaded = await $fetch<Response<any>>(
      apiPath.image.upload + "/upload/" + resCreated.data.id + "/country-flag-image",
      {
        ignoreResponseError: true,
        method: "post",
        body: formData,
      },
    );
    if (resUploaded.errors) {
      return addToast(JSON.stringify(resUploaded.errors), "error");
    }
  }

  if (!resCreated.errors) {
    addToast(message.created, "success");
    isCreatedDialogOpen.value = false;
    const dataTableFiltersCurrent = dataTableFilters.value;
    if (currentPage.value > 1) {
      delete dataTableFiltersCurrent["offset"];
    }
    dataTableFilters.value = {
      ...dataTableFiltersCurrent,
    };
  } else {
    addToast(JSON.stringify(resCreated.errors), "error");
  }
}

function handleCreatedFormOnHidden(e: any) {
  nameCreatedField.value.value = "";
  codeCreatedField.value.value = "";
  capitalCreatedField.value.value = "";
  officialLanguageCreatedField.value.value = "";
  currencyCreatedField.value.value = "";
  flagImageCreatedField.value.value = "";
}

function handleUpdatedFormFieldsChange(e: any) {
  switch (e.name) {
    case "name":
      {
        nameUpdatedField.value.value = e.value;
      }
      break;
    case "code":
      {
        codeUpdatedField.value.value = e.value;
      }
      break;
    case "capital":
      {
        capitalUpdatedField.value.value = e.value;
      }
      break;
    case "official-language":
      {
        officialLanguageUpdatedField.value.value = e.value;
      }
      break;
    case "currency":
      {
        currencyUpdatedField.value.value = e.value;
      }
      break;
    case "country-flag-image":
      {
        flagImageUpdatedField.value.value = e.value;
      }
      break;
    case "delete-flag-image":
      {
        if (flagImageUpdatedField.value.defaultValue) {
          deleteFlagImageUdatedField.value.value = e.value;
        }
      }
      break;
  }
}

async function handleUpdatedFormFieldsSubmit(e: any) {
  /* const countryGroups = data.value.find((value) => value.id === idActiveUpdated.value)?.groups; */
  const resUpdated = await $fetch<Response<any>>(
    apiPath.country.updateOne + "/" + idActiveUpdated.value,
    {
      ignoreResponseError: true,
      method: "PUT",
      body: {
        name: e.name,
        code: e.code,
        capital: e.capital || null,
        official_language: e["official-language"] || null,
        currency: e.currency,
      },
    },
  );

  if (e["delete-flag-image"]) {
    const resDeleted = await $fetch<Response<any>>(
      apiPath.image.upload + "/" + idActiveUpdated.value + "/country-flag-image",
      {
        ignoreResponseError: true,
        method: "delete",
      },
    );
    if (resDeleted.errors) {
      return addToast(JSON.stringify(resDeleted.errors), "error");
    }
  } else {
    if (e["country-flag-image"]) {
      const formData = new FormData();
      formData.append("image", e["country-flag-image"]);
      const resUploaded = await $fetch<Response<any>>(
        apiPath.image.upload + "/upload/" + idActiveUpdated.value + "/country-flag-image",
        {
          ignoreResponseError: true,
          method: "post",
          body: formData,
        },
      );
      if (resUploaded.errors) {
        return addToast(JSON.stringify(resUploaded.errors), "error");
      }
    }
  }

  if (!resUpdated.errors) {
    addToast(message.updated, "success");
    isUpdatedDialogOpen.value = false;

    dataTableFilters.value = {
      ...dataTableFilters.value,
    };
  } else {
    addToast(JSON.stringify(resUpdated.errors), "error");
  }
}

function handleUpdatedFormOnUpdatingData(e: any) {
  idActiveUpdated.value = data.value[e]?.id || "";
  nameUpdatedField.value.value = data.value[e]?.name || "";
  codeUpdatedField.value.value = data.value[e]?.code || "";
  capitalUpdatedField.value.value = data.value[e]?.capital || "";
  officialLanguageUpdatedField.value.value = data.value[e]?.official_language || "";
  currencyUpdatedField.value.value = data.value[e]?.currency || "";
  flagImageUpdatedField.value.defaultValue = data.value[e]?.flag_image_path
    ? apiBaseUrl + "/images/country-flag-images?q=compressed_" + data.value[e]?.flag_image_path
    : "";
}

function handleUpdatedFormOnHidden(e: any) {
  idActiveUpdated.value = "";
  nameUpdatedField.value.value = "";
  codeUpdatedField.value.value = "";
  capitalUpdatedField.value.value = "";
  officialLanguageUpdatedField.value.value = "";
  currencyUpdatedField.value.value = "";
  flagImageUpdatedField.value.defaultValue = "";
}

async function handleDeleteOne(index: number) {
  const res = await $fetch<Response<any>>(apiPath.country.delete + "/" + data.value[index]?.id, {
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
  } else {
    addToast(JSON.stringify(res.errors), "error");
  }
}

async function handleDeleteAll(indexes: number[]) {
  const ids = data.value.filter((_, index) => indexes.includes(index)).map((value) => value.id);
  const res = await $fetch<Response<any>>(
    apiPath.country.delete +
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
  } else {
    addToast(JSON.stringify(res.errors), "error");
  }
}
</script>
<template>
  <div class="staff-management h-full">
    <DataTable
      :rows="data"
      :rowStatus
      :columns="countryColumns"
      :totalCount="totalCountCountries"
      v-model:globalSearch="globalSearch"
      @globalSearchSubmit="handleGlobalSearchSubmit"
      :fieldsFilter="[
        nameFieldFilter,
        codeFieldFilter,
        capitalFieldFilter,
        officialLanguageFieldFilter,
        currencyFieldFilter,
        createdAtBetweenFieldFilter,
        updatedAtBetweenFieldFilter,
      ]"
      :fieldsSort="[
        nameFieldSort,
        codeFieldSort,
        capitalFieldSort,
        officialLanguageFieldSort,
        currencyFieldSort,
        createdAtFieldSort,
        updatedAtFieldSort,
      ]"
      :numberOfRowPerPage
      :currentPage
      v-model:isCreatedDialogOpen="isCreatedDialogOpen"
      v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
      :createdFormFields="[
        nameCreatedField,
        codeCreatedField,
        capitalCreatedField,
        officialLanguageCreatedField,
        currencyCreatedField,
        flagImageCreatedField,
      ]"
      :updatedFormFields="[
        nameUpdatedField,
        codeUpdatedField,
        capitalUpdatedField,
        officialLanguageUpdatedField,
        currencyUpdatedField,
        flagImageUpdatedField,
        ...(flagImageUpdatedField.defaultValue ? [deleteFlagImageUdatedField] : []),
      ]"
      :createdFormSchema="createdCountrySchema"
      :updatedFormSchema="updatedCountrySchema"
      @createdFormFieldsChange="handleCreatedFormFieldsChange"
      @createdFormFieldsSubmit="handleCreatedFormFieldsSubmit"
      @createdFormOnHidden="handleCreatedFormOnHidden"
      @updatedFormFieldsChange="handleUpdatedFormFieldsChange"
      @updatedFormFieldsSubmit="handleUpdatedFormFieldsSubmit"
      @updatedFormOnHidden="handleUpdatedFormOnHidden"
      @updatedFormOnUpdatingData="handleUpdatedFormOnUpdatingData"
      @deleteAll="handleDeleteAll"
      @deleteOne="handleDeleteOne"
      @pageSelectionChange="handlePageSelectionChange"
      @paginationChange="handlePaginationChange"
      @fieldFilterChange="handleFieldFilterChange"
      @resetFilters="handleResetFilters"
      @filterSubmit="handleFilterSubmit"
      @fieldSortChange="handleFieldSortChange"
      @sortSubmit="handleSortSubmit"
    />
  </div>
</template>
