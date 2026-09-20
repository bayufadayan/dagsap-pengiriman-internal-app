# API Contract — Dagsap JNT Internal

Dokumen ini merekam kontrak endpoint yang benar-benar terpasang pada `src/app.js` dan `src/routes/*.js`. Grup resource dan path di dalam setiap grup diurutkan alfabetis. Method pada path yang sama ditempatkan berdekatan.

## Konvensi

- Base URL API: `{APP_URL}/api`.
- Endpoint terproteksi memakai header `Authorization: Bearer <accessToken>`.
- Role: `super_admin`, `pic`, `driver`, dan `user`.
- Singkatan akses pada tabel: `SA` = `super_admin`; `Semua` = semua role terautentikasi.
- Semua path parameter `:id`, `:boxId`, `:shipmentId`, `:userId`, dan `:requestId` adalah UUID.
- Request JSON memakai `Content-Type: application/json`, kecuali endpoint upload yang memakai `multipart/form-data`.
- Tanggal saja memakai format `YYYY-MM-DD`. Date-time menerima string tanggal/waktu yang tidak kosong.
- Query `page` dimulai dari `1`. Query `limit` maksimal `100`.
- `PATCH` dan `PUT` pada implementasi saat ini menggunakan handler dan skema update parsial yang sama. Karena itu, `PUT` tidak mewajibkan representasi resource lengkap.
- Endpoint `/search` mengembalikan hasil ringkas tanpa objek pagination. Endpoint daftar pada path collection mengembalikan hasil berpaginasi.

### Bentuk respons

Respons sukses:

```json
{
  "success": true,
  "message": "Pesan hasil operasi",
  "data": {}
}
```

Respons daftar berpaginasi:

```json
{
  "success": true,
  "message": "Daftar data berhasil diambil",
  "data": {
    "rows": [],
    "pagination": {
      "page": 1,
      "limit": 10,
      "totalData": 0,
      "totalPage": 0
    }
  }
}
```

Respons gagal:

```json
{
  "success": false,
  "message": "Pesan error",
  "data": null
}
```

Untuk error validasi Zod, `data` berisi array `{ "field": string, "message": string }`. Status umum: `400` validasi/request salah, `401` token tidak ada/tidak valid, `403` role tidak diizinkan, `404` resource/route tidak ditemukan, `409` konflik state/data unik, dan `500` error internal.

## Daftar Endpoint

## Authentication

Base path: `/api/auth`

| Method | Path | Akses | Input | Status | Data sukses |
|---|---|---|---|---:|---|
| `POST` | `/api/auth/change-password` | Semua | Body `ChangePasswordBody` | `200` | `null` |
| `POST` | `/api/auth/forgot-password` | Publik | Body `ForgotPasswordBody` | `200` | `null` |
| `POST` | `/api/auth/login` | Publik | Body `LoginBody` | `200` | `{ accessToken, user }`; memasang cookie `refreshToken` |
| `POST` | `/api/auth/logout` | Publik | — | `200` | `null`; menghapus cookie `refreshToken` |
| `POST` | `/api/auth/refresh` | Publik | Cookie HTTP-only `refreshToken` | `200` | `{ accessToken }` |
| `POST` | `/api/auth/register` | SA | Body `RegisterBody` | `201` | user baru tanpa password |
| `POST` | `/api/auth/reset-password` | Publik | Body `ResetPasswordBody` | `200` | `null` |
| `POST` | `/api/auth/switch-role` | Semua | Body `{ role }` | `200` | `{ accessToken, user }`; memperbarui cookie `refreshToken` |

## Box Shipments

Base path: `/api/box-shipments`

| Method | Path | Akses | Input | Status | Data sukses |
|---|---|---|---|---:|---|
| `GET` | `/api/box-shipments` | SA | Query `BoxShipmentListQuery` | `200` | `{ rows, pagination }` |
| `GET` | `/api/box-shipments/:id` | SA | — | `200` | box-shipment |
| `DELETE` | `/api/box-shipments/:id` | SA | — | `200` | `null` |
| `PATCH` | `/api/box-shipments/:id` | SA | Body `UpdateBoxShipmentBody` | `200` | box-shipment yang diperbarui |
| `PUT` | `/api/box-shipments/:id` | SA | Body `UpdateBoxShipmentBody` | `200` | box-shipment yang diperbarui |
| `GET` | `/api/box-shipments/by-box/:boxId` | SA, PIC, USER | Query `BoxShipmentHistoryQuery` | `200` | `{ box, summary, rows, pagination }` |
| `GET` | `/api/box-shipments/by-shipment/:shipmentId` | SA, PIC, USER | Query `BoxShipmentHistoryQuery` | `200` | `{ shipment, summary, rows, pagination }` |
| `GET` | `/api/box-shipments/search` | SA | Query `BoxShipmentSearchQuery` | `200` | array hasil pencarian |

