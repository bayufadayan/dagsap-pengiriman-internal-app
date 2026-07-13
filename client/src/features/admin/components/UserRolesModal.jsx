
import { useEffect, useMemo, useState } from "react";
import { Alert, Button, Form, Modal, Spinner } from "react-bootstrap";
import { ShieldCheck } from "lucide-react";

import {
    createUserRoleAssignment,
    deleteUserRoleAssignment,
    getApiErrorMessage,
    getUserRoleAssignments,
    unwrapData,
    updateAdminUser,
} from "../api/adminApi";
import { humanize } from "./AdminDataGrid";

const ROLE_OPTIONS = ["user", "driver", "pic", "super_admin"];

export default function UserRolesModal({ show, user, onClose, onSaved }) {
    const [assignments, setAssignments] = useState([]);
    const [selectedRoles, setSelectedRoles] = useState([]);
    const [defaultRole, setDefaultRole] = useState("user");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const selectedRoleSet = useMemo(() => new Set(selectedRoles), [selectedRoles]);

    useEffect(() => {
        if (!show || !user?.id) return;

        let cancelled = false;

        async function loadAssignments() {
            setLoading(true);
            setError("");

            try {
                const response = await getUserRoleAssignments(user.id);
                const data = unwrapData(response) ?? {};
                const roleRows = Array.isArray(data.roles) ? data.roles : [];
                const roles = [
                    ...new Set([user.role, ...roleRows.map((item) => item.role)].filter(Boolean)),
                ];

                if (!cancelled) {
                    setAssignments(roleRows);
                    setSelectedRoles(roles);
                    setDefaultRole(user.role || roles[0] || "user");
                }
            } catch (requestError) {
                if (!cancelled) {
                    setError(getApiErrorMessage(requestError, "Gagal mengambil role user."));
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        loadAssignments();

        return () => {
            cancelled = true;
        };
    }, [show, user]);

    function toggleRole(role) {
        setSelectedRoles((current) => {
            const exists = current.includes(role);

            if (exists) {
                if (role === defaultRole) return current;
                return current.filter((item) => item !== role);
            }

            return [...current, role];
        });
    }

    function handleDefaultRoleChange(event) {
        const nextDefaultRole = event.target.value;
        setDefaultRole(nextDefaultRole);
        setSelectedRoles((current) =>
            current.includes(nextDefaultRole) ? current : [...current, nextDefaultRole],
        );
    }

    async function handleSave() {
        if (!user?.id) return;

        if (selectedRoles.length === 0) {
            setError("Minimal satu role harus dipilih.");
            return;
        }

        if (!selectedRoleSet.has(defaultRole)) {
            setError("Role default harus termasuk dalam role yang dipilih.");
            return;
        }

        setSaving(true);
        setError("");

        try {
            const existingRoles = new Set(assignments.map((item) => item.role));

            // Tambahkan role baru terlebih dahulu agar role tersebut valid saat dijadikan default.
            for (const role of selectedRoles) {
                if (!existingRoles.has(role)) {
                    await createUserRoleAssignment({ user_id: user.id, role });
                }
            }

            // Ubah default role setelah assignment tersedia.
            if (defaultRole !== user.role) {
                await updateAdminUser(user.id, { role: defaultRole });
            }

            // Hapus role lama yang tidak lagi dipilih. Role default baru tidak akan ikut terhapus.
            for (const assignment of assignments) {
                if (!selectedRoleSet.has(assignment.role) && assignment.role !== defaultRole) {
                    await deleteUserRoleAssignment(assignment.id);
                }
            }

            await onSaved?.();
            onClose?.();
        } catch (requestError) {
            setError(getApiErrorMessage(requestError, "Gagal menyimpan perubahan role."));
        } finally {
            setSaving(false);
        }
    }

    return (
        <Modal show={show} onHide={onClose} centered backdrop={saving ? "static" : true}>
            <Modal.Header closeButton={!saving}>
                <Modal.Title className="header-font fw-bold d-flex align-items-center gap-2">
                    <ShieldCheck size={19} />
                    Atur Role User
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>
                <div className="mb-3">
                    <div className="small text-muted">Pengguna</div>
                    <div className="fw-semibold" style={{ color: "var(--airmail-ink)" }}>
                        {user?.name || "-"}
                    </div>
                    <div className="small text-muted">{user?.employee_id || user?.email || "-"}</div>
                </div>

                {error && <Alert variant="danger">{error}</Alert>}

                {loading ? (
                    <div className="d-flex align-items-center justify-content-center gap-2 py-4">
                        <Spinner size="sm" />
                        <span>Memuat role...</span>
                    </div>
                ) : (
                    <>
                        <Form.Label className="fw-semibold">Role yang dimiliki</Form.Label>
                        <div className="d-flex flex-column gap-2 mb-4">
                            {ROLE_OPTIONS.map((role) => {
                                const checked = selectedRoleSet.has(role);
                                const isDefault = role === defaultRole;

                                return (
                                    <label
                                        key={role}
                                        className="d-flex align-items-center justify-content-between gap-3 p-3"
                                        style={{
                                            border: "1px solid var(--airmail-pale)",
                                            borderRadius: 8,
                                            cursor: isDefault ? "not-allowed" : "pointer",
                                            backgroundColor: checked ? "rgba(234, 241, 251, 0.42)" : "#fff",
                                        }}
                                    >
                                        <div>
                                            <div className="fw-semibold" style={{ color: "var(--airmail-ink)" }}>
                                                {humanize(role)}
                                            </div>
                                            <div className="small text-muted">
                                                {isDefault ? "Role default akun" : "Role tambahan yang bisa dipilih user"}
                                            </div>
                                        </div>

                                        <Form.Check
                                            type="checkbox"
                                            checked={checked}
                                            disabled={saving || isDefault}
                                            onChange={() => toggleRole(role)}
                                        />
                                    </label>
                                );
                            })}
                        </div>

                        <Form.Group>
                            <Form.Label className="fw-semibold">Role default saat login</Form.Label>
                            <Form.Select
                                value={defaultRole}
                                onChange={handleDefaultRoleChange}
                                disabled={saving}
                            >
                                {ROLE_OPTIONS.filter((role) => selectedRoleSet.has(role)).map((role) => (
                                    <option key={role} value={role}>
                                        {humanize(role)}
                                    </option>
                                ))}
                            </Form.Select>
                            <Form.Text className="text-muted">
                                Role default tidak bisa dihapus sebelum default role dipindahkan ke role lain.
                            </Form.Text>
                        </Form.Group>
                    </>
                )}
            </Modal.Body>

            <Modal.Footer>
                <Button variant="light" onClick={onClose} disabled={saving}>
                    Batal
                </Button>
                <Button
                    type="button"
                    onClick={handleSave}
                    disabled={loading || saving}
                    style={{ backgroundColor: "var(--airmail-mid)", borderColor: "var(--airmail-mid)" }}
                >
                    {saving ? "Menyimpan..." : "Simpan Role"}
                </Button>
            </Modal.Footer>
        </Modal>
    );
}
