"use client";

import * as React from "react";
import {
  Document,
  PDFDownloadLink,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import type { ReceiptDTO } from "@/lib/fees-store";
import { rupeesToWordsLine } from "@/lib/number-to-words";
import { formatINR, formatDate } from "@/lib/utils";

// react-pdf doesn't ship Inter — use bundled Helvetica family for reliability.
// (Custom fonts work but require a TTF — keeping things bundle-free.)
const styles = StyleSheet.create({
  page: { padding: 28, fontSize: 10, color: "#0F172A", fontFamily: "Helvetica" },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", borderBottomWidth: 1, borderBottomColor: "#E2E8F0", paddingBottom: 12 },
  schoolBlock: { flex: 1, alignItems: "center" },
  schoolName: { fontSize: 14, fontFamily: "Helvetica-Bold", color: "#0F172A" },
  schoolAddress: { marginTop: 2, fontSize: 9, color: "#475569" },
  logoBox: { width: 44, height: 44, borderRadius: 8, backgroundColor: "#2563EB", alignItems: "center", justifyContent: "center" },
  logoText: { color: "white", fontSize: 10, fontFamily: "Helvetica-Bold", letterSpacing: 1 },
  receiptBlock: { width: 110, alignItems: "flex-end" },
  receiptTitle: { fontSize: 10, color: "#64748B", letterSpacing: 1.2 },
  receiptNo: { marginTop: 2, fontSize: 12, fontFamily: "Helvetica-Bold" },
  metaRow: { marginTop: 16, flexDirection: "row" },
  metaCol: { flex: 1 },
  metaLabel: { fontSize: 8, color: "#64748B", textTransform: "uppercase", letterSpacing: 1 },
  metaValue: { marginTop: 2, fontSize: 10, fontFamily: "Helvetica-Bold" },

  studentBox: { marginTop: 14, padding: 12, borderRadius: 6, backgroundColor: "#F8FAFC", borderWidth: 1, borderColor: "#E2E8F0" },
  studentTitle: { fontSize: 8, color: "#64748B", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 },
  studentRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 2 },
  studentLabel: { color: "#64748B" },
  studentValue: { fontFamily: "Helvetica-Bold" },

  table: { marginTop: 16, borderRadius: 6, borderWidth: 1, borderColor: "#E2E8F0", overflow: "hidden" },
  thead: { flexDirection: "row", backgroundColor: "#F1F5F9", paddingVertical: 8, paddingHorizontal: 10 },
  th: { fontSize: 8, color: "#475569", textTransform: "uppercase", letterSpacing: 1, fontFamily: "Helvetica-Bold" },
  thItem: { flex: 4 },
  thPeriod: { flex: 2 },
  thAmt: { flex: 2, textAlign: "right" },
  trow: { flexDirection: "row", paddingVertical: 8, paddingHorizontal: 10, borderTopWidth: 1, borderTopColor: "#E2E8F0" },
  td: { fontSize: 10 },
  tdItem: { flex: 4 },
  tdPeriod: { flex: 2, color: "#64748B" },
  tdAmt: { flex: 2, textAlign: "right", fontFamily: "Helvetica-Bold" },
  tfoot: { flexDirection: "row", paddingVertical: 10, paddingHorizontal: 10, borderTopWidth: 2, borderTopColor: "#0F172A", backgroundColor: "#F8FAFC" },
  totalLabel: { flex: 6, fontFamily: "Helvetica-Bold" },
  totalAmt: { flex: 2, textAlign: "right", fontFamily: "Helvetica-Bold" },

  amountWords: { marginTop: 10, fontSize: 9, fontStyle: "italic", color: "#475569" },

  paymentBlock: { marginTop: 14, flexDirection: "row", gap: 14 },
  paymentCard: { flex: 1, padding: 10, borderRadius: 6, backgroundColor: "#EFF6FF", borderWidth: 1, borderColor: "#BFDBFE" },
  paymentLabel: { fontSize: 8, color: "#1D4ED8", textTransform: "uppercase", letterSpacing: 1 },
  paymentValue: { marginTop: 3, fontSize: 11, color: "#0F172A", fontFamily: "Helvetica-Bold" },

  signatureRow: { marginTop: 26, flexDirection: "row", alignItems: "flex-end" },
  qrBox: { width: 70, height: 70, backgroundColor: "white", borderWidth: 1, borderColor: "#E2E8F0", borderRadius: 6, alignItems: "center", justifyContent: "center" },
  qrLabel: { fontSize: 7, marginTop: 2, color: "#64748B" },
  spacer: { flex: 1 },
  signature: { width: 160, alignItems: "flex-end" },
  signatureLine: { width: 160, borderTopWidth: 1, borderTopColor: "#0F172A", marginTop: 22, paddingTop: 4, fontSize: 9, color: "#475569", textAlign: "right" },

  footer: { marginTop: 28, paddingTop: 8, borderTopWidth: 1, borderTopColor: "#E2E8F0", fontSize: 8, color: "#94A3B8", textAlign: "center" },
});