## Boxes

Base path: `/api/boxes`

| Method | Path | Akses | Input | Status | Data sukses |
|---|---|---|---|---:|---|
| `GET` | `/api/boxes` | SA, PIC, DRIVER | Query `BoxListQuery` | `200` | `{ rows, pagination }` |
| `POST` | `/api/boxes` | Semua | Body `CreateBoxBody` | `200`/`201` | box yang sudah ada/baru dibuat |
| `GET` | `/api/boxes/:id` | SA, PIC, DRIVER | — | `200` | box |
| `DELETE` | `/api/boxes/:id` | SA, PIC | — | `200` | `null` |
| `PATCH` | `/api/boxes/:id` | Semua | Body `UpdateBoxBody` | `200` | box yang diperbarui |
| `PUT` | `/api/boxes/:id` | SA | Body `UpdateBoxBody` | `200` | box yang diperbarui |
| `POST` | `/api/boxes/:id/assign-driver` | SA, PIC | Body `AssignDriverBody` | `201` | hasil penugasan driver |
| `DELETE` | `/api/boxes/:id/driver-assignment` | SA, PIC | — | `200` | hasil pembatalan penugasan |
| `POST` | `/api/boxes/:id/lock` | Semua | Body `LockBoxBody` opsional | `200` | hasil penguncian box |
| `POST` | `/api/boxes/:id/remove-shipment` | Semua | Body `RemoveShipmentFromBoxBody` | `200` | hasil pengeluaran shipment |
| `POST` | `/api/boxes/:id/scan-shipment` | Semua | Body `ScanShipmentToBoxBody` | `200` | hasil scan/penambahan shipment |
| `GET` | `/api/boxes/:id/shipments` | Semua | Query `active_only` (boolean, default `true`) | `200` | isi box |
| `POST` | `/api/boxes/:id/unlock` | SA, PIC | — | `200` | hasil membuka box |
| `GET` | `/api/boxes/incoming` | SA, PIC | Query `BoxSearchQuery` | `200` | array box incoming |
| `GET` | `/api/boxes/open` | Semua | Query `location_id`, `date` | `200` | box terbuka atau `null` |
| `GET` | `/api/boxes/search` | SA, PIC, DRIVER | Query `BoxSearchQuery` | `200` | array hasil pencarian |

## Complaints

Base path: `/api/complaints`

| Method | Path | Akses | Input | Status | Data sukses |
|---|---|---|---|---:|---|
| `GET` | `/api/complaints` | SA | Query `ComplaintListQuery` | `200` | `{ rows, pagination }` |
| `GET` | `/api/complaints/:id` | SA | — | `200` | complaint |
| `DELETE` | `/api/complaints/:id` | SA | — | `200` | `null` |
| `PATCH` | `/api/complaints/:id` | SA | Body `UpdateComplaintBody` | `200` | complaint yang diperbarui |
| `PUT` | `/api/complaints/:id` | SA | Body `UpdateComplaintBody` | `200` | complaint yang diperbarui |
| `POST` | `/api/complaints/:id/assign` | SA, PIC | Body `AssignComplaintBody` | `200` | hasil penugasan complaint |
| `POST` | `/api/complaints/:id/close` | SA, PIC, USER | Body `CloseComplaintBody` | `200` | hasil penutupan complaint |
| `GET` | `/api/complaints/:id/detail` | SA, PIC, USER | — | `200` | `{ complaint, shipment, history }` |
| `POST` | `/api/complaints/:id/resolve` | SA, PIC | Body `ResolveComplaintBody` | `200` | hasil penyelesaian complaint |
| `GET` | `/api/complaints/search` | SA | Query `ComplaintSearchQuery` | `200` | array hasil pencarian |

## Dashboard

Base path: `/api/dashboard`

| Method | Path | Akses | Input | Status | Data sukses |
|---|---|---|---|---:|---|
| `GET` | `/api/dashboard/admin` | SA | — | `200` | ringkasan dashboard admin |
| `GET` | `/api/dashboard/pic` | SA, PIC | — | `200` | ringkasan dashboard PIC |
| `GET` | `/api/dashboard/user` | SA, USER | — | `200` | ringkasan dashboard user aktif |

