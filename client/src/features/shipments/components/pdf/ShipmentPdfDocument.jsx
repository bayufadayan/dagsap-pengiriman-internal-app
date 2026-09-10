import {
  Document,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";

import { getLocationName, getLocationSubtitle } from "../../utils/locationHelpers";

const FIRST_PAGE_ITEM_LIMIT = 5;
const CONTINUATION_PAGE_ITEM_LIMIT = 12;

const colors = {
  ink: "#1a2b4c",
  blue: "#2563eb",
  muted: "#64748b",
  border: "#dbe7f5",
  pale: "#f8fafc",
  white: "#ffffff",
};

const styles = StyleSheet.create({
  page: {
    backgroundColor: colors.white,
    color: colors.ink,
    fontFamily: "Helvetica",
    fontSize: 9,
  },
  stripe: {
    flexDirection: "row",
    height: 8,
    overflow: "hidden",
  },
  stripeSegment: {
    flexGrow: 1,
    height: 8,
  },
  content: {
    paddingHorizontal: 34,
    paddingTop: 20,
    paddingBottom: 22,
  },
  header: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    paddingBottom: 10,
    marginBottom: 12,
  },
  shipmentCode: {
    color: colors.blue,
    fontSize: 8,
    fontWeight: 700,
    letterSpacing: 1,
    marginBottom: 3,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 18,
    fontWeight: 700,
    marginBottom: 3,
  },
  description: {
    color: colors.muted,
    fontSize: 8,
  },
  middleSection: {
    flexDirection: "row",
    gap: 14,
    height: 144,
  },
  infoPanel: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  infoBox: {
    borderColor: colors.border,
    borderRadius: 5,
    borderWidth: 1,
    height: 68,
    paddingHorizontal: 10,
    paddingVertical: 8,
    width: "48.8%",
  },
  label: {
    color: colors.muted,
    fontSize: 7,
    fontWeight: 700,
    letterSpacing: 0.7,
    marginBottom: 4,
  },
  value: {
    color: colors.ink,
    fontSize: 10,
    fontWeight: 700,
    marginBottom: 3,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 7.5,
  },
  qrPanel: {
    alignItems: "center",
    backgroundColor: colors.pale,
    borderColor: colors.blue,
    borderRadius: 6,
    borderStyle: "dashed",
    borderWidth: 1,
    justifyContent: "center",
    padding: 8,
    width: 144,
  },
  qrImage: {
    height: 105,
    width: 105,
  },
  qrCode: {
    color: colors.ink,
    fontSize: 8,
    fontWeight: 700,
    marginTop: 4,
    textAlign: "center",
  },
  itemsSection: {
    marginTop: 13,
  },
  itemRow: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: "row",
    minHeight: 24,
    paddingVertical: 5,
  },
  itemName: {
    color: colors.ink,
    fontSize: 8.5,
    fontWeight: 700,
    paddingRight: 12,
    width: "58%",
  },
  itemDetail: {
    color: colors.muted,
    fontSize: 7.5,
    textAlign: "right",
    width: "42%",
  },
  emptyItems: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    color: colors.muted,
    fontSize: 8,
    paddingTop: 8,
  },
  continuationHeader: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    paddingBottom: 12,
    marginBottom: 12,
  },
  continuationTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: 700,
    marginBottom: 4,
  },
  continuationMeta: {
    color: colors.muted,
    fontSize: 8,
  },
});

function AirmailStripe() {
  const stripeColors = [colors.ink, colors.white, colors.blue, colors.white];

  return (
    <View style={styles.stripe} fixed>
      {Array.from({ length: 28 }, (_, index) => (
        <View
          key={index}
          style={[
            styles.stripeSegment,
            { backgroundColor: stripeColors[index % stripeColors.length] },
          ]}
        />
      ))}
    </View>
  );
}

