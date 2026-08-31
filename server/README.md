### Standar Penamaan

| Jenis | Format | Contoh |
|---|---|---|
| Nama file | **kebab-case** | `shipment-service.js` |
| Nama func/var | **camelCase** | `getShipmentById` |
| Nama class | **PascalCase** | `AppError` |
| Nama constant | **UPPER_SNAKE_CASE** | `SHIPMENT_STATUS` |

---
### Perintah berguna untuk efektifitas
1. Cek Unused Dependency: *`npx depcheck`*
2. Cek Outdated Dependency: *`npm outdated`*
3. Go to definition *`F12`*
4. Cari tempat fungsi dipakai *`Shift + F12`*
5. Bandigin sebelum commit *`git diff`*

### Extentions yang membantu
1. Cek Jumlah Line Code: *`VS Code Counter (Kentaro Ushiyama)`*
2. Cek Folder Tree: *`file-tree-generator (Shinotatwu-DS)`*
3. Copy file/folder ke Prompt: *`Files2Prompt (Thomas McKanna)`*
4. Share Workspace: *`Live Share (Microsoft)`*

### Commit message (Conventional Commit)
`type(scope): description`

| Type | Kegunaan | Contoh |
|---|---|---|
| `feat` | Menambah fitur baru | `feat(auth): add switch role` |
| `fix` | Memperbaiki bug | `fix(shipment): prevent duplicate tracking` |
| `refactor` | Refactor tanpa mengubah behavior | `refactor(box): move query to repository` |
| `chore` | Maintenance / dependency / config | `chore: update dependencies` |
| `docs` | Perubahan dokumentasi | `docs: add backend architecture guide` |
| `style` | Format code tanpa mengubah logic | `style: format shipment module` |
| `test` | Menambah / memperbaiki test | `test(auth): add login service test` |

#### Aturan Commit
1. Gunakan huruf kecil pada `type` dan `scope`.
2. Description singkat dan jelas.
3. Tidak perlu titik di akhir commit.
4. Satu commit sebaiknya mewakili **satu perubahan logis**.
5. `scope` opsional jika perubahan bersifat global.

### Nama Branch

| Type | Kegunaan | Contoh |
|---|---|---|
| `master` | Branch utama pengembangan / integrasi code |
| `production` | Branch yang selalu digunakan untuk versi website production |
| `archive/` | Menyimpan versi / implementasi lama sebelum ditinggalkan |
| `bugfix/` | Perbaikan bug / behavior yang salah / maintenance |
| `exp/` | Eksperimen / proof of concept yang belum pasti dipakai | 
| `feature/` | Fitur / Flow / Concept baru |
| `refactor/` | Refactor code tanpa mengubah tujuan utama fitur | 
| `release/` | Persiapan versi yang akan dirilis |

### Versi Aplikasi Naming

***Tidak memakai Semantic Versioning***

Format:

`v1.2026.08-FE2.BE1`

| Bagian    | Arti                                                                                     |
| --------- | ---------------------------------------------------------------------------------------- |
| `1`       | Major version aplikasi                                                                   |
| `2026.08` | Periode rilis / update / deploy                                                          |
| `FE2`     | Frontend yang di-deploy ke staging / production untuk ke-x kalinya pada periode tersebut |
| `BE1`     | Backend yang di-deploy ke staging / production untuk ke-x kalinya pada periode tersebut  |