## Delivery Proofs

Base path: `/api/delivery-proofs`

| Method | Path | Akses | Input | Status | Data sukses |
|---|---|---|---|---:|---|
| `GET` | `/api/delivery-proofs` | SA, PIC, DRIVER | Query `DeliveryProofListQuery` | `200` | `{ rows, pagination }` |
| `POST` | `/api/delivery-proofs` | SA, PIC, DRIVER | Body `CreateDeliveryProofBody` | `201` | delivery proof baru |
| `GET` | `/api/delivery-proofs/:id` | SA, PIC, DRIVER | — | `200` | delivery proof |
| `DELETE` | `/api/delivery-proofs/:id` | SA, PIC, DRIVER | — | `200` | `null` |
| `PATCH` | `/api/delivery-proofs/:id` | SA, PIC, DRIVER | Body `UpdateDeliveryProofBody` | `200` | delivery proof yang diperbarui |
| `PUT` | `/api/delivery-proofs/:id` | SA, PIC, DRIVER | Body `UpdateDeliveryProofBody` | `200` | delivery proof yang diperbarui |
| `GET` | `/api/delivery-proofs/search` | SA, PIC, DRIVER | Query `DeliveryProofSearchQuery` | `200` | array hasil pencarian |

## Driver Trips

Base path: `/api/driver-trips`

| Method | Path | Akses | Input | Status | Data sukses |
|---|---|---|---|---:|---|
| `GET` | `/api/driver-trips` | SA, PIC, DRIVER | Query `DriverTripListQuery` | `200` | `{ rows, pagination }` |
| `POST` | `/api/driver-trips` | SA, PIC, DRIVER | Body `CreateDriverTripBody` | `201` | driver trip baru |
| `GET` | `/api/driver-trips/:id` | SA, PIC, DRIVER | — | `200` | driver trip |
| `DELETE` | `/api/driver-trips/:id` | SA | — | `200` | `null` |
| `PATCH` | `/api/driver-trips/:id` | SA | Body `UpdateDriverTripBody` | `200` | driver trip yang diperbarui |
| `PUT` | `/api/driver-trips/:id` | SA | Body `UpdateDriverTripBody` | `200` | driver trip yang diperbarui |
| `POST` | `/api/driver-trips/:id/arrive` | SA, PIC, DRIVER | Body `ArriveDriverTripBody` opsional | `200` | hasil kedatangan trip |
| `POST` | `/api/driver-trips/:id/cancellation-request` | DRIVER | Body `PickupCancellationBody` | `201` | pengajuan pembatalan pickup |
| `POST` | `/api/driver-trips/:id/complete` | SA, PIC, DRIVER | Body `CompleteDriverTripBody` opsional | `200` | hasil penyelesaian trip |
| `POST` | `/api/driver-trips/:id/depart` | SA, PIC, DRIVER | Body `DepartDriverTripBody` opsional | `200` | hasil keberangkatan trip |
| `GET` | `/api/driver-trips/:id/shipments` | SA, PIC, DRIVER | — | `200` | daftar shipment dalam trip |
| `POST` | `/api/driver-trips/:id/unload` | SA, PIC, DRIVER | Body `UnloadDriverTripBody` | `200` | hasil unload shipment |
| `PATCH` | `/api/driver-trips/cancellation-requests/:requestId/review` | SA, PIC | Body `ReviewPickupCancellationBody` | `200` | hasil review pengajuan |
| `GET` | `/api/driver-trips/search` | SA | Query `DriverTripSearchQuery` | `200` | array hasil pencarian |

## General

| Method | Path | Akses | Input | Status | Data sukses |
|---|---|---|---|---:|---|
| `GET` | `/` | Publik | — | `302` | redirect ke `/api` |
| `GET` | `/api` | Publik | — | `200` | `null` |
| `GET` | `/ping` | Publik | — | `200` | `{ timestamp }` dalam UTC+07:00 |
| `GET` | `/uploads/:filename` | Publik | nama file | `200` | file statis dari `public/uploads` |

## Locations

Base path: `/api/locations`

