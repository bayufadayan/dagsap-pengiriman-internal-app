import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import { getShipmentPdfData, MAX_VISIBLE_SHIPMENT_ITEMS } from "../../utils/shipmentPdfData";

const colors = {
  ink: "#17324f",
  blue: "#1d5f98",
  blueSoft: "#edf5fb",
  muted: "#52657b",
  subtle: "#75899b",
  border: "#d5e0e9",
  surface: "#f7fafc",
  white: "#ffffff",
};

const styles = StyleSheet.create({
  page: {
    backgroundColor: colors.white,
    color: colors.ink,
    fontFamily: "Helvetica",
    fontSize: 8,
  },

  label: {
    height: 420.94,
    paddingHorizontal: 27,
    paddingVertical: 18,
  },

  content: {
    height: "100%",
  },

  /* HEADER */

  header: {
    height: 44,
    justifyContent: "center",
    borderBottomColor: colors.ink,
    borderBottomWidth: 1,
    paddingBottom: 8,
  },

  eyebrow: {
    marginBottom: 3,
    color: colors.muted,
    fontSize: 6.5,
    fontWeight: 600,
  },

  shipmentCode: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: 700,
    letterSpacing: 0.35,
  },

  /* DETAIL + QR */

  detailsSection: {
    flexDirection: "row",
    height: 132,
    paddingTop: 10,
    gap: 10,
  },

  infoPanel: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },

  infoBox: {
    width: "48.8%",
    height: 58,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 5,
    backgroundColor: colors.white,
  },

  infoLabel: {
    marginBottom: 3,
    color: colors.muted,
    fontSize: 6,
    fontWeight: 700,
    letterSpacing: 0.55,
  },

  infoValue: {
    marginBottom: 2,
    color: colors.ink,
    fontSize: 9,
    fontWeight: 700,
    lineHeight: 1.2,
  },

  infoSubtitle: {
    color: colors.muted,
    fontSize: 6.3,
    lineHeight: 1.25,
  },

  qrPanel: {
    width: 108,
    height: 122,
    alignItems: "center",
    justifyContent: "center",
    padding: 7,
    borderColor: colors.blue,
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 6,
    backgroundColor: colors.surface,
  },

  qrImage: {
    width: 80,
    height: 80,
  },

  qrFallback: {
    width: 80,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },

  qrFallbackText: {
    color: colors.subtle,
    fontSize: 7,
  },

  qrCode: {
    marginTop: 4,
    color: colors.ink,
    fontSize: 6.5,
    fontWeight: 700,
    textAlign: "center",
  },

  /* NOTES */

  notesSection: {
    minHeight: 28,
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 5,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },

  notesLabel: {
    width: 45,
    paddingTop: 1,
    color: colors.muted,
    fontSize: 6.2,
    fontWeight: 600,
  },

  notesValue: {
    flex: 1,
    color: colors.ink,
    fontSize: 6.4,
    lineHeight: 1.3,
  },

  /* ITEMS */

  itemsSection: {
    flex: 1,
    paddingTop: 8,
  },

  itemsHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 4,
  },

  itemsTitle: {
    color: colors.ink,
    fontSize: 7,
    fontWeight: 700,
  },

  itemsCount: {
    color: colors.muted,
    fontSize: 6,
  },

  itemColumns: {
    flexDirection: "row",
    gap: 24,
  },

  itemColumn: {
    flex: 1,
  },

  itemRow: {
    height: 10.5,
    flexDirection: "row",
    alignItems: "center",
  },

  checkbox: {
    width: 7,
    height: 7,
    marginRight: 4.5,
    borderColor: colors.subtle,
    borderWidth: 1,
    borderRadius: 1.2,
  },

  itemName: {
    flexShrink: 1,
    maxWidth: "76%",
    color: colors.ink,
    fontSize: 6.1,
  },

  itemNameFull: {
    maxWidth: "92%",
  },

  itemQuantity: {
    marginLeft: 3,
    color: colors.muted,
    fontSize: 5.8,
  },

  emptyItems: {
    paddingVertical: 5,
    color: colors.muted,
    fontSize: 6.5,
  },
});

function InfoBox({ label, value, subtitle }) {
  return (
    <View style={styles.infoBox}>
      <Text style={styles.infoLabel}>{label}</Text>

      <Text style={styles.infoValue} maxLines={2}>
        {value || "-"}
      </Text>

      {subtitle ? (
        <Text style={styles.infoSubtitle} maxLines={1}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

function ItemRow({ item, showQuantity }) {
  return (
    <View style={styles.itemRow}>
      <View style={styles.checkbox} />

      <Text style={[styles.itemName, !showQuantity && styles.itemNameFull]} maxLines={1}>
        {item?.item_name || "-"}
      </Text>

      {showQuantity ? <Text style={styles.itemQuantity}>| Qty {item?.quantity ?? 0}</Text> : null}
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

export default function ShipmentPdfDocument({ shipment, items = [], qrDataUrl }) {
  const {
    shipmentCode,
    notes,
    itemCount,
    itemCountLabel,
    itemListTitle,
    showItemQuantity,
    visibleItems,
    itemColumns,
    infoBoxes,
  } = getShipmentPdfData({
    shipment,
    items,
  });

  return (
    <Document
      author="Sistem Pengiriman Internal Dagsap"
      subject="Label dan detail pengiriman"
      title={`Pengiriman ${shipmentCode}`}
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.label}>
          <View style={styles.content}>
            {/* HEADER */}

            <View style={styles.header}>
              <Text style={styles.eyebrow}>Nomor Pengiriman</Text>

              <Text style={styles.shipmentCode} maxLines={1}>
                {shipmentCode}
              </Text>
            </View>

            {/* DETAIL */}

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

                <Text style={styles.qrCode} maxLines={1}>
                  {shipmentCode}
                </Text>
              </View>
            </View>

            {/* NOTES */}

            <View style={styles.notesSection}>
              <Text style={styles.notesLabel}>Catatan</Text>

              <Text style={styles.notesValue} maxLines={2}>
                {notes}
              </Text>
            </View>

            {/* ITEMS */}

            <View style={styles.itemsSection}>
              <View style={styles.itemsHeading}>
                <Text style={styles.itemsTitle}>{itemListTitle}</Text>

                <Text style={styles.itemsCount}>({itemCountLabel})</Text>

                {itemCount > MAX_VISIBLE_SHIPMENT_ITEMS ? (
                  <Text style={styles.itemsCount}>
                    • maksimal {MAX_VISIBLE_SHIPMENT_ITEMS} ditampilkan
                  </Text>
                ) : null}
              </View>

              {visibleItems.length === 0 ? (
                <Text style={styles.emptyItems}>Tidak ada item.</Text>
              ) : (
                <View style={styles.itemColumns}>
                  <ItemColumn items={itemColumns[0]} showQuantity={showItemQuantity} />

                  <ItemColumn items={itemColumns[1]} showQuantity={showItemQuantity} />
                </View>
              )}
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}
