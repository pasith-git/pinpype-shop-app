import type DataTableFilter from "~/types/dataTableFilter";

const useDataTable = (options?: any) => {
  const dataTableFilters = ref<DataTableFilter>({
    limit: 10,
    ...options,
  });

  const currentPage = ref(1);

  const resetOffset = () => {
    if (currentPage.value > 1) {
      delete dataTableFilters.value.offset;
      currentPage.value = 1;
    }
  };

  return { dataTableFilters, currentPage, resetOffset };
};

export default useDataTable;