| Method | Path | Akses | Input | Status | Data sukses |
|---|---|---|---|---:|---|
| `GET` | `/api/locations` | SA | Query `LocationListQuery` | `200` | `{ rows, pagination }` |
| `POST` | `/api/locations` | SA | Body `CreateLocationBody` | `201` | location baru |
| `GET` | `/api/locations/:id` | SA | — | `200` | location |
| `DELETE` | `/api/locations/:id` | SA | — | `200` | `null`; location dinonaktifkan |
| `PATCH` | `/api/locations/:id` | SA | Body `UpdateLocationBody` | `200` | location yang diperbarui |
| `GET` | `/api/locations/:id/shipments/unboxed` | SA, PIC | — | `200` | array shipment tanpa box di lokasi |
| `GET` | `/api/locations/check-flow/:id` | Semua | — | `200` | string `standard` atau `pic_less` |
| `GET` | `/api/locations/current` | PIC | — | `200` | location PIC aktif |
| `PATCH` | `/api/locations/current` | PIC | Body `UpdatePicLocationBody` | `200` | location PIC yang diperbarui |
| `GET` | `/api/locations/search` | Semua | Query `q`, `exclude` | `200` | array hasil pencarian |

## Notification Logs

Base path: `/api/notification-logs`

| Method | Path | Akses | Input | Status | Data sukses |
|---|---|---|---|---:|---|
| `GET` | `/api/notification-logs` | SA | Query `NotificationLogListQuery` | `200` | `{ rows, pagination }` |
| `GET` | `/api/notification-logs/:id` | SA | — | `200` | notification log |
| `DELETE` | `/api/notification-logs/:id` | SA | — | `200` | `null` |
| `PATCH` | `/api/notification-logs/:id` | SA | Body `UpdateNotificationLogBody` | `200` | notification log yang diperbarui |
| `PUT` | `/api/notification-logs/:id` | SA | Body `UpdateNotificationLogBody` | `200` | notification log yang diperbarui |
| `GET` | `/api/notification-logs/search` | SA | Query `NotificationLogSearchQuery` | `200` | array hasil pencarian |

## Shipment Items

Base path: `/api/shipment-items`

| Method | Path | Akses | Input | Status | Data sukses |
|---|---|---|---|---:|---|
| `GET` | `/api/shipment-items` | SA | Query `ShipmentItemListQuery` | `200` | `{ rows, pagination }` |
| `GET` | `/api/shipment-items/:id` | SA | — | `200` | shipment item |
| `DELETE` | `/api/shipment-items/:id` | SA | — | `200` | `null` |
| `PATCH` | `/api/shipment-items/:id` | SA | Body `UpdateShipmentItemBody` | `200` | shipment item yang diperbarui |
| `PUT` | `/api/shipment-items/:id` | SA | Body `UpdateShipmentItemBody` | `200` | shipment item yang diperbarui |
| `GET` | `/api/shipment-items/search` | SA | Query `ShipmentItemSearchQuery` | `200` | array hasil pencarian |

## Shipments

Base path: `/api/shipments`

| Method | Path | Akses | Input | Status | Data sukses |
|---|---|---|---|---:|---|
| `GET` | `/api/shipments` | SA | Query `ShipmentListQuery` | `200` | `{ rows, pagination }` |
| `POST` | `/api/shipments` | Semua | Body `CreateShipmentBody` | `201` | shipment baru |
| `GET` | `/api/shipments/:id` | SA | — | `200` | shipment |
| `DELETE` | `/api/shipments/:id` | SA | — | `200` | `null` |
| `PATCH` | `/api/shipments/:id` | SA | Body `UpdateShipmentBody` | `200` | shipment yang diperbarui |
| `PUT` | `/api/shipments/:id` | SA | Body `UpdateShipmentBody` | `200` | shipment yang diperbarui |
| `POST` | `/api/shipments/:id/cancel` | Semua | Body `CancelShipmentBody` | `200` | shipment yang dibatalkan |
| `POST` | `/api/shipments/:id/complaints` | Semua | Body `CreateComplaintBody` | `201` | complaint baru |
| `POST` | `/api/shipments/:id/complete` | SA | Body `{ notes? }` (belum divalidasi skema) | `200` | shipment yang diselesaikan |
| `POST` | `/api/shipments/:id/confirm-received` | Semua | Body `{ notes? }` | `200` | shipment yang dikonfirmasi |
| `POST` | `/api/shipments/:id/create-return` | Semua | Body `CreateReturnShipmentBody` | `201` | return shipment baru |
| `GET` | `/api/shipments/:id/delivery-proofs` | Semua | — | `200` | array delivery proof |
| `POST` | `/api/shipments/:id/delivery-proofs` | Semua | Body `CreateShipmentDeliveryProofBody` | `201` | delivery proof baru |
| `GET` | `/api/shipments/:id/detail` | Semua | — | `200` | detail lengkap shipment |
| `GET` | `/api/shipments/:id/returns` | Semua | — | `200` | array return shipment |
| `GET` | `/api/shipments/:id/tracking` | Semua | — | `200` | array timeline tracking |
| `GET` | `/api/shipments/box-queue` | SA, PIC | Query `BoxQueueShipmentQuery` | `200` | `{ rows, pagination }` |
| `GET` | `/api/shipments/incoming/my` | Semua | Query `ShipmentListQuery` | `200` | `{ rows, pagination }` shipment masuk |
| `GET` | `/api/shipments/my` | Semua | Query `ShipmentListQuery` | `200` | `{ rows, pagination }` shipment milik user |
| `GET` | `/api/shipments/search` | SA | Query `ShipmentSearchQuery` | `200` | array hasil pencarian |

