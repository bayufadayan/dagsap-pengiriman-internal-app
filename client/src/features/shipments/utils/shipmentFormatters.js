/**
 * Mengambil data objek lokasi dari data user.
 * Berfungsi untuk menangani inkonsistensi penamaan properti dari respon API.
 *
 * @param {Object} user - Data user yang sedang login atau dipilih.
 * @returns {Object|null} Mengembalikan objek data lokasi jika ada, atau null jika tidak ditemukan.
 */
export function getUserLocation(user) {
    return (
        user?.location ||
        user?.defaultLocation ||
        user?.default_location ||
        user?.default_location_data ||
        null
    );
}

/**
 * Mendapatkan ID lokasi asal untuk keperluan payload pengiriman.
 * Prioritas utama adalah lokasi yang dipilih manual (overrideOrigin).
 * Jika tidak ada, akan fallback mengambil ID lokasi bawaan dari data user.
 *
 * @param {Object} user - Data user saat ini.
 * @param {Object} [overrideOrigin] - Data lokasi asal yang dipilih secara manual oleh user (opsional).
 * @returns {string|number} ID lokasi asal, atau string kosong jika tidak ada data sama sekali.
 */
export function getLocationId(user, overrideOrigin) {
    const location = getUserLocation(user);
    return (
        overrideOrigin?.id ||
        location?.id ||
        user?.default_location_id ||
        user?.location_id ||
        ""
    );
}

/**
 * Mendapatkan nama lokasi asal untuk ditampilkan di UI.
 * Prioritas utama adalah nama lokasi yang dipilih manual (overrideOrigin).
 *
 * @param {Object} user - Data user saat ini.
 * @param {Object} [overrideOrigin] - Data lokasi asal yang dipilih secara manual oleh user (opsional).
 * @returns {string} Nama lokasi asal, atau "-" jika tidak ditemukan.
 */
export function getLocationName(user, overrideOrigin) {
    const location = getUserLocation(user);
    return (
        overrideOrigin?.name ||
        location?.name ||
        user?.location_name ||
        "-"
    );
}

/**
 * Membuat teks subtitle deskriptif untuk item lokasi pada komponen dropdown (SearchSelect).
 * Menggabungkan kode dan alamat lokasi (misal: "JKT-01 · Jl. Sudirman").
 *
 * @param {Object} item - Objek data lokasi dari hasil pencarian API.
 * @returns {string} Teks subtitle lokasi yang sudah di-format, atau "Tidak ada detail" sebagai cadangan.
 */
export function getLocationSubtitle(item) {
    return (
        [item?.code, item?.address].filter(Boolean).join(" · ") ||
        item?.type ||
        "Tidak ada detail"
    );
}

/**
 * Membuat teks subtitle deskriptif untuk item user pada komponen dropdown pencarian penerima.
 * Memprioritaskan nama lokasi penempatan user, lalu fallback ke info kontak seperti email atau telepon.
 *
 * @param {Object} item - Objek data user penerima dari hasil pencarian API.
 * @returns {string} Teks subtitle user yang sudah di-format (contoh: "Gudang Utama" atau "user@email.com").
 */
export function getUserSubtitle(item) {
    return (
        item?.defaultLocation?.name ||
        item?.location?.name ||
        item?.location ||
        item?.email ||
        item?.phone ||
        "Tidak ada detail"
    );
}