"use client";

import * as React from "react";
import {
  Document,
  Page,
  PDFDownloadLink,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import type { InvoiceDTO } from "@/lib/billing-store";

/**
 * GST-compliant tax invoice PDF for Vidiya Setu subscriptions. Splits CGST + SGST
 * for intra-state schools, IGST for inter-state. Covers the legal mandatory
 * fields: GSTIN, HSN/SAC (998314 for SaaS), invoice number sequence,
 * supplier + recipient details, taxable value, tax rates, total in words.
 */

const VIDIYA_SETU_DETAILS = {
  legalName: "Vidiya Setu Technologies Pvt. Ltd.",
  address: "21 Industrial Area, Phase 7, Mohali, Punjab 160055",
  gstin: "03AABCS1234A1Z5",
  pan: "AABCS1234A",
  cin: "U72200PB2024PTC056789",
  email: "billing@vidiyasetu.school",
  phone: "+91 80100 80100",
  hsnSacCode: "998314", // Information technology consulting services
};

const styles = StyleSheet.create({
  page: { padding: 28, fontSize: 9, fontFamily: "Helvetica", color: "#0F172A" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", paddingBottom: 12, borderBottomWidth: 2, borderBottomColor: "#2563EB" },
  brandStack: { width: "55%" },
  brandTitle: { fontSize: 22, fontFamily: "Helvetica-Bold", color: "#2563EB" },
  brandSub: { fontSize: 8, color: "#64748B", marginTop: 2 },
  brandMeta: { fontSize: 8, color: "#475569", marginTop: 6, lineHeight: 1.5 },
  invoiceLabel: { textAlign: "right", width: "45%" },
  invoiceTitle: { fontSize: 16, fontFamily: "Helvetica-Bold" },
  invoiceMeta: { fontSize: 8, color: "#475569", marginTop: 4, lineHeight: 1.5 },
  partiesRow: { flexDirection: "row", marginTop: 18, gap: 12 },
  partyBox: { flex: 1, padding: 10, backgroundColor: "#F1F5F9", borderRadius: 6 },
  partyLabel: { fontSize: 8, fontFamily: "Helvetica-Bold", color: "#64748B", textTransform: "uppercase", letterSpacing: 0.5 },
  partyValue: { fontSize: 10, fontFamily: "Helvetica-Bold", marginTop: 4 },
  partyMeta: { fontSize: 8, color: "#475569", marginTop: 2, lineHeight: 1.4 },
  table: { marginTop: 20, borderWidth: 1, borderColor: "#E2E8F0", borderRadius: 4 },
  tableHeaderRow: { flexDirection: "row", backgroundColor: "#0F172A", color: "white" },
  th: { padding: 8, fontSize: 8, fontFamily: "Helvetica-Bold", color: "white" },
  tableRow: { flexDirection: "row", borderTopWidth: 1, borderTopColor: "#E2E8F0" },
  td: { padding: 8, fontSize: 9, color: "#0F172A" },
  textRight: { textAlign: "right" },
  totalsBlock: { marginTop: 14, alignSelf: "flex-end", width: "55%" },
  totalsRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  totalsLabel: { fontSize: 9, color: "#475569" },
  totalsValue: { fontSize: 9, fontFamily: "Helvetica-Bold" },
  grand: { backgroundColor: "#2563EB", color: "white", padding: 10, borderRadius: 6, marginTop: 6 },
  grandRow: { flexDirection: "row", justifyContent: "space-between" },
  grandLabel: { fontSize: 11, color: "white" },
  grandValue: { fontSize: 14, fontFamily: "Helvetica-Bold", color: "white" },
  amountWords: { marginTop: 8, fontSize: 8, fontStyle: "italic", color: "#475569" },
  footer: { marginTop: "auto", paddingTop: 14, borderTopWidth: 1, borderTopColor: "#E2E8F0", fontSize: 7, color: "#64748B", lineHeight: 1.5 },
  signatureRow: { flexDirection: "row", justifyContent: "flex-end", marginTop: 24, paddingTop: 4 },
  signatureBox: { width: 180, alignItems: "center" },
  signatureLine: { borderTopWidth: 1, borderTopColor: "#0F172A", paddingTop: 4, fontSize: 8, fontFamily: "Helvetica-Bold", textAlign: "center", width: "100%" },
});

const COL = {
  desc: { width: "50%" },
  hsn: { width: "12%" },
  qty: { width: "10%" },
  rate: { width: "13%" },
  amount: { width: "15%" },
} as const;

function rupees(p: number) {
  return `Rs. ${(p / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function numToWords(n: number): string {
  // Pragmatic Indian-numbering converter for paise → "Rupees ... Only".
  const rupeesInt = Math.floor(n / 100);
  const paise = n % 100;
  const words = inrWords(rupeesInt);
  return paise > 0
    ? `Rupees ${words} and ${inrWords(paise)} Paise Only`
    : `Rupees ${words} Only`;
}

function inrWords(n: number): string {
  if (n === 0) return "Zero";
  const a = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  function under1000(n: number): string {
    if (n < 20) return a[n]!;
    if (n < 100) return `${b[Math.floor(n / 10)]}${n % 10 ? " " + a[n % 10] : ""}`;
    return `${a[Math.floor(n / 100)]} Hundred${n % 100 ? " " + under1000(n % 100) : ""}`;
  }
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n / 100000) % 100);
  const thousand = Math.floor((n / 1000) % 100);
  const remainder = n % 1000;
  const parts: string[] = [];
  if (crore) parts.push(`${under1000(crore)} Crore`);
  if (lakh) parts.push(`${under1000(lakh)} Lakh`);
  if (thousand) parts.push(`${under1000(thousand)} Thousand`);
  if (remainder) parts.push(under1000(remainder));
  return parts.join(" ");
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function InvoiceDocument({ invoice }: { invoice: InvoiceDTO }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.brandStack}>
            <Text style={styles.brandTitle}>Vidiya Setu</Text>
            <Text style={styles.brandSub}>School Management for Indian Schools</Text>
            <Text style={styles.brandMeta}>{VIDIYA_SETU_DETAILS.legalName}</Text>
            <Text style={styles.brandMeta}>{VIDIYA_SETU_DETAILS.address}</Text>
            <Text style={styles.brandMeta}>GSTIN: {VIDIYA_SETU_DETAILS.gstin}  ·  CIN: {VIDIYA_SETU_DETAILS.cin}</Text>
            <Text style={styles.brandMeta}>{VIDIYA_SETU_DETAILS.email}  ·  {VIDIYA_SETU_DETAILS.phone}</Text>
          </View>
          <View style={styles.invoiceLabel}>
            <Text style={styles.invoiceTitle}>TAX INVOICE</Text>
            <Text style={styles.invoiceMeta}>Invoice no: {invoice.number}</Text>
            <Text style={styles.invoiceMeta}>Issue date: {formatDate(invoice.issueDate)}</Text>
            <Text style={styles.invoiceMeta}>Due date: {formatDate(invoice.dueDate)}</Text>
            <Text style={styles.invoiceMeta}>Period: {formatDate(invoice.periodStart)} – {formatDate(invoice.periodEnd)}</Text>
            <Text style={styles.invoiceMeta}>Status: {invoice.status}</Text>
          </View>
        </View>

        <View style={styles.partiesRow}>
          <View style={styles.partyBox}>
            <Text style={styles.partyLabel}>Billed to</Text>
            <Text style={styles.partyValue}>{invoice.schoolName}</Text>
            {invoice.schoolGstin && <Text style={styles.partyMeta}>GSTIN: {invoice.schoolGstin}</Text>}
            <Text style={styles.partyMeta}>Place of supply: {invoice.intraState ? "Punjab (Intra-state)" : "Inter-state"}</Text>
          </View>
          <View style={styles.partyBox}>
            <Text style={styles.partyLabel}>Service category</Text>
            <Text style={styles.partyValue}>SaaS subscription</Text>
            <Text style={styles.partyMeta}>HSN/SAC: {VIDIYA_SETU_DETAILS.hsnSacCode}</Text>
            <Text style={styles.partyMeta}>Billing cycle: {invoice.cycle}</Text>
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.th, COL.desc]}>Description</Text>
            <Text style={[styles.th, COL.hsn]}>HSN</Text>
            <Text style={[styles.th, COL.qty, styles.textRight]}>Qty</Text>
            <Text style={[styles.th, COL.rate, styles.textRight]}>Rate</Text>
            <Text style={[styles.th, COL.amount, styles.textRight]}>Amount</Text>
          </View>
          {invoice.lines.map((line, i) => (
            <View key={i} style={styles.tableRow}>
              <Text style={[styles.td, COL.desc]}>{line.description}</Text>
              <Text style={[styles.td, COL.hsn]}>{VIDIYA_SETU_DETAILS.hsnSacCode}</Text>
              <Text style={[styles.td, COL.qty, styles.textRight]}>{line.quantity.toLocaleString("en-IN")}</Text>
              <Text style={[styles.td, COL.rate, styles.textRight]}>{rupees(line.unitPricePaise)}</Text>
              <Text style={[styles.td, COL.amount, styles.textRight]}>{rupees(line.amountPaise)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.totalsBlock}>
          <View style={styles.totalsRow}>
            <Text style={styles.totalsLabel}>Subtotal</Text>
            <Text style={styles.totalsValue}>{rupees(invoice.subtotalPaise)}</Text>
          </View>
          {invoice.intraState ? (
            <>
              <View style={styles.totalsRow}>
                <Text style={styles.totalsLabel}>CGST @ 9%</Text>
                <Text style={styles.totalsValue}>{rupees(invoice.cgstPaise)}</Text>
              </View>
              <View style={styles.totalsRow}>
                <Text style={styles.totalsLabel}>SGST @ 9%</Text>
                <Text style={styles.totalsValue}>{rupees(invoice.sgstPaise)}</Text>
              </View>
            </>
          ) : (
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>IGST @ 18%</Text>
              <Text style={styles.totalsValue}>{rupees(invoice.igstPaise)}</Text>
            </View>
          )}
          <View style={styles.grand}>
            <View style={styles.grandRow}>
              <Text style={styles.grandLabel}>Total payable</Text>
              <Text style={styles.grandValue}>{rupees(invoice.totalPaise)}</Text>
            </View>
          </View>
          <Text style={styles.amountWords}>{numToWords(invoice.totalPaise)}</Text>
        </View>

        <View style={styles.signatureRow}>
          <View style={styles.signatureBox}>
            <Text style={styles.signatureLine}>For Vidiya Setu Technologies Pvt. Ltd.</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text>Pay via Razorpay link sent on issue, NEFT/RTGS to A/C 0123 4567 8901 (HDFC Mohali, IFSC HDFC0000234), or UPI to billing@vidiyasetu.</Text>
          <Text>This is a system-generated invoice. Subject to Mohali jurisdiction. Late payments incur 1.5% monthly interest after the due date.</Text>
        </View>
      </Page>
    </Document>
  );
}

interface InvoiceDownloadProps {
  invoice: InvoiceDTO;
  className?: string;
  children?: React.ReactNode;
}

interface PDFDownloadRenderArgs {
  loading: boolean;
}

export function InvoiceDownload({ invoice, className, children }: InvoiceDownloadProps) {
  const fileName = `${invoice.number}.pdf`;
  const render = (args: PDFDownloadRenderArgs): React.ReactNode => {
    if (children != null) return children;
    return args.loading ? "Preparing PDF…" : `Download ${invoice.number}.pdf`;
  };
  return (
    <PDFDownloadLink
      document={<InvoiceDocument invoice={invoice} />}
      fileName={fileName}
      className={className}
    >
      {render as unknown as React.ReactNode}
    </PDFDownloadLink>
  );
}