## Uploads

Base path: `/api/uploads`

| Method | Path | Akses | Input | Status | Data sukses |
|---|---|---|---|---:|---|
| `POST` | `/api/uploads` | Semua | `multipart/form-data`, satu atau lebih file gambar | `201` | object `{ [fieldName]: imageUrl }` dari layanan SDEE |
| `POST` | `/api/uploads/legacy` | Semua | `multipart/form-data`, satu atau lebih file gambar | `201` | object `{ [fieldName]: imageUrl }` dari penyimpanan lokal |

File yang diterima: JPEG/JPG, PNG, atau WEBP; maksimal 5 MB per file. Nama field harus unik untuk endpoint utama. Endpoint menerima nama field bebas dan mempertahankan nama tersebut sebagai key pada `data`.

## User Roles

Base path: `/api/user-roles`

| Method | Path | Akses | Input | Status | Data sukses |
|---|---|---|---|---:|---|
| `GET` | `/api/user-roles` | SA | Query `UserRoleListQuery` | `200` | `{ rows, pagination }` |
| `POST` | `/api/user-roles` | SA | Body `UserRoleBody` | `201` | user-role baru |
| `GET` | `/api/user-roles/:id` | SA | — | `200` | user-role |
| `DELETE` | `/api/user-roles/:id` | SA | — | `200` | `null` |
| `PATCH` | `/api/user-roles/:id` | SA | Body `UserRoleBody` parsial | `200` | user-role yang diperbarui |
| `GET` | `/api/user-roles/user/:userId` | SA | — | `200` | `{ user, roles }` |

## Users

Base path: `/api/users`

| Method | Path | Akses | Input | Status | Data sukses |
|---|---|---|---|---:|---|
| `GET` | `/api/users` | SA | Query `UserListQuery` | `200` | `{ rows, pagination }` |
| `GET` | `/api/users/:id` | SA | — | `200` | user |
| `DELETE` | `/api/users/:id` | SA | — | `200` | `null` |
| `PATCH` | `/api/users/:id` | SA | Body `UpdateUserBody` | `200` | user yang diperbarui |
| `GET` | `/api/users/drivers` | SA, PIC | Query `location_id?` | `200` | array driver beserta status availability |
| `GET` | `/api/users/me` | Semua | — | `200` | profil user aktif |
| `PATCH` | `/api/users/me` | Semua | Body `UpdateProfileBody` | `200` | profil yang diperbarui |
| `GET` | `/api/users/search` | SA, USER | Query `UserSearchQuery` | `200` | array hasil pencarian |

## Skema Input

Tanda `?` berarti opsional. `nullable` berarti nilai `null` diterima. Semua field lain wajib.

### Authentication

```text
ChangePasswordBody = {
  oldPassword: string(min 1),
  newPassword: string(min 6)
}

ForgotPasswordBody = {
  email: email
}

LoginBody = {
  identifier: string(min 1),       // email atau employee_id
  password: string(min 1)
}

RegisterBody = {
  employee_id: string,
  name: string(3..150),
  email?: email,
  password: string(min 6),
  role?: Role = "user",
  phone?: string(max 30),
  position?: string,
  default_location_id?: string     // controller belum memvalidasi UUID field ini
}

ResetPasswordBody = {
  token: string(min 1),
  newPassword: string(min 6)
}
```

### Box Shipments

