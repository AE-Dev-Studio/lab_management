import {
  Document,
  Image as PdfImage,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";

import {
  buildReportPages,
  getEnabledColumns,
  computeFlag,
  shouldPinSummaryToBottom,
  type ReportBuilderState,
  type ReportPageChunk,
} from "@/lib/report-builder";

const styles = StyleSheet.create({
  page: {
    paddingTop: 28,
    paddingBottom: 92,
    paddingHorizontal: 28,
    fontSize: 10,
    color: "#0f172a",
    fontFamily: "Helvetica",
    position: "relative",
  },
  watermarkWrap: {
    position: "absolute",
    top: 220,
    left: 0,
    right: 0,
    height: 320,
    alignItems: "center",
    justifyContent: "center",
  },
  watermark: {
    width: 380,
    height: 190,
    objectFit: "contain",
    opacity: 0.045,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottomWidth: 2,
    borderBottomColor: "#16a34a",
    paddingBottom: 10,
    marginBottom: 10,
  },
  headerMain: {
    flexDirection: "row",
    flexGrow: 1,
    alignItems: "center",
  },
  logo: {
    width: 72,
    height: 72,
    objectFit: "contain",
  },
  headerText: {
    marginLeft: 8,
    flexGrow: 1,
  },
  labName: {
    fontSize: 15,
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
  pageMeta: {
    marginTop: 18,
    fontSize: 8,
    color: "#94a3b8",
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
  reportDepartment: {
    fontSize: 8,
    fontWeight: 700,
    color: "#94a3b8",
    textTransform: "uppercase",
  },
  reportTitle: {
    fontSize: 13,
    fontWeight: 700,
    color: "#000000",
    marginTop: 2,
  },
  reportSubtitle: {
    marginTop: 2,
    fontSize: 8.5,
    color: "#475569",
  },
  badge: {
    minWidth: 112,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    backgroundColor: "#ffffff",
    paddingVertical: 6,
    paddingHorizontal: 9,
  },
  badgeLabel: {
    fontSize: 7.5,
    color: "#64748b",
    textTransform: "uppercase",
  },
  badgeValue: {
    marginTop: 3,
    fontSize: 9,
    fontWeight: 500,
    color: "#0f172a",
  },
  infoGrid: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: "#cbd5e1",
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
  infoHeading: {
    fontSize: 8,
    fontWeight: 700,
    color: "#64748b",
    textTransform: "uppercase",
    marginBottom: 6,
  },
  infoLine: {
    flexDirection: "row",
    marginBottom: 5,
  },
  infoLabel: {
    width: 78,
    fontSize: 8.2,
    color: "#64748b",
  },
  infoValue: {
    flexGrow: 1,
    fontSize: 8.6,
    fontWeight: 700,
    color: "#0f172a",
  },
  table: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    marginTop: 10,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#2563eb",
  },
  tableHeaderCell: {
    paddingVertical: 7,
    paddingHorizontal: 6,
    fontSize: 8,
    lineHeight: 1.2,
    fontWeight: 700,
    color: "#ffffff",
    borderRightWidth: 1,
    borderRightColor: "#93c5fd",
    maxLines: 1,
    textOverflow: "ellipsis",
  },
  tableRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
  },
  tableCell: {
    paddingVertical: 7,
    paddingHorizontal: 6,
    fontSize: 8.2,
    lineHeight: 1.2,
    color: "#0f172a",
    borderRightWidth: 1,
    borderRightColor: "#e2e8f0",
    maxLines: 1,
    textOverflow: "ellipsis",
  },
  alertCell: {
    color: "#b91c1c",
    fontWeight: 700,
  },
  alertHigh: {
    color: "#dc2626",
    fontWeight: 700,
  },
  alertLow: {
    color: "#2563eb",
    fontWeight: 700,
  },
  notesBox: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "rgba(255,255,255,0.32)",
    padding: 10,
    marginTop: 8,
  },
  summaryPinned: {
    position: "absolute",
    left: 28,
    right: 28,
    bottom: 94,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  summaryNotes: {
    flexGrow: 1,
    flexBasis: 0,
    paddingRight: 12,
  },
  summarySignature: {
    width: 180,
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 8,
    fontWeight: 700,
    color: "#64748b",
    textTransform: "uppercase",
    marginBottom: 4,
  },
  notesText: {
    fontSize: 7.8,
    lineHeight: 1.35,
    color: "#334155",
  },
  footerRow: {
    position: "absolute",
    left: 28,
    right: 28,
    bottom: 28,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 2,
    borderTopColor: "#16a34a",
    paddingTop: 10,
  },
  footerBrand: {
    flexDirection: "row",
    alignItems: "center",
  },
  footerLogo: {
    width: 44,
    height: 44,
    objectFit: "contain",
  },
  footerBrandText: {
    marginLeft: 10,
  },
  footerLabName: {
    fontSize: 8.5,
    fontWeight: 700,
    color: "#334155",
  },
  footerLabMeta: {
    marginTop: 2,
    fontSize: 7.8,
    color: "#64748b",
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
  pageNumber: {
    marginTop: 4,
    fontSize: 7.8,
    color: "#94a3b8",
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
  const pages = buildReportPages(report.rows);

  return (
    <Document title={`${report.patient.patientName} - ${report.report.title}`}>
      {pages.map((page) => (
        <Page key={page.id} size="A4" style={styles.page}>
          <View style={styles.watermarkWrap}>
            <PdfImage src={logoSrc} style={styles.watermark} />
          </View>
          <PdfHeader report={report} logoSrc={logoSrc} page={page} />
          <PdfPatientMeta report={report} />
          {page.rows.length > 0 ? <PdfTable report={report} page={page} columns={columns} /> : null}
          {page.showSummary ? (
            shouldPinSummaryToBottom(page) ? (
              <View style={styles.summaryPinned}>
                <PdfSummary report={report} />
              </View>
            ) : (
              <PdfSummary report={report} />
            )
          ) : null}
          <PdfFooter report={report} logoSrc={logoSrc} page={page} />
        </Page>
      ))}
    </Document>
  );
}

function PdfHeader({
  report,
  logoSrc,
  page,
}: {
  report: ReportBuilderState;
  logoSrc: string;
  page: ReportPageChunk;
}) {
  return (
    <>
      <View style={styles.header}>
        <View style={styles.headerMain}>
          <PdfImage src={logoSrc} style={styles.logo} />
          <View style={styles.headerText}>
            <Text style={styles.labName}>{report.lab.name}</Text>
            <Text style={styles.labMeta}>{report.lab.addressLine1}</Text>
            <Text style={styles.labMeta}>
              {report.lab.addressLine2} | {report.lab.phone}
            </Text>
          </View>
        </View>
        <View>
          <Text style={styles.registration}>{report.lab.registration}</Text>
          <Text style={styles.pageMeta}>
            Page {page.pageNumber} / {page.totalPages}
          </Text>
        </View>
      </View>

      <View style={styles.headingRow}>
        <View style={styles.reportHeadingBlock}>
          <Text style={styles.reportDepartment}>{report.report.department}</Text>
          <Text style={styles.reportTitle}>{report.report.title}</Text>
          <Text style={styles.reportSubtitle}>{report.report.subtitle}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeLabel}>Report ID</Text>
          <Text style={styles.badgeValue}>{report.report.reportId}</Text>
        </View>
      </View>
    </>
  );
}

function PdfPatientMeta({ report }: { report: ReportBuilderState }) {
  return (
    <View style={styles.infoGrid}>
      <View style={styles.infoColumn}>
        <Text style={styles.infoHeading}>Patient Details</Text>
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
        <Text style={styles.infoHeading}>Specimen Details</Text>
        <View style={styles.infoLine}>
          <Text style={styles.infoLabel}>Sample</Text>
          <Text style={styles.infoValue}>{report.patient.sampleType}</Text>
        </View>
        <View style={styles.infoLine}>
          <Text style={styles.infoLabel}>Department</Text>
          <Text style={styles.infoValue}>{report.report.department}</Text>
        </View>
      </View>
    </View>
  );
}

function PdfTable({
  report,
  page,
  columns,
}: {
  report: ReportBuilderState;
  page: ReportPageChunk;
  columns: ReturnType<typeof getEnabledColumns>;
}) {
  return (
    <View style={styles.table}>
      <View style={[styles.tableHeader, { backgroundColor: report.theme.primaryColor }]}>
        {columns.map((column) => (
          <Text
            key={column.id}
            style={[
              styles.tableHeaderCell,
              {
                width: column.width,
                textAlign: toTextAlign(column.align),
              },
            ]}
          >
            {column.label}
          </Text>
        ))}
      </View>
      {page.rows.map((row) => {
        // Compute flag based on result vs reference range
        const flagValue = computeFlag(row.result, row.referenceRange);
        const isHigh = flagValue === "H";
        const isLow = flagValue === "L";

        return (
          <View key={row.id} wrap={false} style={styles.tableRow}>
            {columns.map((column, index) => {
              let value: string = row[column.field] || "";
              
              // For flag column, show H/L only (not Normal)
              if (column.field === "flag") {
                value = flagValue;
              }
              
              // Determine cell styling
              let cellStyle: any = { ...styles.tableCell, width: column.width, textAlign: toTextAlign(column.align) };
              
              // Result column styling
              if (column.field === "result") {
                if (isHigh) {
                  cellStyle = { ...cellStyle, ...styles.alertHigh };
                } else if (isLow) {
                  cellStyle = { ...cellStyle, ...styles.alertLow };
                }
              }
              
              // Flag column styling
              if (column.field === "flag" && flagValue) {
                cellStyle = isHigh 
                  ? { ...cellStyle, ...styles.alertHigh }
                  : { ...cellStyle, ...styles.alertLow };
              }

              return (
                <Text
                  key={`${row.id}-${column.id}`}
                  style={[
                    cellStyle,
                    {
                      borderRightWidth: index === columns.length - 1 ? 0 : 1,
                    },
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
  );
}

function PdfSummary({ report }: { report: ReportBuilderState }) {
  return (
    <View style={styles.notesBox}>
      <View style={styles.summaryRow}>
        <View style={styles.summaryNotes}>
          <Text style={styles.sectionTitle}>Reviewed By</Text>
          <Text style={styles.notesText}>{report.signatory.reviewedBy}</Text>
          <Text style={styles.notesText}>{report.signatory.designation}</Text>
        </View>
      </View>
    </View>
  );
}

function PdfFooter({
  report,
  logoSrc,
  page,
}: {
  report: ReportBuilderState;
  logoSrc: string;
  page: ReportPageChunk;
}) {
  return (
    <View style={styles.footerRow}>
      <View style={styles.footerBrand}>
        <PdfImage src={logoSrc} style={styles.footerLogo} />
        <View style={styles.footerBrandText}>
          <Text style={styles.footerLabName}>{report.lab.name}</Text>
          <Text style={styles.footerLabMeta}>{report.lab.phone}</Text>
        </View>
      </View>
      <View style={styles.signatureBlock}>
        <Text style={styles.pageNumber}>
          Page {page.pageNumber} of {page.totalPages}
        </Text>
      </View>
    </View>
  );
}
