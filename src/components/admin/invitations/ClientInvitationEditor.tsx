"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Copy,
  Download,
  ExternalLink,
  RefreshCw,
  Upload,
  X,
} from "lucide-react";
import type { InvitationStatus } from "@/generated/prisma/client";
import type { AppLocale } from "@/modules/i18n/routing";
import type {
  InvitationLayoutConfig,
  InvitationRenderData,
} from "@/modules/invitations/layout";
import {
  regenerateInvitationSlugAction,
  saveClientInvitationAction,
} from "@/modules/invitations/admin-actions";
import { InvitationRenderer } from "@/components/invitations/InvitationRenderer";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";

export interface ClientInvitationEditorProps {
  invitation: {
    id: string;
    slug: string;
    templateId: string;
    locale: AppLocale;
    status: InvitationStatus;
    rsvpEnabled: boolean;
    rsvpDeadline: string;
    expiresAt: string;
    data: InvitationRenderData;
  };
  templates: Array<{
    id: string;
    title: string;
    layoutConfig: InvitationLayoutConfig;
  }>;
  mediaOptions: Array<{ id: string; url: string; label: string }>;
  siteUrl: string;
  previewToken?: string;
  canSeeClientData: boolean;
}

const LOCALES: Array<{ code: AppLocale; label: string }> = [
  { code: "en", label: "English" },
  { code: "am", label: "አማርኛ" },
  { code: "om", label: "Afaan Oromoo" },
];

