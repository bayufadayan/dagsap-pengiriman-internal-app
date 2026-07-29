import { useEffect, useRef, useState } from "react";
import ModalShell from "@/components/shared/ModalShell";
import SectionTitle from "@/components/shared/SectionTitle";
import TextField from "@/components/ui/TextField";
import TextAreaField from "@/components/ui/TextAreaField";
import FieldLabel from "@/components/ui/FieldLabel";
import { PackagePlus, X, FileImage, Upload } from "lucide-react";

export default
    function ItemModal({ initialItem, onSave, onClose }) {
    const [itemName, setItemName] = useState(initialItem.item_name);
    const [quantity, setQuantity] = useState(initialItem.quantity);
    const [description, setDescription] = useState(initialItem.description);
    const [imageFile, setImageFile] = useState(initialItem.imageFile);
    const [imagePreviewUrl, setImagePreviewUrl] = useState(initialItem.imagePreviewUrl);
    const createdPreviewUrlRef = useRef("");
    const isSavedRef = useRef(false);

    useEffect(() => {
        return () => {
            if (!isSavedRef.current && createdPreviewUrlRef.current) {
                URL.revokeObjectURL(createdPreviewUrlRef.current);
            }
        };
    }, []);

    function handleFileChange(event) {
        const file = event.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) return;

        if (createdPreviewUrlRef.current) {
            URL.revokeObjectURL(createdPreviewUrlRef.current);
        }

        const nextPreviewUrl = URL.createObjectURL(file);
        createdPreviewUrlRef.current = nextPreviewUrl;
        setImageFile(file);
        setImagePreviewUrl(nextPreviewUrl);
    }

    function handleSave() {
        if (!itemName.trim()) return;

        isSavedRef.current = true;

        if (
            initialItem.imagePreviewUrl?.startsWith("blob:") &&
            initialItem.imagePreviewUrl !== imagePreviewUrl
        ) {
            URL.revokeObjectURL(initialItem.imagePreviewUrl);
        }

        onSave({
            ...initialItem,
            item_name: itemName.trim(),
            quantity: Math.max(Number(quantity) || 1, 1),
            description: description.trim(),
            imageFile,
            imagePreviewUrl,
        });
    }

    return (
        <ModalShell maxWidth={620} maxHeight="none">
                <div className="p-3 p-md-4">
                    <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
                        <SectionTitle
                            icon={PackagePlus}
                            title={initialItem.item_name ? "Edit Barang" : "Tambah Barang"}
                            description="Isi nama barang, jumlah, keterangan, dan foto jika diperlukan."
                        />

                        <button
                            type="button"
                            onClick={onClose}
                            className="btn d-flex align-items-center justify-content-center"
                            style={{
                                width: 34,
                                height: 34,
                                borderRadius: 6,
                                border: "1px solid var(--airmail-pale)",
                                color: "var(--airmail-ink)",
                            }}
                        >
                            <X size={16} />
                        </button>
                    </div>

                    <div className="row g-3">
                        <div className="col-12 col-md-8">
                            <TextField
                                id="nama-barang"
                                label="Nama Barang"
                                value={itemName}
                                onChange={(event) => setItemName(event.target.value)}
                                placeholder="Contoh: Dokumen kontrak"
                            />
                        </div>

                        <div className="col-12 col-md-4">
                            <TextField
                                id="jumlah-barang"
                                label="Jumlah"
                                type="number"
                                min="1"
                                value={quantity}
                                onChange={(event) => setQuantity(event.target.value)}
                            />
                        </div>

                        <div className="col-12">
                            <TextAreaField
                                id="keterangan-barang"
                                label="Keterangan"
                                value={description}
                                onChange={(event) => setDescription(event.target.value)}
                                placeholder="Contoh: Map coklat, dokumen rahasia, perlu tanda tangan."
                            />
                        </div>

                        <div className="col-12">
                            <FieldLabel>Foto Barang</FieldLabel>
                            <label
                                className="d-flex align-items-center justify-content-between gap-3"
                                style={{
                                    border: "1px dashed var(--airmail-mid)",
                                    backgroundColor: "#fff",
                                    borderRadius: 8,
                                    padding: "0.9rem",
                                    cursor: "pointer",
                                }}
                            >
                                <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
                                    <div
                                        className="d-flex align-items-center justify-content-center flex-shrink-0"
                                        style={{
                                            width: 42,
                                            height: 42,
                                            borderRadius: 8,
                                            backgroundColor: "var(--airmail-pale)",
                                            color: "var(--airmail-ink)",
                                            overflow: "hidden",
                                        }}
                                    >
                                        {imagePreviewUrl ? (
                                            <img src={imagePreviewUrl} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                                        ) : (
                                            <FileImage size={19} />
                                        )}
                                    </div>

                                    <div style={{ minWidth: 0 }}>
                                        <p className="body-font fw-semibold mb-1 text-truncate" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                                            {imageFile ? imageFile.name : "Upload foto barang"}
                                        </p>
                                        <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}>
                                            JPG, PNG, WEBP. Maksimal 5MB per file.
                                        </p>
                                    </div>
                                </div>

                                <Upload size={18} color="var(--airmail-mid)" />
                                <input
                                    type="file"
                                    accept="image/*"
                                    capture="environment"
                                    className="d-none"
                                    onChange={handleFileChange}
                                />
                            </label>
                        </div>
                    </div>

                    <div className="d-flex flex-column flex-md-row gap-2 mt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn fw-semibold w-100"
                            style={{
                                border: "1px solid var(--airmail-pale)",
                                color: "var(--airmail-ink)",
                                borderRadius: 6,
                                minHeight: 46,
                            }}
                        >
                            Batal
                        </button>

                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={!itemName.trim()}
                            className="btn fw-semibold w-100"
                            style={{
                                backgroundColor: "var(--airmail-mid)",
                                color: "var(--airmail-white)",
                                borderRadius: 6,
                                border: "none",
                                minHeight: 46,
                                opacity: !itemName.trim() ? 0.6 : 1,
                            }}
                        >
                            Simpan Barang
                        </button>
                    </div>
                </div>
        </ModalShell>
    );
}
