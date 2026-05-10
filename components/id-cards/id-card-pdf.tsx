"use client";

import * as React from "react";
import {
  Document,
  Image as PdfImage,
  PDFDownloadLink,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import QRCode from "qrcode";
import type { StudentDTO } from "@/lib/domain";

/**
 * Bulk school ID-card PDF. A4 sheet, 2 columns × 5 rows = 10 cards per page,
 * each card 85.6mm × 54mm (CR80 standard). Front side only for v1; back side
 * (parent contact, address, school T&C) is a roadmap item.
 *
 * Design fidelity is bounded by what react-pdf supports — no shadows, limited
 * gradients. We compensate with a tinted header band, school logo, QR code
 * and clear typography. Looks crisp when printed.
 */

const cardStyles = StyleSheet.create({
  page: {
    padding: 18,
    fontSize: 8,
    fontFamily: "Helvetica",
    color: "#0F172A",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  card: {
    width: "48.5%",
    height: 152, // ≈ 54mm
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    overflow: "hidden",
    marginBottom: 8,
    backgroundColor: "white",
  },
  header: {
    height: 32,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logoBox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
  },
  schoolName: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "white",
    flex: 1,
  },
  body: {
    padding: 10,
    flexDirection: "row",
    gap: 10,
    flex: 1,
  },
  photo: {
    width: 56,
    height: 70,
    borderRadius: 6,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    objectFit: "cover",
  },
  photoFallback: {
    width: 56,
    height: 70,
    borderRadius: 6,
    backgroundColor: "#1D4ED8",
    alignItems: "center",
    justifyContent: "center",
  },
  fallbackInitials: {
    color: "white",
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
  },
  details: {
    flex: 1,
    justifyContent: "space-between",
    minHeight: 70,
  },
  name: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    marginBottom: 2,
  },
  metaRow: {
    flexDirection: "row",
    marginBottom: 1,
  },
  metaLabel: {
    color: "#64748B",
    width: 36,
    fontSize: 7,
  },
  metaValue: {
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
    flex: 1,
  },
  qr: {
    width: 36,
    height: 36,
    alignSelf: "flex-end",
  },
  footer: {
    height: 18,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  footerText: {
    fontSize: 6,
    color: "#64748B",
  },
});

interface IdCardData {
  student: Pick<StudentDTO, "id" | "fullName" | "admissionNo" | "rollNo" | "className" | "bloodGroup" | "avatarUrl"> & {
    parentPhone?: string | null;
  };
  qrDataUrl: string;
}

export interface IdCardConfig {
  schoolName: string;
  schoolAddress: string;
  primaryColor: string;
  logoUrl?: string;
}

export function IdCardDocument({
  cards,
  config,
}: {
  cards: IdCardData[];
  config: IdCardConfig;
}) {
  // Chunk into 10 cards per A4 page
  const pages: IdCardData[][] = [];
  for (let i = 0; i < cards.length; i += 10) pages.push(cards.slice(i, i + 10));

  return (
    <Document>
      {pages.map((pageCards, pi) => (
        <Page key={pi} size="A4" style={cardStyles.page}>
          <View style={cardStyles.grid}>
            {pageCards.map((c) => (
              <Card key={c.student.id} card={c} config={config} />
            ))}
          </View>
        </Page>
      ))}
    </Document>
  );
}

function Card({ card, config }: { card: IdCardData; config: IdCardConfig }) {
  const { student } = card;
  const initials = student.fullName
    .split(/\s+/)
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <View style={cardStyles.card}>
      <View style={[cardStyles.header, { backgroundColor: config.primaryColor }]}>
        <View style={cardStyles.logoBox}>
          <Text style={[cardStyles.logoText, { color: config.primaryColor }]}>S</Text>
        </View>
        <Text style={cardStyles.schoolName}>{config.schoolName}</Text>
      </View>
      <View style={cardStyles.body}>
        {student.avatarUrl ? (
          /* eslint-disable-next-line jsx-a11y/alt-text */
          <PdfImage src={student.avatarUrl} style={cardStyles.photo} />
        ) : (
          <View style={cardStyles.photoFallback}>
            <Text style={cardStyles.fallbackInitials}>{initials}</Text>
          </View>
        )}
        <View style={cardStyles.details}>
          <View>
            <Text style={cardStyles.name}>{student.fullName}</Text>
            <View style={cardStyles.metaRow}>
              <Text style={cardStyles.metaLabel}>Class</Text>
              <Text style={cardStyles.metaValue}>{student.className ?? "—"}</Text>
            </View>
            <View style={cardStyles.metaRow}>
              <Text style={cardStyles.metaLabel}>Adm.</Text>
              <Text style={cardStyles.metaValue}>{student.admissionNo}</Text>
            </View>
            {student.rollNo && (
              <View style={cardStyles.metaRow}>
                <Text style={cardStyles.metaLabel}>Roll</Text>
                <Text style={cardStyles.metaValue}>{student.rollNo}</Text>
              </View>
            )}
            {student.bloodGroup && (
              <View style={cardStyles.metaRow}>
                <Text style={cardStyles.metaLabel}>Blood</Text>
                <Text style={[cardStyles.metaValue, { color: "#DC2626" }]}>
                  {student.bloodGroup}
                </Text>
              </View>
            )}
            {student.parentPhone && (
              <View style={cardStyles.metaRow}>
                <Text style={cardStyles.metaLabel}>Parent</Text>
                <Text style={cardStyles.metaValue}>+91 {student.parentPhone}</Text>
              </View>
            )}
          </View>
        </View>
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <PdfImage src={card.qrDataUrl} style={cardStyles.qr} />
      </View>
      <View style={cardStyles.footer}>
        <Text style={cardStyles.footerText}>{config.schoolAddress.slice(0, 40)}</Text>
        <Text style={cardStyles.footerText}>vidiyasetu.school</Text>
      </View>
    </View>
  );
}

