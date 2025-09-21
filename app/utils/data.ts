interface Pagination<T> {
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
  totalItems: number;
  data: T[];
}

export function fetchPaginatedData<T>(
  items: T[],
  currentPage: number,
  itemsPerPage: number,
  skipSlice?: boolean,
): Pagination<T> {
  const totalItems = items.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const start = (currentPage - 1) * itemsPerPage;
  const end = start + itemsPerPage;

  return {
    currentPage,
    totalPages,
    itemsPerPage,
    totalItems,
    data: !skipSlice ? items.slice(start, end) : items,
  };
}