function InfoBox({ label, value, subtitle }) {
  return (
    <View style={styles.infoBox}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || "-"}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

function ItemRows({ items, startIndex = 0 }) {
  if (items.length === 0) {
    return <Text style={styles.emptyItems}>Tidak ada item.</Text>;
  }

  return items.map((item, index) => {
    const number = String(startIndex + index + 1).padStart(2, "0");
    const detail = `Qty ${item?.quantity || 0}${
      item?.description ? ` - ${item.description}` : ""
    }`;

    return (
      <View key={item?.id || `${startIndex}-${index}`} style={styles.itemRow}>
        <Text style={styles.itemName}>
          {number}. {item?.item_name || "-"}
        </Text>
        <Text style={styles.itemDetail}>{detail}</Text>
      </View>
    );
  });
}

function chunkItems(items, size) {
  const chunks = [];

  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }

  return chunks;
}

export default function ShipmentPdfDocument({ shipment, qrDataUrl }) {
  const items = Array.isArray(shipment?.items) ? shipment.items : [];
  const firstPageItems = items.slice(0, FIRST_PAGE_ITEM_LIMIT);
  const continuationPages = chunkItems(
    items.slice(FIRST_PAGE_ITEM_LIMIT),
    CONTINUATION_PAGE_ITEM_LIMIT,
  );
  const recipientSubtitle = shipment?.recipient_alias
    ? `Panggilan: ${shipment.recipient_alias}`
    : "";
  const shipmentCode = String(shipment?.code || "-").toUpperCase();

  const infoBoxes = [
    {
      label: "ASAL",
      value: getLocationName(shipment?.originLocation),
      subtitle: getLocationSubtitle(shipment?.originLocation),
    },
    {
      label: "TUJUAN",
      value: getLocationName(shipment?.destinationLocation),
      subtitle: getLocationSubtitle(shipment?.destinationLocation),
    },
    {
      label: "PENGIRIM",
      value: shipment?.sender_name,
      subtitle: shipment?.sender_phone,
    },
    {
      label: "PENERIMA",
      value: shipment?.recipient_name,
      subtitle: recipientSubtitle,
    },
  ];

  return (
    <Document
      author="Sistem Pengiriman Internal Dagsap"
      subject="QR dan detail shipment"
      title={`QR Shipment ${shipmentCode}`}
    >
      <Page size="A5" orientation="landscape" style={styles.page} wrap={false}>
        <AirmailStripe />
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.shipmentCode}>{shipmentCode}</Text>
            <Text style={styles.title}>QR Shipment</Text>
            <Text style={styles.description}>
              Cetak ini untuk kebutuhan scan dan identifikasi shipment.
            </Text>
          </View>

          <View style={styles.middleSection}>
            <View style={styles.infoPanel}>
              {infoBoxes.map((box) => (
                <InfoBox key={box.label} {...box} />
              ))}
            </View>

            <View style={styles.qrPanel}>
              {qrDataUrl ? (
                <Image src={qrDataUrl} style={styles.qrImage} />
              ) : null}
              <Text style={styles.qrCode}>{shipmentCode}</Text>
            </View>
          </View>

          <View style={styles.itemsSection}>
            <Text style={styles.label}>DAFTAR BARANG</Text>
            <ItemRows items={firstPageItems} />
          </View>
        </View>
      </Page>

      {continuationPages.map((pageItems, pageIndex) => (
        <Page
          key={pageIndex}
          size="A5"
          orientation="landscape"
          style={styles.page}
          wrap={false}
        >
          <AirmailStripe />
          <View style={styles.content}>
            <View style={styles.continuationHeader}>
              <Text style={styles.shipmentCode}>{shipmentCode}</Text>
              <Text style={styles.continuationTitle}>Daftar Barang (lanjutan)</Text>
              <Text style={styles.continuationMeta}>
                Halaman {pageIndex + 2} - {items.length} item dalam shipment
              </Text>
            </View>
            <ItemRows
              items={pageItems}
              startIndex={
                FIRST_PAGE_ITEM_LIMIT + pageIndex * CONTINUATION_PAGE_ITEM_LIMIT
              }
            />
          </View>
        </Page>
      ))}
    </Document>
  );
}