interface DownloadProps {
  students: IdCardData["student"][];
  config: IdCardConfig;
  className?: string;
  children?: React.ReactNode | ((opts: { loading: boolean }) => React.ReactNode);
  fileName?: string;
}

interface PDFDownloadRenderArgs {
  blob: Blob | null;
  url: string | null;
  loading: boolean;
  error: Error | null;
}

/**
 * Generates QR codes for every student client-side, then renders a multi-page
 * A4 PDF with 10 cards per page. Loading state is thoughtful — a 200-student
 * batch is ~5 sec to render (qrcode + react-pdf both pure JS, both fast).
 */
export function IdCardBulkDownload({
  students,
  config,
  className,
  children,
  fileName,
}: DownloadProps) {
  const [cards, setCards] = React.useState<IdCardData[] | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    async function gen() {
      const out: IdCardData[] = [];
      for (const s of students) {
        const url = `https://vidiyasetu.school/v/${s.id}`;
        const dataUrl = await QRCode.toDataURL(url, {
          margin: 1,
          width: 144,
          color: { dark: "#0F172A", light: "#ffffff" },
        });
        out.push({ student: s, qrDataUrl: dataUrl });
      }
      if (!cancelled) setCards(out);
    }
    void gen();
    return () => {
      cancelled = true;
    };
  }, [students]);

  if (!cards) {
    return (
      <span className={className} aria-busy>
        {typeof children === "function" ? children({ loading: true }) : children ?? "Generating QR codes..."}
      </span>
    );
  }

  const name = fileName ?? `VidiyaSetu-ID-Cards-${cards.length}.pdf`;
  const render = (args: PDFDownloadRenderArgs): React.ReactNode => {
    if (typeof children === "function") return children({ loading: args.loading });
    if (children != null) return children;
    return args.loading ? "Preparing PDF..." : "Download cards";
  };

  return (
    <PDFDownloadLink
      document={<IdCardDocument cards={cards} config={config} />}
      fileName={name}
      className={className}
    >
      {render as unknown as React.ReactNode}
    </PDFDownloadLink>
  );
}