export function ReceiptDocument({ receipt }: { receipt: ReceiptDTO }) {
  const rupees = receipt.amount / 100;

  return (
    <Document>
      <Page size="A5" style={styles.page}>
        {/* Header */}
        <View style={styles.topRow}>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>VIDIYA_SETU</Text>
          </View>
          <View style={styles.schoolBlock}>
            <Text style={styles.schoolName}>{receipt.schoolName}</Text>
            <Text style={styles.schoolAddress}>{receipt.schoolAddress}</Text>
          </View>
          <View style={styles.receiptBlock}>
            <Text style={styles.receiptTitle}>RECEIPT</Text>
            <Text style={styles.receiptNo}>#{receipt.receiptNo}</Text>
          </View>
        </View>

        {/* Meta */}
        <View style={styles.metaRow}>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>Receipt No.</Text>
            <Text style={styles.metaValue}>{receipt.receiptNo}</Text>
          </View>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>Date</Text>
            <Text style={styles.metaValue}>{formatDate(receipt.collectedAt)}</Text>
          </View>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>Issued by</Text>
            <Text style={styles.metaValue}>{receipt.collectedBy}</Text>
          </View>
        </View>

        {/* Student box */}
        <View style={styles.studentBox}>
          <Text style={styles.studentTitle}>Student details</Text>
          <View style={styles.studentRow}>
            <Text style={styles.studentLabel}>Name</Text>
            <Text style={styles.studentValue}>{receipt.studentName}</Text>
          </View>
          <View style={styles.studentRow}>
            <Text style={styles.studentLabel}>Class</Text>
            <Text style={styles.studentValue}>{receipt.className ?? "—"}</Text>
          </View>
          <View style={styles.studentRow}>
            <Text style={styles.studentLabel}>Admission no.</Text>
            <Text style={styles.studentValue}>{receipt.studentId.replace(/^stu_/, "")}</Text>
          </View>
          {receipt.parentName && (
            <View style={styles.studentRow}>
              <Text style={styles.studentLabel}>Parent</Text>
              <Text style={styles.studentValue}>{receipt.parentName}</Text>
            </View>
          )}
        </View>

        {/* Items */}
        <View style={styles.table}>
          <View style={styles.thead}>
            <Text style={[styles.th, styles.thItem]}>Item</Text>
            <Text style={[styles.th, styles.thPeriod]}>Period</Text>
            <Text style={[styles.th, styles.thAmt]}>Amount</Text>
          </View>
          {receipt.items.map((it, i) => (
            <View key={i} style={styles.trow}>
              <Text style={[styles.td, styles.tdItem]}>{it.name}</Text>
              <Text style={[styles.td, styles.tdPeriod]}>{it.period}</Text>
              <Text style={[styles.td, styles.tdAmt]}>{formatINR(it.amount / 100)}</Text>
            </View>
          ))}
          <View style={styles.tfoot}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalAmt}>{formatINR(rupees)}</Text>
          </View>
        </View>

        <Text style={styles.amountWords}>{rupeesToWordsLine(rupees)}</Text>

        {/* Payment + reference */}
        <View style={styles.paymentBlock}>
          <View style={styles.paymentCard}>
            <Text style={styles.paymentLabel}>Payment method</Text>
            <Text style={styles.paymentValue}>{receipt.method}</Text>
          </View>
          <View style={styles.paymentCard}>
            <Text style={styles.paymentLabel}>Reference</Text>
            <Text style={styles.paymentValue}>{receipt.reference ?? "—"}</Text>
          </View>
        </View>

        {/* Signature + QR placeholder */}
        <View style={styles.signatureRow}>
          <View>
            <View style={styles.qrBox}>
              <Text style={{ fontSize: 7, color: "#64748B" }}>QR</Text>
              <Text style={{ fontSize: 7, color: "#64748B", marginTop: 2 }}>verify</Text>
              {/* TODO(prod): real QR code via 'qrcode' lib; for now placeholder */}
            </View>
            <Text style={styles.qrLabel}>vidiyasetu.app/r/{receipt.receiptNo}</Text>
          </View>
          <View style={styles.spacer} />
          <View style={styles.signature}>
            <Text style={styles.signatureLine}>Authorized signature</Text>
          </View>
        </View>

        <Text style={styles.footer}>
          This is a computer-generated receipt and does not require a physical signature.
        </Text>
      </Page>
    </Document>
  );
}

interface DownloadProps {
  receipt: ReceiptDTO;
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

/** Wraps PDFDownloadLink with our render — just a download trigger. */
export function ReceiptDownloadLink({ receipt, className, children, fileName }: DownloadProps) {
  const name = fileName ?? `VidiyaSetu-Receipt-${receipt.receiptNo}.pdf`;
  const render = (args: PDFDownloadRenderArgs): React.ReactNode => {
    if (typeof children === "function") return children({ loading: args.loading });
    if (children != null) return children;
    return args.loading ? "Preparing..." : "Download receipt";
  };
  return (
    // PDFDownloadLink children typing is loose; cast helps TS.
    <PDFDownloadLink document={<ReceiptDocument receipt={receipt} />} fileName={name} className={className}>
      {render as unknown as React.ReactNode}
    </PDFDownloadLink>
  );
}
