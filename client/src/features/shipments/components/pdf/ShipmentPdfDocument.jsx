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

const colors = {
  ink: "#1a2b4c",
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
    alignItems: "center",
    borderBottomColor: colors.ink,
    borderBottomWidth: 1,
    flexDirection: "row",
    height: 60,
    justifyContent: "space-between",
    paddingBottom: 9,
  },
  shipmentHeading: {
    flex: 1,
    justifyContent: "center",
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
  qrGroup: {
    alignItems: "center",
    width: 62,
  },
  qrImage: {
    height: 47,
    width: 47,
  },
  qrFallback: {
    alignItems: "center",
    backgroundColor: colors.pale,
    height: 47,
    justifyContent: "center",
    width: 47,
  },
  qrFallbackText: {
    color: colors.muted,
    fontSize: 6,
  },
  qrCode: {
    color: colors.muted,
    fontSize: 5.5,
    marginTop: 2,
    textAlign: "center",
  },
  routeSection: {
    flexDirection: "row",
    gap: 28,
    height: 78,
    paddingTop: 11,
  },
  routeColumn: {
    flex: 1,
  },
  destinationColumn: {
    borderLeftColor: colors.border,
    borderLeftWidth: 1,
    paddingLeft: 24,
  },
  fieldGroup: {
    marginBottom: 8,
  },
  fieldLabel: {
    color: colors.muted,
    fontSize: 6.5,
    marginBottom: 2,
  },
  locationValue: {
    color: colors.ink,
    fontSize: 11,
    fontWeight: 700,
    maxLines: 1,
    textOverflow: "ellipsis",
  },
  personValue: {
    color: colors.ink,
    fontSize: 9,
    fontWeight: 700,
    maxLines: 1,
    textOverflow: "ellipsis",
  },
  legalName: {
    color: colors.muted,
    flexDirection: "row",
    fontSize: 6.5,
    marginTop: 5,
  },
  legalNameValue: {
    color: colors.ink,
    fontWeight: 700,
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

function RouteColumn({
  locationLabel,
  location,
  personLabel,
  person,
  legalName,
  isDestination = false,
}) {
  return (
    <View
      style={[
        styles.routeColumn,
        isDestination ? styles.destinationColumn : null,
      ]}
    >
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>{locationLabel}</Text>
        <Text style={styles.locationValue}>{location}</Text>
      </View>

      <View>
        <Text style={styles.fieldLabel}>{personLabel}</Text>
        <Text style={styles.personValue}>{person || "-"}</Text>
        {legalName ? (
          <Text style={styles.legalName}>
            Nama asli: <Text style={styles.legalNameValue}>{legalName}</Text>
          </Text>
        ) : null}
      </View>
    </View>
  );
}

function ItemRow({ item }) {
  return (
    <View style={styles.itemRow}>
      <View style={styles.checkbox} />
      <Text style={styles.itemName}>{item?.item_name || "-"}</Text>
      <Text style={styles.itemQuantity}>| Qty {item?.quantity || 0}</Text>
    </View>
  );
}

function ItemColumn({ items }) {
  return (
    <View style={styles.itemColumn}>
      {items.map((item, index) => (
        <ItemRow key={item?.id || `${item?.item_name}-${index}`} item={item} />
      ))}
    </View>
  );
}

export default function ShipmentPdfDocument({ shipment, qrDataUrl }) {
  const {
    destination,
    itemColumns,
    itemCount,
    legalRecipientName,
    notes,
    origin,
    recipient,
    sender,
    shipmentCode,
    visibleItems,
  } = getShipmentDocumentData(shipment);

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
              <View style={styles.shipmentHeading}>
                <Text style={styles.eyebrow}>Nomor Pengiriman</Text>
                <Text style={styles.shipmentCode}>{shipmentCode}</Text>
              </View>

              <View style={styles.qrGroup}>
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

            <View style={styles.routeSection}>
              <RouteColumn
                locationLabel="Asal"
                location={origin}
                personLabel="Dari"
                person={sender}
              />
              <RouteColumn
                isDestination
                locationLabel="Tujuan"
                location={destination}
                personLabel="Kepada"
                person={recipient}
                legalName={legalRecipientName}
              />
            </View>

            <View style={styles.notesSection}>
              <Text style={styles.notesLabel}>Catatan</Text>
              <Text style={styles.notesValue}>{notes}</Text>
            </View>

            <View style={styles.itemsSection}>
              <View style={styles.itemsHeading}>
                <Text style={styles.itemsTitle}>Daftar Dokumen/Barang</Text>
                <Text style={styles.itemsCount}>({itemCount} item)</Text>
                {itemCount > MAX_VISIBLE_SHIPMENT_ITEMS ? (
                  <Text style={styles.itemsCount}>- maksimal 30 ditampilkan</Text>
                ) : null}
              </View>

              {visibleItems.length === 0 ? (
                <Text style={styles.emptyItems}>Tidak ada item.</Text>
              ) : (
                <View style={styles.itemColumns}>
                  <ItemColumn items={itemColumns[0]} />
                  <ItemColumn items={itemColumns[1]} />
                </View>
              )}
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}
