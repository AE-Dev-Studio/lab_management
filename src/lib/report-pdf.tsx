import {
  Document,
  Image as PdfImage,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";

import {
  getEnabledColumns,
  isFlagged,
  type ReportBuilderState,
} from "@/lib/report-builder";

const styles = StyleSheet.create({
  page: {
    paddingTop: 28,
    paddingBottom: 28,
    paddingHorizontal: 28,
    fontSize: 10,
    color: "#0f172a",
    fontFamily: "Helvetica",
    position: "relative",
  },
  watermark: {
    position: "absolute",
    width: 240,
    height: 240,
    top: 320,
    left: 178,
    opacity: 0.06,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottomWidth: 1,
    borderBottomColor: "#dbeafe",
    paddingBottom: 10,
    marginBottom: 10,
  },
  headerMain: {
    flexDirection: "row",
    flexGrow: 1,
    alignItems: "flex-start",
  },
  logo: {
    width: 46,
    height: 46,
  },
  headerText: {
    marginLeft: 12,
    flexGrow: 1,
  },
  labName: {
    fontSize: 16,
    fontWeight: 700,
    color: "#000000",
  },
  labMeta: {
    marginTop: 2,
    fontSize: 8.5,
    color: "#475569",
  },
  registration: {
    fontSize: 8,
    fontWeight: 700,
    color: "#2563eb",
  },
  headingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  reportHeadingBlock: {
    maxWidth: 340,
  },
  reportTitle: {
    fontSize: 13,
    fontWeight: 700,
    color: "#000000",
  },
  reportSubtitle: {
    marginTop: 2,
    fontSize: 8.5,
    color: "#475569",
  },
  badge: {
    minWidth: 112,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    backgroundColor: "#eff6ff",
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  badgeLabel: {
    fontSize: 8,
    color: "#2563eb",
    textTransform: "uppercase",
  },
  badgeValue: {
    marginTop: 4,
    fontSize: 10,
    fontWeight: 700,
    color: "#0f172a",
  },
  infoGrid: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    marginBottom: 10,
  },
  infoColumn: {
    flexGrow: 1,
    flexBasis: 0,
    paddingVertical: 9,
    paddingHorizontal: 11,
  },
  infoColumnDivider: {
    borderLeftWidth: 1,
    borderLeftColor: "#e2e8f0",
  },
  infoLine: {
    flexDirection: "row",
    marginBottom: 5,
  },
  infoLabel: {
    width: 78,
    fontSize: 8.3,
    color: "#64748b",
  },
  infoValue: {
    flexGrow: 1,
    fontSize: 8.7,
    fontWeight: 700,
    color: "#0f172a",
  },
  sectionTitle: {
    fontSize: 9.5,
    fontWeight: 700,
    color: "#1e293b",
    marginBottom: 7,
  },
  table: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 10,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#2563eb",
  },
  tableHeaderCell: {
    paddingVertical: 7,
    paddingHorizontal: 6,
    fontSize: 8,
    fontWeight: 700,
    color: "#ffffff",
    borderRightWidth: 1,
    borderRightColor: "#93c5fd",
  },
  tableRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    backgroundColor: "#ffffff",
  },
  tableCell: {
    paddingVertical: 7,
    paddingHorizontal: 6,
    fontSize: 8.2,
    color: "#0f172a",
    borderRightWidth: 1,
    borderRightColor: "#e2e8f0",
  },
  alertCell: {
    color: "#b91c1c",
    fontWeight: 700,
  },
  notesBox: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  notesText: {
    fontSize: 8.5,
    lineHeight: 1.45,
    color: "#334155",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "flex-end",
  },
  signatureBlock: {
    width: 210,
    alignItems: "center",
  },
  signatureRule: {
    width: "100%",
    borderTopWidth: 1,
    borderTopColor: "#94a3b8",
    marginBottom: 6,
  },
  signatureName: {
    fontSize: 9.5,
    fontWeight: 700,
    color: "#0f172a",
  },
  signatureRole: {
    marginTop: 3,
    fontSize: 8.2,
    color: "#64748b",
  },
});

function toTextAlign(align: "left" | "center" | "right") {
  return align;
}

