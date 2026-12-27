"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Briefcase, X } from "lucide-react";
import { AdminDataTable, type AdminDataTableProps } from "./AdminDataTable";
import { ServiceEditorForm, type ServiceFormValues } from "./ServiceEditorForm";
import type { MediaPickerItem } from "./MediaPickerModal";

export function ServicesTableWithModal({
  tableProps,
  categories,
  mediaItems,
  defaultOpen = false,
}: {
  tableProps: Omit<AdminDataTableProps, "onCreateClick" | "createHref">;
  categories: Array<{ id: string; title: string }>;
  mediaItems: MediaPickerItem[];
  defaultOpen?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(defaultOpen);

  const emptyInitial: ServiceFormValues = React.useMemo(
    () => ({
      categoryId: categories[0]?.id ?? "",
      slug: "",
      order: 0,
      isFeatured: false,
      heroImage: "",
      photos: [],
      status: "DRAFT",
      translations: {
        en: {
          title: "",
          summary: "",
          descriptionHtml: "",
          inclusionsText: "",
          processStepsText: "",
          faqsText: "",
          inquiryLabel: "Request a Consultation",
        },
        am: {
          title: "",
          summary: "",
          descriptionHtml: "",
          inclusionsText: "",
          processStepsText: "",
          faqsText: "",
          inquiryLabel: "ምክክር ይጠይቁ",
        },
        om: {
          title: "",
          summary: "",
          descriptionHtml: "",
          inclusionsText: "",
          processStepsText: "",
          faqsText: "",
          inquiryLabel: "Marii Gaafadhaa",
        },
      },
    }),
    [categories]
  );

  return (
    <>
      <AdminDataTable {...tableProps} onCreateClick={() => setOpen(true)} />

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-service-modal-title"
        >
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <span className="bg-royal-wine/10 text-royal-wine flex h-10 w-10 items-center justify-center rounded-xl dark:bg-rose-950/60 dark:text-rose-300">
                  <Briefcase className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="new-service-modal-title"
                    className="text-lg font-bold text-slate-900 dark:text-white"
                  >
                    Create New Service
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Write the text in English, አማርኛ and Afaan Oromoo.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-6">
              <ServiceEditorForm
                initial={emptyInitial}
                categories={categories}
                mediaItems={mediaItems}
                onCancel={() => setOpen(false)}
                onSuccess={() => {
                  setOpen(false);
                  router.refresh();
                }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
