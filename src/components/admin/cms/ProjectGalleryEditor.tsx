"use client";

import * as React from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  ImagePlus,
  ShieldCheck,
  UploadCloud,
  X,
} from "lucide-react";
import { uploadMediaFile } from "@/lib/upload-media";
import { setMediaApprovalAction } from "@/modules/media/actions";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/admin/ToastContext";
import { MediaPickerModal, type MediaPickerItem } from "./MediaPickerModal";
import { MediaThumb } from "./MediaThumb";

const PROJECT_FOLDER = "sephelia/portfolio";

/** Photos and videos of one project: upload, order, and client permission. */
export function ProjectGalleryEditor({
  mediaIds,
  onChange,
  items,
  onItemsChange,
  onBusyChange,
  canUpload,
  canApprove,
}: {
  mediaIds: string[];
  onChange: (update: (current: string[]) => string[]) => void;
  items: MediaPickerItem[];
  onItemsChange: React.Dispatch<React.SetStateAction<MediaPickerItem[]>>;
  onBusyChange: (busy: boolean) => void;
  canUpload: boolean;
  canApprove: boolean;
}) {
  const { addToast } = useToast();
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const closePicker = React.useCallback(() => setPickerOpen(false), []);
  const [dragIndex, setDragIndex] = React.useState<number | null>(null);
  const [uploading, setUploading] = React.useState<string | null>(null);
  const [errors, setErrors] = React.useState<string[]>([]);
  const [approving, setApproving] = React.useState(false);

  const itemById = new Map(items.map((item) => [item.id, item]));
  const linked = mediaIds.flatMap((id) => itemById.get(id) ?? []);
  const waiting = linked.filter((item) => !item.clientApproved);
  const coverId = linked.find((item) => item.type !== "VIDEO")?.id;

  const move = (from: number, to: number) =>
    onChange((current) => {
      if (to < 0 || to >= current.length || from === to) return current;
      const next = [...current];
      const [moved] = next.splice(from, 1);
      if (moved) next.splice(to, 0, moved);
      return next;
    });

  const uploadFiles = async (fileList: FileList | null) => {
    const files = Array.from(fileList ?? []);
    if (files.length === 0 || uploading) return;
    setErrors([]);
    onBusyChange(true);
    let done = 0;
    try {
      // One at a time: videos can be large.
      for (const [index, file] of files.entries()) {
        const label = `Uploading ${index + 1} of ${files.length}: ${file.name}`;
        setUploading(label);
        try {
          const asset = await uploadMediaFile(file, PROJECT_FOLDER, (percent) =>
            setUploading(`${label} (${percent}%)`)
          );
          onItemsChange((current) => [
            { ...asset, altText: asset.altText ?? {} },
            ...current,
          ]);
          onChange((current) => [...current, asset.id]);
          done += 1;
        } catch (error) {
          const reason =
            error instanceof Error ? error.message : "Upload failed.";
          setErrors((current) => [...current, `${file.name}: ${reason}`]);
        }
      }
    } finally {
      setUploading(null);
      onBusyChange(false);
    }
    if (done > 0) {
      addToast({
        title: `${done} file(s) uploaded. Save the project to keep them in it.`,
        tone: "success",
      });
    }
  };

  const approve = async (ids: string[], approved: boolean) => {
    setApproving(true);
    try {
      const res = await setMediaApprovalAction({ ids, approved });
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        onItemsChange((current) =>
          current.map((item) =>
            ids.includes(item.id) ? { ...item, clientApproved: approved } : item
          )
        );
      }
    } catch {
      addToast({
        title: "Could not save the permission. Please try again.",
        tone: "error",
      });
    } finally {
      setApproving(false);
    }
  };

  return (
    <section
      aria-label="Photos and videos"
      className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-sm border p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-dark-espresso text-lg font-medium">
            Photos &amp; Videos ({linked.length})
          </h2>
          <p className="text-dark-espresso-muted text-xs">
            Drag or use the arrows to change the order. The first photo is the
            cover.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canUpload && (
            <label
              className={`bg-royal-wine hover:bg-royal-wine-hover text-warm-ivory focus-within:ring-antique-gold inline-flex min-h-11 items-center gap-2 rounded-sm px-5 py-2.5 text-sm font-medium focus-within:ring-2 ${
                uploading ? "cursor-not-allowed opacity-50" : "cursor-pointer"
              }`}
            >
              <UploadCloud className="h-4 w-4" aria-hidden="true" />
              Upload Photos / Videos
              <input
                type="file"
                multiple
                disabled={Boolean(uploading)}
                accept=".jpg,.jpeg,.png,.webp,.avif,.mp4,.webm"
                className="sr-only"
                onChange={(e) => {
                  void uploadFiles(e.target.files).finally(() => {
                    e.target.value = "";
                  });
                }}
              />
            </label>
          )}
          <Button variant="secondary" onClick={() => setPickerOpen(true)}>
            <ImagePlus className="mr-2 h-4 w-4" aria-hidden="true" />
            Choose from Gallery
          </Button>
        </div>
      </div>

      {canUpload && (
        <p className="text-dark-espresso-muted text-xs">
          JPG, PNG, WebP, AVIF (max 10 MB) · MP4, WebM (max 200 MB)
        </p>
      )}

      {uploading && (
        <p role="status" className="text-dark-espresso text-sm font-medium">
          {uploading}
        </p>
      )}
      {errors.length > 0 && (
        <ul role="alert" className="text-royal-wine space-y-1 text-sm">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}

      {waiting.length > 0 && (
        <div className="border-orange flex flex-wrap items-center justify-between gap-3 rounded-sm border p-3">
          <p className="text-dark-espresso text-sm">
            <strong>{waiting.length}</strong> file(s) do not have client
            permission yet. The project cannot be published until they do.
          </p>
          {canApprove && (
            <Button
              variant="secondary"
              disabled={approving}
              onClick={() =>
                approve(
                  waiting.map((item) => item.id),
                  true
                )
              }
            >
              <ShieldCheck className="mr-2 h-4 w-4" aria-hidden="true" />
              Client approved all files
            </Button>
          )}
        </div>
      )}

      {linked.length === 0 ? (
        <p className="border-warm-ivory-border text-dark-espresso-muted rounded-sm border border-dashed p-8 text-center text-sm">
          No photos or videos in this project yet.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {mediaIds.map((id, index) => {
            const item = itemById.get(id);
            if (!item) return null;
            const name = item.altText.en || item.caption || `File ${index + 1}`;
            return (
              <li
                key={id}
                draggable
                onDragStart={() => setDragIndex(index)}
                onDragEnd={() => setDragIndex(null)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragIndex !== null) move(dragIndex, index);
                  setDragIndex(null);
                }}
                className="border-warm-ivory-border bg-warm-ivory overflow-hidden rounded-sm border"
              >
                <div className="bg-warm-ivory-muted relative aspect-[4/3] cursor-grab overflow-hidden">
                  <MediaThumb
                    url={item.url}
                    type={item.type}
                    alt={name}
                    sizes="(max-width: 640px) 100vw, 25vw"
                  />
                  {id === coverId && (
                    <span className="bg-royal-wine text-warm-ivory absolute top-1 left-1 rounded-sm px-2 py-0.5 text-[11px] font-semibold">
                      Cover
                    </span>
                  )}
                </div>
                <div className="space-y-1 p-2">
                  <button
                    type="button"
                    disabled={!canApprove || approving}
                    aria-pressed={Boolean(item.clientApproved)}
                    title={
                      canApprove
                        ? "Click to change the client permission"
                        : undefined
                    }
                    onClick={() => approve([id], !item.clientApproved)}
                    className="text-dark-espresso inline-flex min-h-8 cursor-pointer items-center gap-1.5 text-xs font-medium underline-offset-2 hover:underline disabled:cursor-default disabled:no-underline"
                  >
                    {item.clientApproved ? (
                      <>
                        <Check
                          className="h-3.5 w-3.5 text-emerald-700"
                          aria-hidden="true"
                        />
                        Client approved
                      </>
                    ) : (
                      <>
                        <Clock
                          className="text-orange h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        Permission pending
                      </>
                    )}
                  </button>
                  <div className="flex justify-between">
                    <div className="flex">
                      <IconButton
                        label={`Move ${name} earlier`}
                        disabled={index === 0}
                        onClick={() => move(index, index - 1)}
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      </IconButton>
                      <IconButton
                        label={`Move ${name} later`}
                        disabled={index === mediaIds.length - 1}
                        onClick={() => move(index, index + 1)}
                      >
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </IconButton>
                    </div>
                    <IconButton
                      label={`Remove ${name} from project`}
                      onClick={() =>
                        onChange((current) => current.filter((x) => x !== id))
                      }
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </IconButton>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <MediaPickerModal
        open={pickerOpen}
        onClose={closePicker}
        items={items}
        selectedIds={mediaIds}
        onSelect={(item) =>
          onChange((current) =>
            current.includes(item.id)
              ? current.filter((id) => id !== item.id)
              : [...current, item.id]
          )
        }
      />
    </section>
  );
}

function IconButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="text-dark-espresso hover:bg-warm-ivory-muted inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm disabled:cursor-default disabled:opacity-30"
    >
      {children}
    </button>
  );
}
