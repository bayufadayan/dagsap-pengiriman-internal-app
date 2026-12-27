import { Document, Image, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { Fragment } from "react";

const styles = StyleSheet.create({
  page: { paddingTop: 58, paddingBottom: 68, paddingHorizontal: 62, fontFamily: "Helvetica", fontSize: 10, color: "#111" },
  frame: { position: "absolute", top: 40, bottom: 40, left: 40, right: 40, borderWidth: 1 },
  header: { flexDirection: "row", borderWidth: 1, marginBottom: 14, alignItems: "stretch" },
  logoBox: { width: 76, justifyContent: "center", padding: 5 },
  logo: { width: 66, height: 38, objectFit: "contain" },
  headerTitle: { flex: 1, borderLeftWidth: 1, borderRightWidth: 1, textAlign: "center" },
  title: { fontFamily: "Helvetica-Bold", padding: 7 },
  company: { fontFamily: "Helvetica-Bold", borderTopWidth: 1, padding: 7 },
  identity: { flexDirection: "row", marginBottom: 3 },
  label: { width: 120, fontFamily: "Helvetica-Bold" },
  value: { flex: 1 },
  heading: { fontFamily: "Helvetica-Bold", fontSize: 11, marginTop: 13, marginBottom: 5 },
  subheading: { fontFamily: "Helvetica-Bold", marginTop: 7, marginBottom: 5 },
  box: { borderWidth: 1, padding: 7, marginBottom: 6 },
  signature: { marginTop: 12, alignSelf: "flex-end", width: 190, alignItems: "flex-end", textAlign: "right" },
  auditorSignature: { marginTop: 18, width: 190, alignItems: "flex-start", textAlign: "left" },
  signatureImage: { width: 100, height: 48, objectFit: "contain" },
  signaturePlaceholder: { height: 48, paddingTop: 15 },
  signatureName: { fontFamily: "Helvetica-Bold", marginTop: 2 },
  link: { color: "#174f84", textDecoration: "underline", marginBottom: 5 },
  footer: { position: "absolute", bottom: 22, right: 42, fontSize: 9, color: "#555" },
});

function Signature({ name, position, location, date, url, signatures, auditor = false }) {
  return (
    <View style={auditor ? styles.auditorSignature : styles.signature} wrap={false}>
      <Text>{location}, {date}</Text>
      {url && signatures[url]
        ? <Image src={signatures[url]} style={styles.signatureImage} />
        : <Text style={styles.signaturePlaceholder}>[Tanda Tangan]</Text>}
      <Text style={styles.signatureName}>{name}</Text>
      <Text>{position}</Text>
    </View>
  );
}

function Frame() {
  return <><View fixed style={styles.frame} /><Text fixed style={styles.footer} render={({ pageNumber }) => String(pageNumber)} /></>;
}

export default function AuditReportPdfDocument({ data, logo, signatures = {} }) {
  return (
    <Document title="Laporan Audit Cabang & Depo" subject="Laporan Audit">
      <Page size="A4" style={styles.page} wrap>
        <Frame />
        <View style={styles.header} wrap={false}>
          <View style={styles.logoBox}><Image src={logo} style={styles.logo} /></View>
          <View style={styles.headerTitle}><Text style={styles.title}>Laporan Audit Cabang &amp; Depo</Text><Text style={styles.company}>PT. Dagsap Endura Eatore</Text></View>
          <View style={styles.logoBox}><Image src={logo} style={styles.logo} /></View>
        </View>
        {[["Nama Auditor", data.auditor], ["Cabang/Depo", data.location], ["Periode Kunjungan", data.period], ["Tujuan Kunjungan", data.type]].map(([label, value]) => (
          <View key={label} style={styles.identity}><Text style={styles.label}>{label}</Text><Text style={styles.value}>: {value}</Text></View>
        ))}
        {data.sections.map((section, index) => (
          <Fragment key={section.id}>
            <Text style={styles.heading} minPresenceAhead={50}>{index + 1}. {section.name}</Text>
            <Text style={styles.subheading} minPresenceAhead={65}>A. Laporan</Text>
            <View style={styles.box}><Text>{section.report || "-"}</Text></View>
            <Text style={styles.subheading} minPresenceAhead={65}>B. Rekomendasi</Text>
            <View style={styles.box}><Text>{section.recommendation || "-"}</Text></View>
          </Fragment>
        ))}
        <Text break style={styles.heading} minPresenceAhead={50}>{data.sections.length + 1}. Tanggapan Pihak Terkait</Text>
        {data.responses.map((response, index) => (
          <View key={response.id} minPresenceAhead={100}>
            <View style={styles.box}>
              <Text orphans={2}><Text style={styles.label}>{String.fromCharCode(65 + index)}. {response.sections.join(", ")}{"\n"}</Text>{response.text || "-"}</Text>
              <Signature {...response} url={response.signatureUrl} signatures={signatures} />
            </View>
          </View>
        ))}
        {data.review && <View minPresenceAhead={100}>
          <View style={styles.box}>
            <Text orphans={2}><Text style={styles.label}>{String.fromCharCode(65 + data.responses.length)}. PIC Auditor{"\n"}</Text>{data.review.text || "-"}</Text>
            <Signature {...data.review} url={data.review.signatureUrl} signatures={signatures} />
          </View>
        </View>}
        <Signature auditor name={data.auditor} position={data.auditorPosition} location={data.auditorLocation} date={data.completed} url={data.auditorSignatureUrl} signatures={signatures} />
      </Page>
      {data.attachments.length > 0 && <Page size="A4" style={styles.page} wrap>
        <Frame />
        <Text style={styles.heading}>Daftar Lampiran</Text>
        <Text>Buka nama file untuk melihat lampiran melalui aplikasi.</Text>
        {data.attachments.map((attachment) => <View key={attachment.id}>
          <Text style={styles.subheading} minPresenceAhead={16}>{attachment.section}</Text>
          <Link src={attachment.url} style={styles.link}>{attachment.name}</Link>
        </View>)}
      </Page>}
    </Document>
  );
}
