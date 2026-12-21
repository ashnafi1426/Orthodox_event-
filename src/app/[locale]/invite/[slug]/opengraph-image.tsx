import { ImageResponse } from "next/og";
import { db } from "@/lib/db";
import type { InvitationRenderData } from "@/modules/invitations/layout";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function InviteOpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;

  const invitation = await db.invitation.findFirst({
    where: { slug, status: "PUBLISHED", deletedAt: null },
  });

  const data = (invitation?.data ?? {}) as Partial<InvitationRenderData>;
  const names = data.names || "SEPHÉLIA Digital Invitation";
  const dateLine = [data.date, data.time].filter(Boolean).join(" • ");
  const placeLine = [data.church, data.venue].filter(Boolean).join(" — ");

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#F6EFE3",
        color: "#33221F",
        padding: "56px 72px",
        border: "12px solid #C6A15B",
      }}
    >
      <div
        style={{
          fontSize: 22,
          letterSpacing: "0.24em",
          textTransform: "uppercase",
          color: "#A52E3B",
          fontWeight: 600,
        }}
      >
        SEPHÉLIA ORTHODOX EVENTS
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div
          style={{
            fontSize: 64,
            fontWeight: 600,
            color: "#A52E3B",
            lineHeight: 1.15,
          }}
        >
          {names}
        </div>
        {dateLine && (
          <div style={{ fontSize: 30, color: "#33221F" }}>{dateLine}</div>
        )}
        {placeLine && (
          <div style={{ fontSize: 24, color: "#5C4742" }}>{placeLine}</div>
        )}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: "2px solid #C6A15B",
          paddingTop: 20,
          fontSize: 20,
          color: "#5C4742",
        }}
      >
        <span>Tap to view invitation &amp; RSVP</span>
        <span style={{ color: "#A52E3B", fontWeight: 600 }}>SEPHÉLIA</span>
      </div>
    </div>,
    size
  );
}
