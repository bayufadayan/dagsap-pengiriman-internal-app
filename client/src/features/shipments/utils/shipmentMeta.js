import {
    Clock3,
    MapPin,
    Package,
    PackageCheck,
    Truck,
    Send,
    CheckCircle2,
    RotateCcw,
    XCircle,
    PackageSearchIcon,
    Box,
    UserRound,
    MessageSquareWarning,
    LockKeyhole,
    RefreshCcw,
} from "lucide-react";

const TRACKING_SEARCH_STATUS_OVERRIDES = {
    pending: {
        label: "Menunggu",
        description: "Shipment sudah dibuat dan menunggu diproses.",
    },
    boxed: {
        label: "Masuk Box",
        description: "Shipment sudah masuk ke dalam box.",
    },
    ready_for_pickup: {
        icon: PackageSearchIcon,
        description: "Shipment sudah siap dijemput driver.",
    },
    picked_up: {
        description: "Shipment sudah dijemput driver.",
    },
    in_transit: {
        description: "Shipment sedang dalam perjalanan.",
    },
    at_location: {
        description: "Shipment sudah tiba di salah satu lokasi.",
    },
    delivered: {
        description: "Shipment sudah diterima penerima.",
    },
    completed: {
        description: "Shipment sudah selesai.",
    },
    return_requested: {
        description: "Shipment sedang menunggu proses retur.",
    },
    returning: {
        description: "Shipment sedang dikembalikan.",
    },
    cancelled: {
        description: "Shipment sudah dibatalkan.",
    },
};

const TRACKING_DETAIL_STATUS_OVERRIDES = {
    pending: {
        description: "Shipment sudah dibuat dan menunggu proses berikutnya.",
    },
    boxed: {
        icon: Box,
        description: "Shipment sudah dimasukkan ke dalam box.",
    },
    ready_for_pickup: {
        description: "Shipment sudah siap dijemput driver.",
    },
    picked_up: {
        description: "Shipment sudah dijemput driver.",
    },
    in_transit: {
        description: "Shipment sedang dalam perjalanan.",
    },
    at_location: {
        description: "Shipment sudah tiba di salah satu lokasi.",
    },
    delivered: {
        description: "Shipment sudah diserahkan ke penerima.",
    },
    completed: {
        description: "Shipment sudah selesai diproses.",
    },
    return_requested: {
        description: "Shipment menunggu proses pengiriman balik.",
    },
    returning: {
        description: "Shipment sedang dikirim kembali.",
    },
    cancelled: {
        description: "Shipment sudah dibatalkan dan tidak dilanjutkan.",
    },
};

const TRACKING_DETAIL_EVENT_OVERRIDES = {
    created: { label: "Shipment Dibuat", variant: "pending" },
    scanned_by_origin_pic: { label: "Scan PIC Asal", variant: "pending" },
    added_to_box: { label: "Proses Packing", variant: "transit" },
    re_added_to_box: { label: "Masuk Ulang Box", variant: "transit" },
    box_locked: {
        label: "Menunggu Pengiriman",
        icon: LockKeyhole,
        variant: "transit",
    },
    pickup_scanned_by_driver: {
        label: "Pickup Driver",
        variant: "transit",
    },
    driver_destination_set: {
        label: "Tujuan Driver Diset",
        variant: "transit",
    },
    departed: { label: "Dalam pengiriman driver", variant: "transit" },
    arrived_at_location: { label: "Tiba di Lokasi", variant: "transit" },
    scanned_by_pic_at_location: {
        label: "Scan PIC Lokasi",
        variant: "done",
    },
    sorted_at_location: { label: "Disortir di Lokasi", variant: "done" },
    forwarded_to_next_box: {
        label: "Diteruskan ke Box Berikutnya",
        variant: "transit",
    },
    arrived_at_destination: { label: "Tiba di Tujuan", variant: "done" },
    handed_to_recipient: {
        label: "Diserahkan ke Penerima",
        variant: "done",
    },
    confirmed_by_recipient: {
        label: "Dikonfirmasi Penerima",
        variant: "done",
    },
    return_requested: { label: "Retur Diminta", variant: "urgent" },
    return_shipment_created: {
        label: "Shipment Retur Dibuat",
        variant: "transit",
    },
    complaint_created: { label: "Komplain Dibuat", variant: "urgent" },
    status_changed: {
        label: "Status Berubah",
        icon: RefreshCcw,
        variant: "pending",
    },
    cancelled: { label: "Shipment Dibatalkan", variant: "urgent" },
};

