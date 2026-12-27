import { cookies } from "next/headers";
import {
  normalizeAdminLocale,
  translateAdmin,
  type AdminLocale,
} from "./admin-i18n";

export async function getServerAdminI18n(): Promise<{
  locale: AdminLocale;
  t: (key: string, fallback?: string) => string;
}> {
  const cookieStore = await cookies();
  const raw = cookieStore.get("seph_admin_locale")?.value;
  const locale = normalizeAdminLocale(raw);
  return {
    locale,
    t: (key: string, fallback?: string) => translateAdmin(locale, key, fallback),
  };
}