```text
BoxShipmentSearchQuery = {
  q?: string = "",
  box_id?: UUID,
  shipment_id?: UUID,
  added_by_id?: UUID,
  source?: BoxShipmentSource
}

BoxShipmentListQuery = BoxShipmentSearchQuery + {
  page?: integer(min 1) = 1,
  limit?: integer(1..100) = 10
}

BoxShipmentHistoryQuery = {
  active_only?: boolean = false,
  page?: integer(min 1) = 1,
  limit?: integer(1..100) = 10,
  sort?: "added_at" | "removed_at" | "created_at" | "updated_at",
  order?: "ASC" | "DESC"
}

UpdateBoxShipmentBody = {
  box_id?: UUID,
  shipment_id?: UUID,
  added_by_id?: UUID | null,
  source?: BoxShipmentSource,
  added_at?: datetime | null,
  removed_at?: datetime | null
}
```

### Boxes

```text
BoxSearchQuery = {
  q?: string = "",
  location_id?: UUID,
  status?: BoxStatus,
  box_date?: string
}

BoxListQuery = BoxSearchQuery + {
  page?: integer(min 1) = 1,
  limit?: integer(1..100) = 10
}

CreateBoxBody = {
  location_id: UUID,
  destination_location_id?: UUID,
  box_date: date(YYYY-MM-DD),
  name?: string(1..120),
  notes?: string | null
}

AssignDriverBody = {
  driver_id: UUID,
  to_location_id: UUID,
  notes?: string | null
}

LockBoxBody = {
  notes?: string | null
}

RemoveShipmentFromBoxBody = {
  shipment_id: UUID,
  reason: string(3..500)
}

ScanShipmentToBoxBody = {
  shipment_id?: UUID,
  shipment_code?: string(2..80),   // minimal salah satu id/code wajib ada
  notes?: string | null
}

UpdateBoxBody = {
  code?: string(2..80),
  name?: string(1..120) | null,
  location_id?: UUID,
  destination_location_id?: UUID,
  box_date?: date(YYYY-MM-DD),
  status?: BoxStatus,
  locked_at?: datetime | null,
  picked_up_at?: datetime | null,
  completed_at?: datetime | null,
  notes?: string | null
}
```

### Complaints

```text
ComplaintSearchQuery = {
  q?: string = "",
  shipment_id?: UUID,
  reported_by_id?: UUID,
  assigned_to_id?: UUID,
  status?: ComplaintStatus
}

ComplaintListQuery = ComplaintSearchQuery + {
  page?: integer(min 1) = 1,
  limit?: integer(1..100) = 10
}

AssignComplaintBody = {
  assigned_to_id: UUID,
  notes?: string(max 500)
}

CloseComplaintBody = {
  notes?: string(max 1000),
  complete_shipment?: boolean = false
}

CreateComplaintBody = {
  description: string(10..1000)
}

ResolveComplaintBody = {
  resolution_note: string(5..1000)
}

UpdateComplaintBody = {
  shipment_id?: UUID,
  reported_by_id?: UUID,
  assigned_to_id?: UUID | null,
  description?: string(min 3),
  status?: ComplaintStatus,
  resolution_note?: string | null,
  resolved_at?: datetime | null,
  closed_at?: datetime | null
}
```

### Delivery Proofs

```text
DeliveryProofSearchQuery = {
  q?: string = "",
  shipment_id?: UUID,
  uploaded_by_id?: UUID
}

DeliveryProofListQuery = DeliveryProofSearchQuery + {
  page?: integer(min 1) = 1,
  limit?: integer(1..100) = 10
}

CreateDeliveryProofBody = {
  shipment_id: UUID,
  uploaded_by_id?: UUID | null,
  file_url: string(1..255),
  notes?: string | null
}

UpdateDeliveryProofBody = {
  shipment_id?: UUID,
  uploaded_by_id?: UUID | null,
  file_url?: string(1..255),
  notes?: string | null
}
```

### Driver Trips