export function getStatusMeta(status, context = "default") {
    const normalizedStatus = String(status || "pending").toLowerCase();

    const map = {
        pending: {
            label: "Menunggu Diproses",
            variant: "pending",
            icon: Clock3,
            description: "Shipment sudah dibuat dan menunggu diproses.",
        },
        at_origin: {
            label: "Di Lokasi Asal",
            variant: "pending",
            icon: MapPin,
            description: "Shipment masih berada di lokasi asal.",
        },
        boxed: {
            label: "Proses Packing",
            variant: "transit",
            icon: Package,
            description: "Shipment sudah dimasukkan ke dalam box.",
        },
        ready_for_pickup: {
            label: "Siap Pickup",
            variant: "transit",
            icon: PackageCheck,
            description: "Shipment sudah siap dijemput oleh driver.",
        },
        picked_up: {
            label: "Dipickup",
            variant: "transit",
            icon: Truck,
            description: "Shipment sedang dibawa oleh driver.",
        },
        in_transit: {
            label: "Dalam Perjalanan",
            variant: "transit",
            icon: Send,
            description: "Shipment sudah tiba di lokasi tujuan atau lokasi transit.",
        },
        at_location: {
            label: "Tiba di Lokasi",
            variant: "transit",
            icon: MapPin,
            description: "Shipment sudah tiba di salah satu lokasi tujuan.",
        },
        delivered: {
            label: "Terkirim",
            variant: "done",
            icon: CheckCircle2,
            description: "Shipment sudah diserahkan ke penerima.",
        },
        confirmed: {
            label: "Dikonfirmasi",
            variant: "done",
            icon: CheckCircle2,
            description: "Shipment sudah dikonfirmasi diterima.",
        },
        completed: {
            label: "Selesai",
            variant: "done",
            icon: CheckCircle2,
            description: "Shipment sudah selesai diproses.",
        },
        return_requested: {
            label: "Retur Diminta",
            variant: "urgent",
            icon: RotateCcw,
            description: "Shipment sedang menunggu proses pengembalian.",
        },
        returning: {
            label: "Retur Berjalan",
            variant: "transit",
            icon: RotateCcw,
            description: "Shipment sedang dalam proses dikembalikan.",
        },
        cancelled: {
            label: "Dibatalkan",
            variant: "urgent",
            icon: XCircle,
            description: "Shipment dibatalkan dan tidak dilanjutkan.",
        },
    };

    const fallback = {
            label: normalizedStatus.replaceAll("_", " ") || "Tidak Diketahui",
            variant: "pending",
            icon: Clock3,
            description:
                context === "tracking-search"
                    ? "Status shipment belum dikenali."
                    : "Status shipment belum dikenali oleh tampilan.",
        };
    const baseMeta = map[normalizedStatus] || fallback;
    const overrides =
        context === "tracking-search"
            ? TRACKING_SEARCH_STATUS_OVERRIDES
            : context === "tracking-detail"
              ? TRACKING_DETAIL_STATUS_OVERRIDES
              : null;

    return {
        ...baseMeta,
        ...(overrides?.[normalizedStatus] || {}),
    };
}

