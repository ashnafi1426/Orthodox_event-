"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Users, X } from "lucide-react";
import { AdminDataTable, type AdminDataTableProps } from "./AdminDataTable";
import { TeamEditorForm, type TeamMemberFormValues } from "./TeamEditorForm";
import type { MediaPickerItem } from "./MediaPickerModal";

export function TeamTableWithModal({
  tableProps,
  mediaItems,
  defaultOpen = false,
}: {
  tableProps: Omit<AdminDataTableProps, "onCreateClick" | "createHref">;
  mediaItems: MediaPickerItem[];
  defaultOpen?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(defaultOpen);

  const emptyInitial: TeamMemberFormValues = React.useMemo(
    () => ({
      photo: "",
      order: 0,
      visible: true,
      translations: {
        en: { name: "", role: "", bio: "" },
        am: { name: "", role: "", bio: "" },
        om: { name: "", role: "", bio: "" },
      },
    }),
    []
  );

  return (
    <>
      <AdminDataTable {...tableProps} onCreateClick={() => setOpen(true)} />

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-team-member-modal-title"
          onClick={() => setOpen(false)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <span className="bg-royal-wine/10 text-royal-wine flex h-10 w-10 items-center justify-center rounded-xl dark:bg-rose-950/60 dark:text-rose-300">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="new-team-member-modal-title"
                    className="text-lg font-bold text-slate-900 dark:text-white"
                  >
                    New Team Member
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Write the name, role, and bio in English, አማርኛ and Afaan
                    Oromoo.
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
              <TeamEditorForm
                initial={emptyInitial}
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