export function ClientInvitationEditor({
  invitation,
  templates,
  mediaOptions,
  siteUrl,
  previewToken,
  canSeeClientData,
}: ClientInvitationEditorProps) {
  const router = useRouter();
  const [slug, setSlug] = React.useState(invitation.slug);
  const [templateId, setTemplateId] = React.useState(invitation.templateId);
  const [locale, setLocale] = React.useState<AppLocale>(invitation.locale);
  const [status, setStatus] = React.useState<InvitationStatus>(
    invitation.status
  );
  const [rsvpEnabled, setRsvpEnabled] = React.useState(invitation.rsvpEnabled);
  const [rsvpDeadline, setRsvpDeadline] = React.useState(
    invitation.rsvpDeadline
  );
  const [expiresAt, setExpiresAt] = React.useState(invitation.expiresAt);

  const [names, setNames] = React.useState(invitation.data.names ?? "");
  const [date, setDate] = React.useState(invitation.data.date ?? "");
  const [ethiopianDateNote, setEthiopianDateNote] = React.useState(
    invitation.data.ethiopianDateNote ?? ""
  );
  const [time, setTime] = React.useState(invitation.data.time ?? "");
  const [church, setChurch] = React.useState(invitation.data.church ?? "");
  const [venue, setVenue] = React.useState(invitation.data.venue ?? "");
  const [mapUrl, setMapUrl] = React.useState(invitation.data.mapUrl ?? "");
  const [lat, setLat] = React.useState(invitation.data.lat ?? "");
  const [lng, setLng] = React.useState(invitation.data.lng ?? "");
  const [message, setMessage] = React.useState(invitation.data.message ?? "");
  const [photos, setPhotos] = React.useState<string[]>(
    invitation.data.photos ?? []
  );
  const [enabledLocales, setEnabledLocales] = React.useState<AppLocale[]>(
    invitation.data.enabledLocales?.length
      ? invitation.data.enabledLocales
      : [invitation.locale]
  );
  const [ownerEmail, setOwnerEmail] = React.useState(
    invitation.data.ownerEmail ?? ""
  );
  const [notifyOwnerOnRsvp, setNotifyOwnerOnRsvp] = React.useState(
    Boolean(invitation.data.notifyOwnerOnRsvp)
  );

  const [saving, setSaving] = React.useState(false);
  const [uploadingPhoto, setUploadingPhoto] = React.useState(false);
  const photoInputRef = React.useRef<HTMLInputElement | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [copiedPreview, setCopiedPreview] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const activeTemplate =
    templates.find((t) => t.id === templateId) ?? templates[0];
  const directUrl = `${siteUrl.replace(/\/$/, "")}/${locale}/invite/${slug}`;
  const previewUrl = previewToken
    ? `${directUrl}?preview=${previewToken}`
    : directUrl;

  const toggleEnabledLocale = (loc: AppLocale) => {
    setEnabledLocales((prev) =>
      prev.includes(loc)
        ? prev.length > 1
          ? prev.filter((item) => item !== loc)
          : prev
        : [...prev, loc]
    );
  };

  const togglePhoto = (url: string) => {
    setPhotos((prev) =>
      prev.includes(url)
        ? prev.filter((u) => u !== url)
        : [...prev, url].slice(0, 3)
    );
  };

  const handleSave = async (nextStatus?: InvitationStatus) => {
    setSaving(true);
    setFeedback(null);
    const targetStatus = nextStatus ?? status;
    setStatus(targetStatus);

    const res = await saveClientInvitationAction({
      id: invitation.id,
      templateId,
      slug,
      locale,
      status: targetStatus,
      rsvpEnabled,
      rsvpDeadline: rsvpDeadline ? new Date(rsvpDeadline) : null,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      data: {
        names,
        date,
        ethiopianDateNote,
        time,
        church,
        venue,
        mapUrl,
        lat,
        lng,
        message,
        photos,
        enabledLocales,
        ownerEmail,
        notifyOwnerOnRsvp,
      },
    });

    setSaving(false);
    setFeedback(res.message);
    router.refresh();
  };

  const handleRegenerateSlug = async () => {
    setSaving(true);
    const res = await regenerateInvitationSlugAction(invitation.id);
    setSaving(false);
    if (res.ok && res.slug) {
      setSlug(res.slug);
    }
    setFeedback(res.message);
    router.refresh();
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(directUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyPreview = async () => {
    await navigator.clipboard.writeText(previewUrl);
    setCopiedPreview(true);
    setTimeout(() => setCopiedPreview(false), 2000);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingPhoto(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "sephelia/invitations");
      const res = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as {
        asset?: { url: string };
        media?: { url: string };
        error?: string;
      };
      const uploadedUrl = json.asset?.url ?? json.media?.url;
      if (res.ok && uploadedUrl) {
        setPhotos((prev) =>
          prev.includes(uploadedUrl) ? prev : [...prev, uploadedUrl].slice(0, 3)
        );
        setFeedback("Couple photo uploaded.");
      } else {
        setFeedback(json.error ?? "Photo upload failed.");
      }
    } catch {
      setFeedback("Photo upload failed.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
      <div className="space-y-6 xl:col-span-7">
        {feedback && (
          <div className="border-antique-gold bg-warm-ivory-soft rounded-sm border px-4 py-3 text-sm">
            {feedback}
          </div>
        )}

        {/* Link, Status & QR */}
        <div className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-sm border p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-dark-espresso-muted text-xs font-semibold uppercase">
                Direct Private Link
              </p>
              <p className="text-dark-espresso mt-1 font-mono text-xs break-all">
                {directUrl}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={handleCopy}
              >
                <Copy className="mr-1.5 h-4 w-4" />
                {copied ? "Copied" : "Copy Link"}
              </Button>
              {status === "DRAFT" && previewToken && (
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={handleCopyPreview}
                >
                  <Copy className="mr-1.5 h-4 w-4" />
                  {copiedPreview ? "Preview Copied" : "Copy Preview Link"}
                </Button>
              )}
              <Button
                type="button"
                variant="secondary"
                size="md"
                disabled={saving}
                onClick={handleRegenerateSlug}
              >
                <RefreshCw className="mr-1.5 h-4 w-4" />
                Regenerate Slug
              </Button>
              <a
                href={
                  status === "DRAFT" && previewToken
                    ? `/${locale}/invite/${slug}?preview=${previewToken}`
                    : `/${locale}/invite/${slug}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="border-warm-ivory-border bg-warm-ivory text-dark-espresso hover:border-royal-wine inline-flex min-h-11 items-center gap-1.5 rounded-sm border px-3 text-xs font-medium"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                {status === "DRAFT" ? "Preview" : "Open"}
              </a>
            </div>
          </div>

          {/* QR Download + Status Actions */}
          <div className="border-warm-ivory-border flex flex-wrap items-center justify-between gap-4 border-t pt-4">
            <div className="flex flex-wrap gap-2">
              <a
                href={`/api/admin/invitations/${invitation.id}/qr?format=png`}
                className="border-royal-wine text-royal-wine hover:bg-royal-wine-tint inline-flex min-h-10 items-center gap-1.5 rounded-sm border px-3 text-xs font-medium"
              >
                <Download className="h-3.5 w-3.5" />
                QR PNG (1024px)
              </a>
              <a
                href={`/api/admin/invitations/${invitation.id}/qr?format=svg`}
                className="border-royal-wine text-royal-wine hover:bg-royal-wine-tint inline-flex min-h-10 items-center gap-1.5 rounded-sm border px-3 text-xs font-medium"
              >
                <Download className="h-3.5 w-3.5" />
                QR SVG
              </a>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                disabled={saving}
                onClick={() => handleSave("DRAFT")}
              >
                Save Draft
              </Button>
              <Button
                type="button"
                variant="primary"
                disabled={saving}
                onClick={() => handleSave("PUBLISHED")}
              >
                Publish
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={saving}
                onClick={() => handleSave("DISABLED")}
              >
                Disable
              </Button>
            </div>
          </div>
        </div>

        {/* Core Fields */}
        <div className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-sm border p-6">
          <h2 className="text-dark-espresso text-lg font-medium">
            Invitation Content &amp; Settings
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Template
              </label>
              <Select
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
              >
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Primary Language
              </label>
              <Select
                value={locale}
                onChange={(e) => setLocale(e.target.value as AppLocale)}
              >
                {LOCALES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold uppercase">
                Couple / Honoree Names
              </label>
              <Input
                lang={locale}
                value={names}
                onChange={(e) => setNames(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Event Date
              </label>
              <Input
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="2027-03-27"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Time
              </label>
              <Input
                value={time}
                onChange={(e) => setTime(e.target.value)}
                placeholder="09:00"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold uppercase">
                Ethiopian Date Note (optional)
              </label>
              <Input
                value={ethiopianDateNote}
                onChange={(e) => setEthiopianDateNote(e.target.value)}
                placeholder="Megabit 18, 2019 E.C."
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Church
              </label>
              <Input
                lang={locale}
                value={church}
                onChange={(e) => setChurch(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Reception Venue
              </label>
              <Input
                lang={locale}
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold uppercase">
                Google Maps URL
              </label>
              <Input
                type="url"
                value={mapUrl}
                onChange={(e) => setMapUrl(e.target.value)}
                placeholder="https://maps.google.com/..."
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Latitude (optional)
              </label>
              <Input
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                placeholder="9.0320"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Longitude (optional)
              </label>
              <Input
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                placeholder="38.7469"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase">
              Custom Blessing / Welcome Message
            </label>
            <Textarea
              lang={locale}
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          {/* Enabled Languages Toggle */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase">
              Guest Language Toggle Options
            </p>
            <div className="flex flex-wrap gap-2">
              {LOCALES.map((l) => {
                const active = enabledLocales.includes(l.code);
                return (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => toggleEnabledLocale(l.code)}
                    className={cn(
                      "min-h-10 rounded-sm border px-3 py-1.5 text-xs font-medium",
                      active
                        ? "border-royal-wine bg-royal-wine text-warm-ivory"
                        : "border-warm-ivory-border bg-warm-ivory text-dark-espresso"
                    )}
                  >
                    {l.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Couple Photos (Upload + Media Library) */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase">
                Couple Photos (up to 3)
              </p>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploadingPhoto}
                onChange={handlePhotoUpload}
              />
              <Button
                type="button"
                variant="secondary"
                size="md"
                disabled={uploadingPhoto || photos.length >= 3}
                onClick={() => photoInputRef.current?.click()}
              >
                <Upload className="mr-1.5 h-3.5 w-3.5" />
                {uploadingPhoto ? "Uploading..." : "Upload Photo"}
              </Button>
            </div>

            {photos.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {photos.map((url) => (
                  <div
                    key={url}
                    className="border-royal-wine relative h-16 w-16 overflow-hidden rounded-sm border-2"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt="Selected couple photo"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => togglePhoto(url)}
                      aria-label="Remove photo"
                      className="bg-dark-espresso/80 text-warm-ivory absolute top-0.5 right-0.5 rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {mediaOptions.length > 0 && (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {mediaOptions.map((m) => {
                  const selected = photos.includes(m.url);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => togglePhoto(m.url)}
                      className={cn(
                        "overflow-hidden rounded-sm border-2 p-0.5",
                        selected
                          ? "border-royal-wine"
                          : "border-transparent opacity-80 hover:opacity-100"
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={m.url}
                        alt={m.label}
                        className="aspect-square w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* RSVP & Expiry */}
          <div className="border-warm-ivory-border grid grid-cols-1 gap-4 border-t pt-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Checkbox
                id="inv-rsvp-enabled"
                label="Enable Guest RSVP Form"
                checked={rsvpEnabled}
                onChange={(e) => setRsvpEnabled(e.target.checked)}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                RSVP Deadline (optional)
              </label>
              <Input
                type="date"
                value={rsvpDeadline}
                onChange={(e) => setRsvpDeadline(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Invitation Expiry Date (optional)
              </label>
              <Input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Owner Notification Email (optional)
              </label>
              <Input
                type="email"
                disabled={!canSeeClientData}
                placeholder={
                  canSeeClientData ? undefined : "Hidden for your role"
                }
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
              />
            </div>

            <div className="flex items-end pb-2">
              <Checkbox
                id="inv-notify-owner"
                label="Email owner on each new RSVP"
                checked={notifyOwnerOnRsvp}
                onChange={(e) => setNotifyOwnerOnRsvp(e.target.checked)}
              />
            </div>
          </div>

          <Button
            type="button"
            variant="primary"
            size="lg"
            disabled={saving}
            onClick={() => handleSave()}
          >
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      {/* Live Preview */}
      <div className="space-y-4 xl:col-span-5">
        <div className="sticky top-6 space-y-3">
          <h2 className="text-royal-wine text-sm font-semibold tracking-wider uppercase">
            Live Invitation Preview
          </h2>
          {activeTemplate && (
            <InvitationRenderer
              locale={locale}
              layoutConfig={activeTemplate.layoutConfig}
              data={{
                names: names || "Couple / Honoree Names",
                date: date || "TBD",
                ethiopianDateNote,
                time,
                church,
                venue,
                mapUrl,
                message,
                photos,
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