export function getEventMeta(eventType, context = "default") {
    const normalizedType = String(eventType || "").toLowerCase();

    const map = {
        created: {
            label: "Shipment dibuat",
            icon: Package,
            description: "Shipment dibuat oleh pengirim.",
        },
        scanned_by_origin_pic: {
            label: "Dipindai PIC asal",
            icon: PackageSearchIcon,
            description: "Shipment dipindai oleh PIC di lokasi asal.",
        },
        added_to_box: {
            label: "Proses Packing",
            icon: Box,
            description: "Shipment sudah dimasukkan ke dalam box.",
        },
        re_added_to_box: {
            label: "Masuk ulang ke box",
            icon: Box,
            description: "Shipment dimasukkan kembali ke dalam box.",
        },
        box_locked: {
            label: "Menunggu Pengiriman",
            icon: Box,
            description: "Box shipment sudah dikunci dan menunggu proses pengiriman.",
        },
        pickup_scanned_by_driver: {
            label: "Pickup driver",
            icon: Truck,
            description: "Shipment dipindai oleh driver saat proses pickup.",
        },
        driver_destination_set: {
            label: "Tujuan driver diset",
            icon: MapPin,
            description: "Tujuan perjalanan driver sudah ditentukan.",
        },
        departed: {
            label: "Dalam pengiriman driver",
            icon: Truck,
            description: "Shipment sedang dalam proses pengiriman oleh driver.",
        },
        arrived_at_location: {
            label: "Tiba di lokasi",
            icon: MapPin,
            description: "Shipment sudah tiba di lokasi tujuan atau lokasi transit.",
        },
        scanned_by_pic_at_location: {
            label: "Dipindai PIC lokasi",
            icon: PackageCheck,
            description: "Shipment dipindai oleh PIC di lokasi saat ini.",
        },
        sorted_at_location: {
            label: "Disortir di lokasi",
            icon: Package,
            description: "Shipment sedang disortir di lokasi saat ini.",
        },
        forwarded_to_next_box: {
            label: "Diteruskan ke box berikutnya",
            icon: Box,
            description: "Shipment diteruskan ke box berikutnya.",
        },
        arrived_at_destination: {
            label: "Tiba di tujuan",
            icon: MapPin,
            description: "Shipment sudah tiba di lokasi tujuan.",
        },
        handed_to_recipient: {
            label: "Diserahkan ke penerima",
            icon: UserRound,
            description: "Shipment sudah diserahkan kepada penerima.",
        },
        confirmed_by_recipient: {
            label: "Dikonfirmasi penerima",
            icon: CheckCircle2,
            description: "Penerima mengonfirmasi bahwa shipment sudah diterima.",
        },
        return_requested: {
            label: "Retur diminta",
            icon: RotateCcw,
            description: "Shipment sedang menunggu proses pengembalian.",
        },
        return_shipment_created: {
            label: "Shipment balik dibuat",
            icon: RotateCcw,
            description: "Shipment pengembalian dibuat dari shipment utama.",
        },
        complaint_created: {
            label: "Komplain dibuat",
            icon: MessageSquareWarning,
            description: "Komplain dibuat untuk shipment ini.",
        },
        status_changed: {
            label: "Status berubah",
            icon: Clock3,
            description: "Status shipment diperbarui.",
        },
        cancelled: {
            label: "Shipment dibatalkan",
            icon: XCircle,
            description: "Shipment dibatalkan dan tidak dilanjutkan.",
            isDanger: true,
        },
    };

    const baseMeta =
        map[normalizedType] || {
            label: normalizedType
                ? normalizedType.replaceAll("_", " ")
                : "Aktivitas shipment",
            icon: Clock3,
            description: "Aktivitas tercatat pada shipment.",
        };

    if (context !== "tracking-detail") return baseMeta;

    return {
        ...baseMeta,
        variant: "pending",
        ...(TRACKING_DETAIL_EVENT_OVERRIDES[normalizedType] || {}),
    };
}

export function getArrivalLocationLabel(log, shipment) {
    const eventType = String(log?.event_type || "").toLowerCase();

    if (!["arrived_at_location", "arrived_at_destination"].includes(eventType)) {
        return null;
    }

    const locationName = log?.location?.name;
    if (!locationName) return null;

    const destinationId =
        shipment?.destination_location_id || shipment?.destinationLocation?.id || null;

    let isFinalDestination;

    if (typeof log?.metadata?.is_final_destination === "boolean") {
        isFinalDestination = log.metadata.is_final_destination;
    } else if (log?.location?.id && destinationId) {
        isFinalDestination = log.location.id === destinationId;
    } else {
        isFinalDestination = eventType === "arrived_at_destination";
    }

    return `Tiba di ${locationName} (${isFinalDestination ? "Sampai Tujuan" : "Transit"})`;
}