export function BloodTestReportPdf({
  report,
  logoSrc,
}: {
  report: ReportBuilderState;
  logoSrc: string;
}) {
  const columns = getEnabledColumns(report.columns);
  const primary = report.theme.primaryColor;
  const accent = report.theme.accentColor;

  return (
    <Document title={`${report.patient.patientName} - ${report.report.title}`}>
      <Page size="A4" style={styles.page}>
        <PdfImage src={logoSrc} style={styles.watermark} />

        <View style={styles.header}>
          <View style={styles.headerMain}>
            <PdfImage src={logoSrc} style={styles.logo} />
            <View style={styles.headerText}>
              <Text style={[styles.labName, { color: accent }]}>{report.lab.name}</Text>
              <Text style={styles.labMeta}>{report.lab.addressLine1}</Text>
              <Text style={styles.labMeta}>
                {report.lab.addressLine2} | {report.lab.phone}
              </Text>
            </View>
          </View>
          <Text style={[styles.registration, { color: primary }]}>{report.lab.registration}</Text>
        </View>

        <View style={styles.headingRow}>
          <View style={styles.reportHeadingBlock}>
            <Text style={[styles.reportTitle, { color: accent }]}>{report.report.title}</Text>
            <Text style={styles.reportSubtitle}>
              {report.report.subtitle} | {report.report.department}
            </Text>
          </View>
          <View style={styles.badge}>
            <Text style={[styles.badgeLabel, { color: primary }]}>Report ID</Text>
            <Text style={styles.badgeValue}>{report.report.reportId}</Text>
          </View>
        </View>

        <View style={styles.infoGrid}>
          <View style={styles.infoColumn}>
            <View style={styles.infoLine}>
              <Text style={styles.infoLabel}>Patient</Text>
              <Text style={styles.infoValue}>{report.patient.patientName}</Text>
            </View>
            <View style={styles.infoLine}>
              <Text style={styles.infoLabel}>Patient ID</Text>
              <Text style={styles.infoValue}>{report.patient.patientId}</Text>
            </View>
            <View style={styles.infoLine}>
              <Text style={styles.infoLabel}>Age / Sex</Text>
              <Text style={styles.infoValue}>{report.patient.age} / {report.patient.sex}</Text>
            </View>
            <View style={styles.infoLine}>
              <Text style={styles.infoLabel}>Referred By</Text>
              <Text style={styles.infoValue}>{report.patient.referredBy}</Text>
            </View>
          </View>
          <View style={[styles.infoColumn, styles.infoColumnDivider]}>
            <View style={styles.infoLine}>
              <Text style={styles.infoLabel}>Sample</Text>
              <Text style={styles.infoValue}>{report.patient.sampleType}</Text>
            </View>
            <View style={styles.infoLine}>
              <Text style={styles.infoLabel}>Collected</Text>
              <Text style={styles.infoValue}>{report.report.collectedAt}</Text>
            </View>
            <View style={styles.infoLine}>
              <Text style={styles.infoLabel}>Reported</Text>
              <Text style={styles.infoValue}>{report.report.reportedAt}</Text>
            </View>
            <View style={styles.infoLine}>
              <Text style={styles.infoLabel}>Department</Text>
              <Text style={styles.infoValue}>{report.report.department}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Observed Values</Text>
        <View style={styles.table}>
          <View style={[styles.tableHeader, { backgroundColor: primary }]}>
            {columns.map((column) => (
              <Text
                key={column.id}
                style={[
                  styles.tableHeaderCell,
                  {
                    flexGrow: column.width,
                    flexShrink: 0,
                    flexBasis: 0,
                    textAlign: toTextAlign(column.align),
                  },
                ]}
              >
                {column.label}
              </Text>
            ))}
          </View>
          {report.rows.map((row) => {
            const rowFlagged = isFlagged(row.flag);
            return (
              <View key={row.id} style={styles.tableRow}>
                {columns.map((column, index) => {
                  const value = row[column.field];
                  const alertStyle =
                    rowFlagged && (column.field === "result" || column.field === "flag")
                      ? styles.alertCell
                      : {};

                  return (
                    <Text
                      key={`${row.id}-${column.id}`}
                      style={[
                        styles.tableCell,
                        {
                          flexGrow: column.width,
                          flexShrink: 0,
                          flexBasis: 0,
                          textAlign: toTextAlign(column.align),
                          borderRightWidth: index === columns.length - 1 ? 0 : 1,
                        },
                        alertStyle,
                      ]}
                    >
                      {value}
                    </Text>
                  );
                })}
              </View>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>Remarks</Text>
        <View style={styles.notesBox}>
          <Text style={styles.notesText}>{report.signatory.remarks}</Text>
        </View>

        <View style={styles.footerRow}>
          <View style={styles.signatureBlock}>
            <View style={styles.signatureRule} />
            <Text style={styles.signatureName}>{report.signatory.reviewedBy}</Text>
            <Text style={styles.signatureRole}>{report.signatory.designation}</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}