```text
DriverTripSearchQuery = {
  q?: string = "",
  driver_id?: UUID,
  box_id?: UUID,
  from_location_id?: UUID,
  to_location_id?: UUID,
  status?: DriverTripStatus
}

DriverTripListQuery = DriverTripSearchQuery + {
  page?: integer(min 1) = 1,
  limit?: integer(1..100) = 10
}

CreateDriverTripBody = {
  driver_id: UUID,
  box_id: UUID,
  from_location_id: UUID,
  to_location_id: UUID,
  notes?: string | null,
  shipments?: [{ shipment_id: UUID }] = []
}

ArriveDriverTripBody = {
  notes?: string | null,
  complete_trip?: boolean = false
}

CompleteDriverTripBody = {
  notes?: string | null
}

DepartDriverTripBody = {
  notes?: string | null,
  to_location_id?: UUID,
  shipments?: [{ shipment_id: UUID }] // jika diberikan, minimal satu
}

PickupCancellationBody = {
  reason: string(5..1000)
}

ReviewPickupCancellationBody = {
  decision: "approved" | "rejected",
  review_notes?: string | null
}

UnloadDriverTripBody = {
  unload_all?: boolean = false,
  shipment_ids?: UUID[],            // unload_all=true atau minimal satu ID wajib ada
  notes?: string | null
}

UpdateDriverTripBody = {
  code?: string(2..80),
  driver_id?: UUID,
  box_id?: UUID,
  from_location_id?: UUID,
  to_location_id?: UUID | null,
  status?: DriverTripStatus,
  departed_at?: datetime | null,
  arrived_at?: datetime | null,
  completed_at?: datetime | null,
  notes?: string | null
}
```

### Locations

```text
LocationListQuery = {
  q?: string = "",
  is_active?: boolean,
  page?: integer(min 1) = 1,
  limit?: integer(1..100) = 20
}

CreateLocationBody = {
  name: string(2..150),              // disimpan uppercase
  code?: string(2..50),              // disimpan uppercase; dapat digenerate
  type?: LocationType = "other",
  location_flow_type?: LocationFlowType = "standard",
  pickup_assignment_mode?: PickupAssignmentMode = "driver_self_service",
  address?: string(min 5),
  phone?: string(max 30),
  is_active?: boolean = true
}

UpdateLocationBody = partial(CreateLocationBody)

UpdatePicLocationBody = partial(CreateLocationBody tanpa is_active)
```

Query pencarian location:

- `q?: string` — kata kunci.
- `exclude?: string` — daftar ID dipisahkan koma.

### Notification Logs

```text
NotificationLogSearchQuery = {
  q?: string = "",
  receiver_id?: UUID,
  sender_id?: UUID,
  shipment_id?: UUID,
  complaint_id?: UUID,
  type?: NotificationType,
  is_read?: boolean
}

NotificationLogListQuery = NotificationLogSearchQuery + {
  page?: integer(min 1) = 1,
  limit?: integer(1..100) = 10
}

UpdateNotificationLogBody = {
  receiver_id?: UUID,
  sender_id?: UUID | null,
  shipment_id?: UUID | null,
  complaint_id?: UUID | null,
  type?: NotificationType,
  title?: string(2..150),
  message?: string(min 2),
  payload?: any | null,
  is_read?: boolean,
  read_at?: datetime | null
}
```

### Shipment Items

```text
ShipmentItemSearchQuery = {
  q?: string = "",
  shipment_id?: UUID
}

ShipmentItemListQuery = ShipmentItemSearchQuery + {
  page?: integer(min 1) = 1,
  limit?: integer(1..100) = 10
}

UpdateShipmentItemBody = {
  shipment_id?: UUID,
  item_code?: string | null,
  item_name?: string(2..200),
  quantity?: integer(min 1),
  description?: string | null
}
```

### Shipments

