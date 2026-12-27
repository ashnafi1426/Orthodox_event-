import type { PortfolioCategory } from "@/generated/prisma/client";

export const PORTFOLIO_CATEGORY_LABELS: Record<PortfolioCategory, string> = {
  ORTHODOX_WEDDING: "Orthodox Wedding",
  BAPTISM_CHRISTENING: "Baptism & Christening",
  RELIGIOUS_CELEBRATION: "Religious Celebration",
  FAMILY_EVENT: "Family Event",
  CHURCH_EVENT: "Church Event",
  CORPORATE_INSTITUTIONAL: "Corporate & Institutional",
};

export const PORTFOLIO_CATEGORIES = Object.keys(
  PORTFOLIO_CATEGORY_LABELS
) as PortfolioCategory[];
