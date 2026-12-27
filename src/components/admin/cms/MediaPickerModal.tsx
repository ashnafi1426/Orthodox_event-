"use client";

import * as React from "react";
import { Modal } from "@/components/ui/Modal";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { MediaThumb } from "./MediaThumb";

export interface MediaPickerItem {
  id: string;
  url: string;
  caption: string | null;
  altText: { en?: string; am?: string; om?: string };
  /** Missing means a photo. */
  type?: "IMAGE" | "VIDEO";
  clientApproved?: boolean;
}

export interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  items: MediaPickerItem[];
  onSelect: (item: MediaPickerItem) => void;
  /** Lets the user pick several files; `onSelect` then adds or removes one. */
  selectedIds?: string[];
}

export function MediaPickerModal({
  open,
  onClose,
  items,
  onSelect,
  selectedIds,
}: MediaPickerModalProps) {
  const [search, setSearch] = React.useState("");

  const filtered = items.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (item.caption ?? "").toLowerCase().includes(q) ||
      (item.altText.en ?? "").toLowerCase().includes(q) ||
      item.url.toLowerCase().includes(q)
    );
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Select Media from Library"
      closeLabel="Close"
      className="max-w-3xl"
    >
      <div className="space-y-4">
        <Input
          placeholder="Search media..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {filtered.length === 0 ? (
          <p className="text-dark-espresso-muted py-8 text-center text-sm">
            No files found in the Media Gallery.
          </p>
        ) : (
          <div className="grid max-h-96 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={
                  selectedIds ? selectedIds.includes(item.id) : undefined
                }
                onClick={() => {
                  onSelect(item);
                  if (!selectedIds) onClose();
                }}
                className="group border-warm-ivory-border bg-warm-ivory-muted hover:border-royal-wine relative aspect-[4/3] cursor-pointer overflow-hidden rounded-sm border text-left"
              >
                <MediaThumb
                  url={item.url}
                  type={item.type}
                  alt={item.altText.en || item.caption || "Media item"}
                />
                {selectedIds?.includes(item.id) && (
                  <span className="bg-royal-wine text-warm-ivory absolute top-1 right-1 rounded-full p-1">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>
                )}
                {item.clientApproved === false && (
                  <span className="bg-warm-ivory text-dark-espresso absolute top-1 left-1 rounded-sm px-1.5 py-0.5 text-[10px] font-semibold">
                    Permission pending
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
        {selectedIds && (
          <div className="flex justify-end">
            <Button onClick={onClose}>Done</Button>
          </div>
        )}
      </div>
    </Modal>
  );
}
