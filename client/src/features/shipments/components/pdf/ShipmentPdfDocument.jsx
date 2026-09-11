import {
  Document,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";

import {
  getShipmentDocumentData,
  MAX_VISIBLE_SHIPMENT_ITEMS,
} from "../../utils/shipmentDocumentData";
import {
  getLocationName,
  getLocationSubtitle,
} from "../../utils/locationHelpers";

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
    fontSize: 8,
    height: 841.89,
    width: 595.28,
  },
  label: {
    height: 420.94,
    paddingHorizontal: 27,
    paddingVertical: 18,
  },
  pageContent: {
    height: "100%",
  },
  header: {
    borderBottomColor: colors.ink,
    borderBottomWidth: 1,
    height: 50,
    justifyContent: "center",
    paddingBottom: 9,
  },
  eyebrow: {
    color: colors.muted,
    fontSize: 7,
    marginBottom: 4,
  },
  shipmentCode: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: 700,
    letterSpacing: 0.4,
  },
  detailsSection: {
    flexDirection: "row",
    gap: 12,
    height: 149,
    paddingTop: 11,
  },
  infoPanel: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  infoBox: {
    borderColor: colors.border,
    borderRadius: 5,
    borderWidth: 1,
    height: 65,
    paddingHorizontal: 9,
    paddingVertical: 7,
    width: "48.7%",
  },
  infoLabel: {
    color: colors.muted,
    fontSize: 6.5,
    fontWeight: 700,
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  infoValue: {
    color: colors.ink,
    fontSize: 9.5,
    fontWeight: 700,
    marginBottom: 3,
    maxLines: 2,
    textOverflow: "ellipsis",
  },
  infoSubtitle: {
    color: colors.muted,
    fontSize: 7,
    maxLines: 1,
    textOverflow: "ellipsis",
  },
  qrPanel: {
    alignItems: "center",
    backgroundColor: colors.pale,
    borderColor: colors.blue,
    borderRadius: 6,
    borderStyle: "dashed",
    borderWidth: 1,
    justifyContent: "center",
    padding: 7,
    width: 112,
  },
  qrImage: {
    height: 92,
    width: 92,
  },
  qrFallback: {
    alignItems: "center",
    backgroundColor: colors.white,
    height: 92,
    justifyContent: "center",
    width: 92,
  },
  qrFallbackText: {
    color: colors.muted,
    fontSize: 7,
  },
  qrCode: {
    color: colors.ink,
    fontSize: 7.5,
    fontWeight: 700,
    marginTop: 4,
    textAlign: "center",
  },
  notesSection: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: "row",
    minHeight: 31,
    paddingVertical: 6,
  },
  notesLabel: {
    color: colors.muted,
    fontSize: 6.5,
    paddingTop: 1,
    width: 48,
  },
  notesValue: {
    color: colors.ink,
    flex: 1,
    fontSize: 7,
    lineHeight: 1.3,
    maxLines: 2,
    textOverflow: "ellipsis",
  },
  itemsSection: {
    flex: 1,
    paddingTop: 9,
  },
  itemsHeading: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
    marginBottom: 5,
  },
  itemsTitle: {
    color: colors.muted,
    fontSize: 7,
  },
  itemsCount: {
    color: colors.muted,
    fontSize: 6,
  },
  itemColumns: {
    flexDirection: "row",
    gap: 25,
  },
  itemColumn: {
    flex: 1,
  },
  itemRow: {
    alignItems: "center",
    flexDirection: "row",
    height: 12.5,
  },
  checkbox: {
    borderColor: colors.muted,
    borderRadius: 1.5,
    borderWidth: 1.2,
    height: 8,
    marginRight: 5,
    width: 8,
  },
  itemName: {
    color: colors.ink,
    flexShrink: 1,
    fontSize: 6.4,
    maxWidth: "78%",
    maxLines: 1,
    textOverflow: "ellipsis",
  },
  itemNameFull: {
    maxWidth: "100%",
  },
  itemQuantity: {
    color: colors.muted,
    fontSize: 6.2,
    marginLeft: 3,
  },
  emptyItems: {
    color: colors.muted,
    fontSize: 7,
    paddingVertical: 5,
  },
});

