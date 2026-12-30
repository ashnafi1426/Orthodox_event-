"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Camera,
  Crown,
  Globe,
  Image as ImageIcon,
  Mail,
  Phone,
  RefreshCw,
} from "lucide-react";
import { saveSiteSettingAction } from "@/modules/content/actions";
import type { SiteImagesConfig } from "@/modules/content/site-images-config";
import type { MediaPickerItem } from "@/components/admin/cms/MediaPickerModal";
import { SephImage } from "@/components/ui/SephImage";
import { useToast } from "@/components/admin/ToastContext";
import { useAdminI18n } from "@/components/admin/AdminI18nContext";
import { cn } from "@/lib/cn";
import { LanguageSettingsCard } from "./LanguageSettingsCard";
import {
  GeneralSettingsForm,
  type SiteSettingsValues,
} from "./SettingsEditorForm";
import { SiteImagesForm } from "./SiteImagesForm";

type SettingsTab = "general" | "language" | "images";

export function SettingsWorkbench({
  generalInitial,
  defaultLocale,
  siteImages,
  mediaItems,
  initialAvatarUrl = "",
}: {
  generalInitial: SiteSettingsValues;
  defaultLocale: string;
  siteImages: SiteImagesConfig;
  mediaItems: MediaPickerItem[];
  initialAvatarUrl?: string;
}) {
  const router = useRouter();
  const { t } = useAdminI18n();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = React.useState<SettingsTab>("general");
  const [refreshing, setRefreshing] = React.useState(false);
  const [avatarUrl, setAvatarUrl] = React.useState(initialAvatarUrl);
  const [uploadingAvatar, setUploadingAvatar] = React.useState(false);

  const handleAvatarUpload = async (file: File) => {
    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        asset?: { url: string };
        error?: string;
      };
      if (!res.ok || !json.asset?.url) {
        addToast({
          title: json.error || "Failed to upload photo.",
          tone: "error",
        });
        return;
      }
      const nextUrl = json.asset.url;
      setAvatarUrl(nextUrl);
      const saved = await saveSiteSettingAction("settings", "brand_avatar", {
        url: nextUrl,
      });
      addToast({
        title: saved.ok ? "Profile photo updated." : saved.message,
        tone: saved.ok ? "success" : "error",
      });
      router.refresh();
    } catch {
      addToast({ title: "Network error uploading photo.", tone: "error" });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 450);
  };

  const navTabs: Array<{
    id: SettingsTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: "general",
      label: t("settings.title", "Contact & General"),
      icon: Building2,
    },
    {
      id: "language",
      label: t("languages.title", "Language & Localization"),
      icon: Globe,
    },
    {
      id: "images",
      label: t("gallery.title", "Page & Hero Images"),
      icon: ImageIcon,
    },
  ];

  const localeLabel =
    defaultLocale === "am"
      ? "አማርኛ (/am)"
      : defaultLocale === "om"
        ? "Afaan Oromoo (/om)"
        : "English (/en)";

  return (
    <div className="space-y-6">
      {/* Top Banner Card */}
      <section className="border-espresso/12 bg-ivory flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5 shadow-xs sm:p-6 dark:border-slate-700/80 dark:bg-slate-800">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <div className="border-antique-gold/50 bg-royal-wine/10 text-royal-wine relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 dark:border-amber-400/40 dark:bg-rose-950/60 dark:text-rose-300">
              {avatarUrl ? (
                <SephImage
                  src={avatarUrl}
                  alt="SEPHÉLIA profile photo"
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              ) : (
                <Crown className="h-7 w-7" aria-hidden="true" />
              )}
            </div>
            <label
              title="Upload profile photo"
              className="bg-royal-wine hover:bg-royal-wine-hover absolute -right-1 -bottom-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-white text-white shadow-xs transition-colors dark:border-slate-800"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.avif"
                disabled={uploadingAvatar}
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleAvatarUpload(f);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                SEPHÉLIA Site Settings
              </h1>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 uppercase dark:bg-emerald-950/60 dark:text-emerald-300">
                ACTIVE
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-amber-600 dark:text-amber-400">
                {t("role.SUPER_ADMIN.short", "Super Admin")}
              </span>
              {" · "}
              {generalInitial.email || "No contact email set"}
              {" · "}
              {generalInitial.phone || "No phone set"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <RefreshCw
            className={cn("h-3.5 w-3.5", refreshing && "animate-spin")}
            aria-hidden="true"
          />
          <span>{t("common.refresh", "Refresh Settings")}</span>
        </button>
      </section>

      {/* 2-Column Settings Body */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Sidebar Column */}
        <div className="space-y-4 lg:col-span-4">
          {/* Quick Info Card */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
            <p className="mb-4 text-[11px] font-semibold tracking-[0.06em] text-[#64748B] uppercase dark:text-slate-400">
              Quick Info
            </p>
            <dl className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <Building2
                  className="text-royal-wine mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <dt className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                    Organization
                  </dt>
                  <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                    SEPHÉLIA Orthodox Events
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Globe
                  className="text-antique-gold mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <dt className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                    Default Language
                  </dt>
                  <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                    {localeLabel}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <dt className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                    Contact Email
                  </dt>
                  <dd className="mt-0.5 truncate font-semibold text-slate-900 dark:text-white">
                    {generalInitial.email || "Not configured"}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone
                  className="text-royal-wine mt-0.5 h-4 w-4 shrink-0 dark:text-rose-400"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <dt className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                    Phone / WhatsApp
                  </dt>
                  <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                    {generalInitial.phone ||
                      generalInitial.whatsapp ||
                      "Not configured"}
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          {/* Navigation Tabs Card */}
          <nav
            aria-label="Settings Sections"
            className="border-espresso/12 bg-ivory space-y-1.5 rounded-2xl border p-3 shadow-xs dark:border-slate-700/80 dark:bg-slate-800"
          >
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-left text-xs font-semibold transition-colors",
                    active
                      ? "bg-wine text-ivory shadow-xs"
                      : "text-espresso hover:bg-espresso/5 dark:text-slate-200 dark:hover:bg-slate-700"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      active ? "text-ivory" : "text-espresso/60"
                    )}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Content Column */}
        <div className="lg:col-span-8">
          {activeTab === "general" && (
            <GeneralSettingsForm initial={generalInitial} />
          )}
          {activeTab === "language" && (
            <LanguageSettingsCard initialDefaultLocale={defaultLocale} />
          )}
          {activeTab === "images" && (
            <SiteImagesForm initial={siteImages} mediaItems={mediaItems} />
          )}
        </div>
      </div>
    </div>
  );
}