```text
ShipmentFilters = {
  status?: ShipmentStatus,
  created_by_id?: UUID,
  sender_id?: UUID,
  recipient_id?: UUID,
  origin_location_id?: UUID,
  destination_location_id?: UUID,
  current_location_id?: UUID,
  current_box_id?: UUID,
  current_driver_trip_id?: UUID,
  is_round_trip?: boolean
}

ShipmentSearchQuery = { q?: string = "", ...ShipmentFilters }

ShipmentListQuery = ShipmentSearchQuery + {
  page?: integer(min 1) = 1,
  limit?: integer(1..100) = 10
}

BoxQueueShipmentQuery = {
  q?: string = "",
  location_id?: UUID,
  page?: integer(min 1) = 1,
  limit?: integer(1..100) = 10
}

ShipmentItemInput = {
  item_name: string(2..200),
  quantity?: integer(min 1) = 1,
  description?: string | null,
  img_item_url?: string | null
}

CreateShipmentBody = {
  shipment_category: ShipmentCategory,
  sender_id?: UUID | null,
  sender_name: string(2..150),
  sender_phone?: string | null,
  recipient_id?: UUID | null,
  recipient_name: string(2..150),
  recipient_alias?: string(2..150) | null,
  recipient_phone?: string | null,
  origin_location_id: UUID,
  destination_location_id: UUID,
  is_round_trip?: boolean = false,
  parent_shipment_id?: UUID | null,
  notes?: string | null,
  items?: ShipmentItemInput[] = []
}

CancelShipmentBody = {
  reason: string(3..500)
}

CreateReturnShipmentBody = {
  sender_name?: string(2..150),
  sender_phone?: string | null,
  recipient_name?: string(2..150),
  recipient_phone?: string | null,
  notes?: string | null,
  items?: ShipmentItemInput[] = []
}

CreateShipmentDeliveryProofBody = {
  file_url: string(1..255),
  notes?: string | null
}

UpdateShipmentBody = {
  code?: string(2..80),
  created_by_id?: UUID | null,
  sender_id?: UUID | null,
  sender_name?: string(2..150),
  sender_phone?: string | null,
  recipient_id?: UUID | null,
  recipient_name?: string(2..150),
  recipient_phone?: string | null,
  origin_location_id?: UUID,
  destination_location_id?: UUID,
  current_location_id?: UUID | null,
  current_box_id?: UUID | null,
  current_driver_trip_id?: UUID | null,
  status?: ShipmentStatus,
  is_round_trip?: boolean,
  parent_shipment_id?: UUID | null,
  confirmed_at?: datetime | null,
  completed_at?: datetime | null,
  cancelled_at?: datetime | null,
  notes?: string | null
}
```

### User Roles

`UserRoleBody` belum memiliki skema Zod pada controller.

```text
UserRoleBody = {
  user_id: UUID,                     // alias userId juga diterima
  role: Role
}

UserRoleListQuery = {
  user_id?: UUID,                    // alias userId juga diterima
  role?: Role,
  page?: integer(min 1) = 1,
  limit?: integer(1..100) = 20
}
```

### Users

```text
UserListQuery = {
  q?: string = "",
  role?: Role,
  is_active?: boolean,
  page?: integer(min 1) = 1,
  limit?: integer(1..100) = 10
}

UserSearchQuery = {
  q?: string = "",
  location_id?: string,
  role?: Role,
  exclude_self?: boolean
}

UpdateProfileBody = {
  name?: string(3..150),
  email?: email | null,
  phone?: string(max 30) | null
}

UpdateUserBody = {
  employee_id?: string(max 50) | null,
  name?: string(3..150),
  email?: email | null,
  role?: Role,
  phone?: string(max 30) | null,
  position?: string(max 100) | null,
  default_location_id?: UUID | null,
  is_active?: boolean
}
```

## Nilai Enum

| Enum | Nilai |
|---|---|
| `BoxShipmentSource` | `pic_scan`, `driver_manual`, `system` |
| `BoxStatus` | `open`, `locked`, `picked_up`, `completed`, `cancelled` |
| `ComplaintStatus` | `open`, `in_review`, `resolved`, `closed`, `rejected` |
| `DriverTripStatus` | `preparing`, `departed`, `arrived`, `completed`, `cancelled` |
| `LocationFlowType` | `standard`, `pic_less` |
| `LocationType` | `office`, `factory`, `other` |
| `NotificationType` | `shipment`, `complaint`, `round_trip`, `system` |
| `PickupAssignmentMode` | `pic_assigned`, `driver_self_service` |
| `Role` | `user`, `driver`, `pic`, `super_admin` |
| `ShipmentCategory` | `document`, `goods` |
| `ShipmentStatus` | `pending`, `at_origin`, `boxed`, `ready_for_pickup`, `picked_up`, `in_transit`, `at_location`, `delivered`, `confirmed`, `completed`, `return_requested`, `returning`, `cancelled` |

## Catatan Implementasi

- Cookie `refreshToken` pada login dan switch-role dipasang dengan `httpOnly`, `secure`, `sameSite: none`, dan umur 7 hari.
- Endpoint logout tidak membutuhkan access token pada route saat ini; endpoint hanya membersihkan cookie di client.
- Endpoint user-role belum mempunyai validasi Zod. Validasi role dan keberadaan user dilakukan di service.
- Endpoint `POST /api/shipments/:id/complete` menerima `notes`, tetapi body belum divalidasi melalui skema.
- Static upload lokal dapat diakses melalui `/uploads/:filename`, di luar base path `/api`.