function InfoBox({ label, value, subtitle }) {
  return (
    <View style={styles.infoBox}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || "-"}</Text>
      {subtitle ? <Text style={styles.infoSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

function ItemRow({ item, showQuantity }) {
  return (
    <View style={styles.itemRow}>
      <View style={styles.checkbox} />
      <Text
        style={[styles.itemName, showQuantity ? null : styles.itemNameFull]}
      >
        {item?.item_name || "-"}
      </Text>
      {showQuantity ? (
        <Text style={styles.itemQuantity}>| Qty {item?.quantity || 0}</Text>
      ) : null}
    </View>
  );
}

function ItemColumn({ items, showQuantity }) {
  return (
    <View style={styles.itemColumn}>
      {items.map((item, index) => (
        <ItemRow
          key={item?.id || `${item?.item_name}-${index}`}
          item={item}
          showQuantity={showQuantity}
        />
      ))}
    </View>
  );
}

export default function ShipmentPdfDocument({ shipment, qrDataUrl }) {
  const {
    itemColumns,
    itemCount,
    itemCountLabel,
    itemListTitle,
    notes,
    shipmentCode,
    showItemQuantity,
    visibleItems,
  } = getShipmentDocumentData(shipment);
  const recipientAlias = String(shipment?.recipient_alias || "").trim();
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
      value: recipientAlias || shipment?.recipient_name,
      subtitle: recipientAlias
        ? `Nama asli: ${shipment?.recipient_name || "-"}`
        : "",
    },
  ];

  return (
    <Document
      author="Sistem Pengiriman Internal Dagsap"
      subject="Label dan detail shipment"
      title={`Shipment ${shipmentCode}`}
    >
      <Page size={[595.28, 841.89]} style={styles.page}>
        <View style={styles.label}>
          <View style={styles.pageContent}>
            <View style={styles.header}>
              <Text style={styles.eyebrow}>Nomor Pengiriman</Text>
              <Text style={styles.shipmentCode}>{shipmentCode}</Text>
            </View>

            <View style={styles.detailsSection}>
              <View style={styles.infoPanel}>
                {infoBoxes.map((box) => (
                  <InfoBox key={box.label} {...box} />
                ))}
              </View>

              <View style={styles.qrPanel}>
                {qrDataUrl ? (
                  <Image src={qrDataUrl} style={styles.qrImage} />
                ) : (
                  <View style={styles.qrFallback}>
                    <Text style={styles.qrFallbackText}>QR</Text>
                  </View>
                )}
                <Text style={styles.qrCode}>{shipmentCode}</Text>
              </View>
            </View>

            <View style={styles.notesSection}>
              <Text style={styles.notesLabel}>Catatan</Text>
              <Text style={styles.notesValue}>{notes}</Text>
            </View>

            <View style={styles.itemsSection}>
              <View style={styles.itemsHeading}>
                <Text style={styles.itemsTitle}>{itemListTitle}</Text>
                <Text style={styles.itemsCount}>({itemCountLabel})</Text>
                {itemCount > MAX_VISIBLE_SHIPMENT_ITEMS ? (
                  <Text style={styles.itemsCount}>- maksimal 30 ditampilkan</Text>
                ) : null}
              </View>

              {visibleItems.length === 0 ? (
                <Text style={styles.emptyItems}>Tidak ada item.</Text>
              ) : (
                <View style={styles.itemColumns}>
                  <ItemColumn
                    items={itemColumns[0]}
                    showQuantity={showItemQuantity}
                  />
                  <ItemColumn
                    items={itemColumns[1]}
                    showQuantity={showItemQuantity}
                  />
                </View>
              )}
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}
