export const PUBLIC_SUPPLIER_NAME_LIMIT = 160;
export const SUPPLIER_SEARCH_LIMIT = 8;
export const MAX_SUPPLIER_QUERY_LENGTH = 100;
export const MAX_DIRECTORY_PAGE = 1200;
export const SUPPLIER_DISTRICTS = new Set(['', '1', '2', '3', '4', '5', '6', '7', '60']);

export function normalizeSupplierQuery(value: string): string | null {
  const query = value.trim();
  return query.length <= MAX_SUPPLIER_QUERY_LENGTH && !/[\u0000-\u001f\u007f]/.test(query)
    ? query : null;
}

export function publicSupplierMatch(row: Record<string, unknown>) {
  const id = String(row.shop_id ?? '');
  if (!/^[0-9]{1,24}$/.test(id)) return null;
  return {
    id,
    name: String(row.clean_name || row.name || '').slice(0, PUBLIC_SUPPLIER_NAME_LIMIT),
    district: String(row.district ?? '').slice(0, 10),
    booth: String(row.booth_no ?? '').slice(0, 30),
    factory: row.is_direct_factory === 'Yes',
  };
}

export function parseSupplierDirectoryFilters(params: URLSearchParams) {
  const districtFilter = params.get('district') || '';
  const searchQuery = normalizeSupplierQuery(params.get('q') ?? '');
  const factory = params.get('factory');
  const page = params.get('page') || '1';
  const currentPage = Number(page);
  if (!SUPPLIER_DISTRICTS.has(districtFilter) || searchQuery === null ||
      !/^\d{1,4}$/.test(page) || currentPage < 1 || currentPage > MAX_DIRECTORY_PAGE ||
      (factory !== null && factory !== 'true' && factory !== 'false')) return null;
  return { districtFilter, searchQuery, factoryFilter: factory === 'true', currentPage };
}
