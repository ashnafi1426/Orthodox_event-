import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const COPY: Record<
  string,
  { eyebrow: string; title: string; subtitle: string }
> = {
  en: {
    eyebrow: "ETHIOPIAN ORTHODOX EVENT PLANNING",
    title: "SEPHÉLIA Orthodox Events",
    subtitle: "Celebrating Faith. Honoring Heritage. Creating Memories.",
  },
  am: {
    eyebrow: "የኢትዮጵያ ኦርቶዶክስ ዝግጅት እቅድ",
    title: "ሴፌሊያ የኦርቶዶክስ ዝግጅቶች",
    subtitle: "እምነትን ማክበር። ቅርስን ማላቅ። ትውስታን መፍጠር።",
  },
  om: {
    eyebrow: "QOPHII AYYAANOTA ORTODOKSII ITOOPHIYAA",
    title: "SEPHÉLIA Orthodox Events",
    subtitle: "Amantii Kabajuu. Duudhaa Guddisuu. Yaadannoo Uumuu.",
  },
};

export default async function LocaleOpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const c = locale === "am" ? COPY.am! : locale === "om" ? COPY.om! : COPY.en!;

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
        padding: "64px 72px",
        border: "10px solid #C6A15B",
      }}
    >
      <div
        style={{
          fontSize: 22,
          letterSpacing: "0.2em",
          color: "#A52E3B",
          fontWeight: 600,
        }}
      >
        {c.eyebrow}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ fontSize: 64, fontWeight: 600, color: "#A52E3B" }}>
          {c.title}
        </div>
        <div style={{ fontSize: 30, color: "#33221F" }}>{c.subtitle}</div>
      </div>
      <div
        style={{
          borderTop: "2px solid #C6A15B",
          paddingTop: 20,
          fontSize: 20,
          color: "#5C4742",
        }}
      >
        sephelia.com
      </div>
    </div>,
    size
  );
}
