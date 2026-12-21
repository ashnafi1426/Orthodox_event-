"use client";

import * as React from "react";
import { Modal } from "@/components/ui/Modal";
import { SephImage } from "@/components/ui/SephImage";
import { Input } from "@/components/ui/Input";

export interface MediaPickerItem {
  id: string;
  url: string;
  caption: string | null;
  altText: { en?: string; am?: string; om?: string };
}

export interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  items: MediaPickerItem[];
  onSelect: (item: MediaPickerItem) => void;
}

export function MediaPickerModal({
  open,
  onClose,
  items,
  onSelect,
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
            No images found in Media Gallery.
          </p>
        ) : (
          <div className="grid max-h-96 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item);
                  onClose();
                }}
                className="group border-warm-ivory-border bg-warm-ivory-muted hover:border-royal-wine relative aspect-[4/3] cursor-pointer overflow-hidden rounded-sm border text-left"
              >
                <SephImage
                  src={item.url}
                  alt={item.altText.en || item.caption || "Media item"}
                  fill
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
