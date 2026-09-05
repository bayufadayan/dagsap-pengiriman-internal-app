### Standar Penamaan

| Jenis         | Format               | Contoh                |
| ------------- | -------------------- | --------------------- |
| Nama file     | **kebab-case**       | `shipment-service.js` |
| Nama func/var | **camelCase**        | `getShipmentById`     |
| Nama class    | **PascalCase**       | `AppError`            |
| Nama constant | **UPPER_SNAKE_CASE** | `SHIPMENT_STATUS`     |

---

### Perintah berguna untuk efektifitas

1. Cek Unused Dependency: _`npx depcheck`_
2. Cek Outdated Dependency: _`npm outdated`_
3. Go to definition _`F12`_
4. Cari tempat fungsi dipakai _`Shift + F12`_
5. Bandigin sebelum commit _`git diff`_

### Extentions yang membantu

1. Cek Jumlah Line Code: _`VS Code Counter (Kentaro Ushiyama)`_
2. Cek Folder Tree: _`file-tree-generator (Shinotatwu-DS)`_
3. Copy file/folder ke Prompt: _`Files2Prompt (Thomas McKanna)`_
4. Share Workspace: _`Live Share (Microsoft)`_
5. Highlight Code: _`Text Marker (Ryuichi Inagaki)`_

### Pretier Rule:

1.  Install extention prettier VSCode.
2.  Install library di devDependencies
    - `npm install -D prettier`
    - `npm install -D @ianvs/prettier-plugin-sort-imports`
3.  Buat file `.prettierrc` di root.
4.  Isikan sebagai berikut:
    ```
    {
        "printWidth": 80,
        "tabWidth": 2,
        "useTabs": false,
        "semi": true,
        "singleQuote": true,
        "trailingComma": "es5",
        "bracketSpacing": true,
        "arrowParens": "always",
        "endOfLine": "lf",
        "plugins": ["@ianvs/prettier-plugin-sort-imports"],
        "importOrder": [
            "<BUILTIN_MODULES>",
            "<THIRD_PARTY_MODULES>",
            "^#shared/(.*)$",
            "^#modules/(.*)$",
            "^[./]"
        ]
    }
    ```
5. Aktifkan `Format on Save` di VS Code dengan membuat file `settings.json`:
    ```

    {
        "editor.defaultFormatter": "esbenp.prettier-vscode",
        "prettier.requireConfig": true,
        "editor.formatOnSave": true,
        "[javascript]": {
            "editor.defaultFormatter": "esbenp.prettier-vscode",
            "editor.tabSize": 2,
            "editor.insertSpaces": true
        },
        "[javascriptreact]": {
            "editor.defaultFormatter": "esbenp.prettier-vscode"
        },
        "[typescript]": {
            "editor.defaultFormatter": "esbenp.prettier-vscode"
        },
        "[typescriptreact]": {
            "editor.defaultFormatter": "esbenp.prettier-vscode"
        },
        "[json]": {
            "editor.defaultFormatter": "esbenp.prettier-vscode"
        },
        "files.exclude": {
            "**/node_modules": true
        },
        "search.exclude": {
            "**/node_modules": true
        },
        "tailwindCSS.validate": false,
    }

    ```

6. Gunanya: Auto formating supaya rapi

### Commit message (Conventional Commit)

`type(scope): description`

| Type       | Kegunaan                          | Contoh                                      |
| ---------- | --------------------------------- | ------------------------------------------- |
| `feat`     | Menambah fitur baru               | `feat(auth): add switch role`               |
| `fix`      | Memperbaiki bug                   | `fix(shipment): prevent duplicate tracking` |
| `refactor` | Refactor tanpa mengubah behavior  | `refactor(box): move query to repository`   |
| `chore`    | Maintenance / dependency / config | `chore: update dependencies`                |
| `docs`     | Perubahan dokumentasi             | `docs: add backend architecture guide`      |
| `style`    | Format code tanpa mengubah logic  | `style: format shipment module`             |
| `test`     | Menambah / memperbaiki test       | `test(auth): add login service test`        |

#### Aturan Commit

1. Gunakan huruf kecil pada `type` dan `scope`.
2. Description singkat dan jelas.
3. Tidak perlu titik di akhir commit.
4. Satu commit sebaiknya mewakili **satu perubahan logis**.
5. `scope` opsional jika perubahan bersifat global.

### Nama Branch

| Type         | Kegunaan                                                    | Contoh |
| ------------ | ----------------------------------------------------------- | ------ |
| `master`     | Branch utama pengembangan / integrasi code                  |
| `production` | Branch yang selalu digunakan untuk versi website production |
| `archive/`   | Menyimpan versi / implementasi lama sebelum ditinggalkan    |
| `bugfix/`    | Perbaikan bug / behavior yang salah / maintenance           |
| `exp/`       | Eksperimen / proof of concept yang belum pasti dipakai      |
| `feature/`   | Fitur / Flow / Concept baru                                 |
| `refactor/`  | Refactor code tanpa mengubah tujuan utama fitur             |
| `release/`   | Persiapan versi yang akan dirilis                           |

### Versi Aplikasi Naming

**_Tidak memakai Semantic Versioning_**

Format:

`v1.2026.08-FE2.BE1`

| Bagian    | Arti                                                                                     |
| --------- | ---------------------------------------------------------------------------------------- |
| `1`       | Major version aplikasi                                                                   |
| `2026.08` | Periode rilis / update / deploy                                                          |
| `FE2`     | Frontend yang di-deploy ke staging / production untuk ke-x kalinya pada periode tersebut |
| `BE1`     | Backend yang di-deploy ke staging / production untuk ke-x kalinya pada periode tersebut  |

### Aturan Penamaan Konvensi Kode (Architecture Pattern)

| Layer | Format / Pola Penamaan | Contoh Penamaan | Keterangan |
| :--- | :--- | :--- | :--- |
| **Controller** | `[action][Entity]Controller` | `getAllLocationsController`<br>`getLocationByIdController`<br>`createLocationController`<br>`updateLocationController`<br>`deleteLocationController` | Menangani *request/response* HTTP & validasi awal. |
| **Service** | `[action][Entity]Service` | `getAllLocationsService`<br>`getLocationByIdService`<br>`createLocationService`<br>`updateLocationService`<br>`deleteLocationService` | Menangani logika bisnis & *workflow* aplikasi. |
| **Repository** | `[action][WhereClause]` | `findAll`<br>`findById`<br>`create`<br>`update`<br>`destroy` | Akses langsung ke query database / ORM (Sequelize). |

---

### Pemetaan Aksi (Action Mapping)

| Operasi | Controller / Service Action | Repository Action | Standard Terms |
| :--- | :--- | :--- | :--- |
| **Read (Banyak Data)** | `get` | `find` / `findAll` | **Bukan** *fetch* / *read* |
| **Read (Satu Data)** | `get` | `find` / `findById` | **Bukan** *search* / *query* |
| **Create** | `create` | `create` | **Bukan** *add* / *insert* |
| **Update** | `update` | `update` | **Bukan** *modify* / *edit* |
| **Delete** | `delete` | `destroy` / `delete` | **Bukan** *remove* / *drop* |

Paramter di Service wajib Object, di Repository parameter biasa (object kalau memang banyak)
key json untuk req = snake_case

JSON request/response  -> snake_case
Database column        -> snake_case
Variable JS            -> camelCase
Cookie name            -> camelCase

Controller: destucture to camelCase dan repository destructure di snake_case