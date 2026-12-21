import { Document, Image, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { paddingTop: 42, paddingBottom: 48, paddingHorizontal: 46, fontFamily: "Times-Roman", fontSize: 11, color: "#171717" },
  header: { flexDirection: "row", alignItems: "center", paddingBottom: 12, borderBottomWidth: 1.5, borderBottomColor: "#244968", marginBottom: 18 },
  logo: { width: 66, height: 35, objectFit: "contain", marginRight: 12 },
  title: { flex: 1, fontFamily: "Times-Bold", fontSize: 17 },
  heading: { fontFamily: "Times-Bold", fontSize: 13, marginTop: 15, marginBottom: 6 },
  subheading: { fontFamily: "Times-Bold", fontSize: 11, marginTop: 6, marginBottom: 2 },
  identity: { flexDirection: "row", marginBottom: 3 },
  label: { width: 115, fontFamily: "Times-Bold" },
  value: { flex: 1 },
  body: { marginBottom: 5, lineHeight: 1.4 },
  section: { marginBottom: 9 },
  signature: { marginTop: 12 },
  signatureImage: { width: 100, height: 48, objectFit: "contain", objectPosition: "left" },
  signatureSpace: { height: 48 },
  link: { color: "#174f84", textDecoration: "underline", marginBottom: 5 },
  footer: { position: "absolute", bottom: 22, left: 46, right: 46, textAlign: "right", fontSize: 9, color: "#555" },
});

function Footer() {
  return <Text fixed style={styles.footer} render={({ pageNumber, totalPages }) => `Halaman ${pageNumber} / ${totalPages}`}>Halaman</Text>;
}

export default function AuditReportPdfDocument({ data, logos = [], signature }) {
  return (
    <Document title="Laporan Audit Cabang & Depo" subject="Laporan Audit">
      <Page size="A4" orientation="portrait" style={styles.page} wrap>
        <View style={styles.header}>
          {logos.map((logo) => <Image key={logo} src={logo} style={styles.logo} />)}
          <Text style={styles.title}>Laporan Audit Cabang & Depo</Text>
        </View>
        {[
          ["Auditor", data.auditor], ["Cabang/Depo", data.location],
          ["Periode kunjungan", data.period], ["Tujuan kunjungan", data.type],
        ].map(([label, value]) => (
          <View key={label} style={styles.identity}>
            <Text style={styles.label}>{label}</Text><Text style={styles.value}>: {value}</Text>
          </View>
        ))}
        <Text style={styles.heading} minPresenceAhead={35}>Hasil Audit</Text>
        {data.sections.map((section, index) => (
          <View key={section.id} style={styles.section}>
            <Text style={styles.subheading} minPresenceAhead={25}>{index + 1}. {section.name}</Text>
            <Text style={styles.subheading} minPresenceAhead={15}>Laporan</Text>
            <Text style={styles.body}>{section.report || "-"}</Text>
            <Text style={styles.subheading} minPresenceAhead={15}>Rekomendasi</Text>
            <Text style={styles.body}>{section.recommendation || "-"}</Text>
          </View>
        ))}
        <Text style={styles.heading} minPresenceAhead={30}>Tanggapan PIC</Text>
        {data.responses.length ? data.responses.map((response) => (
          <View key={response.id} style={styles.section}>
            <Text style={styles.subheading} minPresenceAhead={20}>{response.name} · {response.date}</Text>
            <Text style={styles.body}>Section: {response.sections.join(", ")}</Text>
            <Text style={styles.body}>{response.text || "-"}</Text>
          </View>
        )) : <Text>-</Text>}
        <Text style={styles.heading} minPresenceAhead={30}>Final Review</Text>
        <Text style={styles.body}>{data.review?.name ?? "PIC Auditor"} · {data.review?.date ?? "-"}</Text>
        <Text style={styles.body}>{data.review?.text || "-"}</Text>
        <View style={styles.signature} wrap={false}>
          <Text>Diselesaikan pada {data.completed}</Text>
          {signature ? <Image src={signature} style={styles.signatureImage} /> : <View style={styles.signatureSpace} />}
          <Text style={styles.subheading}>{data.auditor}</Text>
          <Text>Auditor</Text>
        </View>
        <Footer />
      </Page>
      {data.attachments.length > 0 && (
        <Page size="A4" orientation="portrait" style={styles.page} wrap>
          <Text style={styles.heading}>Daftar Lampiran</Text>
          <Text style={styles.body}>Buka nama file untuk melihat lampiran melalui aplikasi.</Text>
          {data.attachments.map((attachment) => (
            <View key={attachment.id} style={styles.section}>
              <Text style={styles.subheading} minPresenceAhead={16}>{attachment.section}</Text>
              <Link src={attachment.url} style={styles.link}>{attachment.name}</Link>
            </View>
          ))}
          <Footer />
        </Page>
      )}
    </Document>
  );
}
