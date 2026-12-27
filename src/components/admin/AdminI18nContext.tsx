"use client";

import * as React from "react";
import {
  ADMIN_TRANSLATIONS,
  normalizeAdminLocale,
  translateAdmin,
  type AdminLocale,
} from "@/lib/admin-i18n";

export type { AdminLocale };
export { ADMIN_TRANSLATIONS };

const STORAGE_KEY = "sephelia_admin_locale";
const EVENT_NAME = "sephelia-admin-locale-change";

function readStoredLocale(): AdminLocale {
  if (typeof window === "undefined") return "en";
  try {
    return normalizeAdminLocale(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return "en";
  }
}

interface AdminI18nContextValue {
  locale: AdminLocale;
  setLocale: (locale: AdminLocale) => void;
  t: (key: string, fallback?: string) => string;
}

const AdminI18nContext = React.createContext<AdminI18nContextValue | null>(null);

export function AdminI18nProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = React.useSyncExternalStore(
    (cb) => {
      window.addEventListener(EVENT_NAME, cb);
      window.addEventListener("storage", cb);
      return () => {
        window.removeEventListener(EVENT_NAME, cb);
        window.removeEventListener("storage", cb);
      };
    },
    readStoredLocale,
    (): AdminLocale => "en"
  );

  React.useEffect(() => {
    document.documentElement.lang = locale;
    document.cookie = `seph_admin_locale=${locale}; path=/admin; max-age=31536000; SameSite=Lax`;
  }, [locale]);

  const setLocale = React.useCallback((next: AdminLocale) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      document.cookie = `seph_admin_locale=${next}; path=/admin; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = next;
      window.dispatchEvent(new Event(EVENT_NAME));
    } catch {
      // ignore storage errors
    }
  }, []);

  const t = React.useCallback(
    (key: string, fallback?: string) => translateAdmin(locale, key, fallback),
    [locale]
  );

  const value = React.useMemo(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t]
  );

  return (
    <AdminI18nContext.Provider value={value}>
      {children}
    </AdminI18nContext.Provider>
  );
}

export function useAdminI18n(): AdminI18nContextValue {
  const ctx = React.useContext(AdminI18nContext);
  if (!ctx) {
    return {
      locale: "en",
      setLocale: () => undefined,
      t: (key: string, fallback?: string) => translateAdmin("en", key, fallback),
    };
  }
  return ctx;
}
