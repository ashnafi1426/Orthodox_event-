import type { PortfolioCategory, Prisma } from "@/generated/prisma/client";
import { PORTFOLIO_CATEGORIES } from "./categories";

export const PROJECT_SORT_OPTIONS = [
  { value: "updated", label: "Last changed" },
  { value: "category", label: "Category" },
  { value: "date-new", label: "Event date (newest first)" },
  { value: "date-old", label: "Event date (oldest first)" },
];

const ORDER_BY: Record<
  string,
  Prisma.PortfolioProjectOrderByWithRelationInput[]
> = {
  updated: [{ updatedAt: "desc" }, { id: "asc" }],
  category: [
    { category: "asc" },
    { eventDate: { sort: "desc", nulls: "last" } },
    { id: "asc" },
  ],
  "date-new": [{ eventDate: { sort: "desc", nulls: "last" } }, { id: "asc" }],
  "date-old": [{ eventDate: { sort: "asc", nulls: "last" } }, { id: "asc" }],
};

type Params = Record<string, string | string[] | undefined>;

/** Reads category, permission and sort order from the project list address. */
export function parseProjectListFilters(params: Params) {
  const read = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value) ?? "";
  };
  const category = PORTFOLIO_CATEGORIES.includes(
    read("category") as PortfolioCategory
  )
    ? (read("category") as PortfolioCategory)
    : "ALL";
  const permission = ["granted", "pending"].includes(read("permission"))
    ? read("permission")
    : "ALL";
  const sort = Object.hasOwn(ORDER_BY, read("sort")) ? read("sort") : "updated";

  const where: Prisma.PortfolioProjectWhereInput = {
    ...(category !== "ALL" ? { category } : {}),
    ...(permission !== "ALL"
      ? { clientPermissionGranted: permission === "granted" }
      : {}),
  };
  return { category, permission, sort, where, orderBy: ORDER_BY[sort]! };
}
