export interface ListQuery {
  q: string;
  status: string;
  page: number;
  pageSize: number;
  sort: string;
  dir: "asc" | "desc";
}

export function parseListQuery(
  params: Record<string, string | string[] | undefined>,
  allowedSortFields: string[],
  defaultSort: string = "updatedAt",
  defaultDir: "asc" | "desc" = "desc"
): ListQuery {
  const first = (val: string | string[] | undefined) =>
    Array.isArray(val) ? val[0] : val;

  const q = (first(params.q) ?? "").trim();
  const status = (first(params.status) ?? "ALL").toUpperCase();
  const rawPage = Number(first(params.page) ?? "1");
  const page =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const pageSize = 10;

  const requestedSort = first(params.sort) ?? defaultSort;
  const sort = allowedSortFields.includes(requestedSort)
    ? requestedSort
    : defaultSort;

  const rawDir = first(params.dir);
  const dir: "asc" | "desc" =
    rawDir === "asc" || rawDir === "desc" ? rawDir : defaultDir;

  return { q, status, page, pageSize, sort, dir };
}
