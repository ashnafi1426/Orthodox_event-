"use client";

import * as React from "react";
import { Upload } from "lucide-react";
import type {
  BulkImportResult,
  ImportEntityType,
} from "@/modules/content/bulk-import";
import { runBulkImportAction } from "@/modules/content/import-actions";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";

export function BulkImportPanel() {
  const [entityType, setEntityType] =
    React.useState<ImportEntityType>("services");
  const [format, setFormat] = React.useState<"json" | "csv">("json");
  const [payload, setPayload] = React.useState("");
  const [dryRun, setDryRun] = React.useState(true);
  const [running, setRunning] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<BulkImportResult | null>(null);

  // Bulk media upload with automatic alt-text prompts
  const [altEn, setAltEn] = React.useState("");
  const [altAm, setAltAm] = React.useState("");
  const [altOm, setAltOm] = React.useState("");
  const [uploadingMedia, setUploadingMedia] = React.useState(false);
  const [mediaLog, setMediaLog] = React.useState<string[]>([]);

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setRunning(true);
    setMessage(null);
    setResult(null);

    const res = await runBulkImportAction({
      entityType,
      format,
      payload,
      dryRun,
    });

    setRunning(false);
    if (!res.ok) {
      setMessage(res.message ?? "Import failed.");
    } else if (res.result) {
      setResult(res.result);
    }
  };

  const handleBulkMediaUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    setUploadingMedia(true);
    const logs: string[] = [];

    for (const file of files) {
      const fd = new FormData();
      fd.append("file", file);
      fd.append(
        "altText",
        JSON.stringify({
          en: altEn.trim() || file.name.replace(/\.[^.]+$/, ""),
          am: altAm.trim(),
          om: altOm.trim(),
        })
      );

      const res = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: fd,
      });
      if (res.ok) {
        logs.push(`Uploaded: ${file.name}`);
      } else {
        logs.push(`Failed: ${file.name}`);
      }
    }

    setMediaLog((prev) => [...logs, ...prev]);
    setUploadingMedia(false);
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <form
        onSubmit={handleImport}
        className="border-warm-ivory-border bg-warm-ivory-soft space-y-5 rounded-sm border p-6 lg:col-span-7"
      >
        <h2 className="text-dark-espresso text-xl font-medium">
          Bulk Content Import (JSON / CSV)
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase">
              Content Type
            </label>
            <Select
              value={entityType}
              onChange={(e) =>
                setEntityType(e.target.value as ImportEntityType)
              }
            >
              <option value="services">Services</option>
              <option value="blog">Blog / Resources</option>
              <option value="portfolio">Portfolio Projects</option>
            </Select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase">
              Format
            </label>
            <Select
              value={format}
              onChange={(e) => setFormat(e.target.value as "json" | "csv")}
            >
              <option value="json">JSON Array</option>
              <option value="csv">CSV</option>
            </Select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase">
            Payload
          </label>
          <Textarea
            rows={10}
            value={payload}
            onChange={(e) => setPayload(e.target.value)}
            placeholder={
              format === "json"
                ? '[{"categorySlug":"orthodox-weddings","slug":"example-service","titleEn":"Example Service"}]'
                : "categorySlug,slug,titleEn\northodox-weddings,example-service,Example Service"
            }
            required
          />
        </div>

        <Checkbox
          id="import-dry-run"
          label="Dry-run mode (validate without writing to database)"
          checked={dryRun}
          onChange={(e) => setDryRun(e.target.checked)}
        />

        <Button type="submit" variant="primary" disabled={running}>
          {running
            ? "Processing..."
            : dryRun
              ? "Run Dry-Run Validation"
              : "Import Content"}
        </Button>

        {message && (
          <p className="text-royal-wine text-sm font-medium">{message}</p>
        )}

        {result && (
          <div className="border-antique-gold/60 bg-warm-ivory space-y-3 rounded-sm border p-4 text-sm">
            <p className="font-semibold">
              {result.dryRun ? "Dry-Run Report" : "Import Report"}:{" "}
              {result.validCount} valid / {result.totalRows} total (
              {result.importedCount} saved)
            </p>
            {result.errors.length > 0 && (
              <ul className="text-royal-wine space-y-1 text-xs">
                {result.errors.map((err) => (
                  <li key={`${err.index}-${err.identifier}`}>
                    Row {err.index} ({err.identifier}): {err.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </form>

      {/* Bulk Media Upload with Alt-Text Prompts */}
      <div className="border-warm-ivory-border bg-warm-ivory-soft space-y-5 rounded-sm border p-6 lg:col-span-5">
        <h2 className="text-dark-espresso text-xl font-medium">
          Bulk Media Upload
        </h2>
        <p className="text-dark-espresso-muted text-xs">
          Enter default localized alt text before selecting multiple images.
        </p>

        <div className="space-y-3">
          <Input
            placeholder="Default Alt Text (English)"
            value={altEn}
            onChange={(e) => setAltEn(e.target.value)}
          />
          <Input
            lang="am"
            placeholder="Default Alt Text (አማርኛ)"
            value={altAm}
            onChange={(e) => setAltAm(e.target.value)}
          />
          <Input
            placeholder="Default Alt Text (Afaan Oromoo)"
            value={altOm}
            onChange={(e) => setAltOm(e.target.value)}
          />
        </div>

        <label className="bg-royal-wine text-warm-ivory hover:bg-royal-wine-hover inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm px-4 py-2 text-xs font-medium">
          <Upload className="h-4 w-4" />
          <span>
            {uploadingMedia ? "Uploading..." : "Select Multiple Images"}
          </span>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="sr-only"
            disabled={uploadingMedia}
            onChange={handleBulkMediaUpload}
          />
        </label>

        {mediaLog.length > 0 && (
          <ul className="text-dark-espresso-muted max-h-48 space-y-1 overflow-y-auto text-xs">
            {mediaLog.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
