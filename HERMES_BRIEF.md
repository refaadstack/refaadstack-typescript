# RefaadStack Blog API — Agent Brief

## Auth

```
x-api-key: rs_blog_UZWhN_zlbD1UFBlpJAtEPG__
```
Rate limit: max 20 request/menit per IP. Kena 429 → tunggu 60 detik.

## Endpoints

| Method | URL | Keterangan |
|--------|-----|------------|
| `GET` | `https://www.refaadstack.com/api/blog` | Baca spec lengkap |
| `POST` | `https://www.refaadstack.com/api/blog` | Buat artikel baru |
| `PUT` | `https://www.refaadstack.com/api/blog` | Update artikel (pakai `slug`) |
| `DELETE` | `https://www.refaadstack.com/api/blog?slug=xxx` | Hapus artikel |

### Collection API

Item koleksi memakai API key yang sama dengan Blog API.

| Method | URL | Keterangan |
|--------|-----|------------|
| `GET` | `https://www.refaadstack.com/api/collection` | Baca spec lengkap |
| `POST` | `https://www.refaadstack.com/api/collection` | Tambah item koleksi |
| `PUT` | `https://www.refaadstack.com/api/collection` | Update item berdasarkan `id` |
| `DELETE` | `https://www.refaadstack.com/api/collection?id=xxx` | Hapus item berdasarkan `id` |

### Projects API

Studi kasus yang tampil di `https://www.refaadstack.com/projects`. Pakai API key yang sama.

| Method | URL | Keterangan |
|--------|-----|------------|
| `GET` | `https://www.refaadstack.com/api/projects` | Baca spec lengkap |
| `POST` | `https://www.refaadstack.com/api/projects` | Tambah project |
| `PUT` | `https://www.refaadstack.com/api/projects` | Update berdasarkan `id` (atau `slug`) |
| `DELETE` | `https://www.refaadstack.com/api/projects?id=xxx` | Hapus berdasarkan `id` (atau `?slug=xxx`) |

POST body minimal:

```json
{
  "title": "Aplikasi POS untuk Toko Retail",
  "category": "Web App",
  "summary": "Kasir digital dengan laporan stok real-time.",
  "description": "Deskripsi lengkap project.",
  "challenge": "Stok sering selisih.",
  "approach": "Bangun POS web dengan sinkronisasi stok.",
  "outcome": "Selisih stok turun 80%.",
  "services": ["Web App", "Dashboard"],
  "stack": ["Next.js", "Supabase"],
  "year": "2026",
  "image_url": "https://example.com/project.jpg",
  "featured": false,
  "is_active": true
}
```

`title` wajib. `slug` opsional (auto dari title). `image_url` opsional (default gambar sistem).

### Portfolio API

Portfolio yang tampil di `https://www.refaadstack.com/portfolio`. Pakai API key yang sama. Bedanya: portfolio memakai **array `images`** (gambar pertama jadi cover).

| Method | URL | Keterangan |
|--------|-----|------------|
| `GET` | `https://www.refaadstack.com/api/portfolio` | Baca spec lengkap |
| `POST` | `https://www.refaadstack.com/api/portfolio` | Tambah portfolio + gambar |
| `PUT` | `https://www.refaadstack.com/api/portfolio` | Update berdasarkan `id` (atau `slug`) |
| `DELETE` | `https://www.refaadstack.com/api/portfolio?id=xxx` | Hapus berdasarkan `id` (atau `?slug=xxx`) |

POST body minimal:

```json
{
  "title": "Website Company Profile UMKM",
  "category": "Website",
  "short_description": "Company profile modern dan cepat.",
  "full_description": "Deskripsi lengkap portfolio.",
  "problem": "Belum punya kehadiran online.",
  "solution": "Bangun website profil responsif.",
  "impact_result": "Lead masuk 3x lipat.",
  "tech_stack": ["Next.js", "Tailwind"],
  "featured": true,
  "images": ["https://example.com/cover.jpg", "https://example.com/detail.jpg"]
}
```

`title` wajib. `images` berisi URL `http/https` (opsional). **Saat PUT, mengirim `images` akan mengganti semua gambar lama.**

Update & delete bisa memakai `id` atau `slug` — di body JSON atau query string (`?id=` / `?slug=`). Kirim hanya field yang mau diubah. Untuk ganti slug, identifikasi pakai `id` lalu kirim `slug` baru.

### Upload gambar

Sebelum mengirim `image_url` (projects) atau `images` (portfolio), upload dulu file-nya:

```bash
curl -X POST https://www.refaadstack.com/api/upload \
  -H "x-api-key: <BLOG_API_KEY>" \
  -F "file=@screenshot.png" \
  -F "folder=projects/nama-project"
```

Response: `{ "success": true, "url": "https://..." }`. Batasan: hanya gambar, maks 5MB. Pakai `url` itu di field `image_url`/`images`.

Header:

```text
x-api-key: rs_blog_UZWhN_zlbD1UFBlpJAtEPG__
```

POST body minimal:

```json
{
  "title": "Judul item koleksi",
  "url": "https://example.com",
  "description": "Deskripsi singkat",
  "category": "tools",
  "image_url": "https://example.com/image.jpg",
  "is_active": true,
  "sort_order": 10
}
```

`title` dan `url` wajib. Kategori standar: `affiliate`, `youtube`, `social`, `tools`. Rate limit sama: maksimal 20 request/menit per IP.

## POST Body

```json
{
  "title": "Judul Artikel",
  "content": "<p>...</p>",
  "tags": ["SEO", "Jambi", "Website"],
  "category": "Web Development",
  "is_published": true,
  "featured": false
}
```

| Field | Wajib | Default | Tipe |
|-------|-------|---------|------|
| `title` | ✅ | — | string |
| `content` | ✅ | — | string (HTML) |
| `tags` | — | `[]` | string[] |
| `category` | — | `Article` | string |
| `excerpt` | — | auto | string |
| `slug` | — | auto title | string |
| `image_url` | — | `/og-image.png` | string |
| `author_name` | — | `RefaadStack` | string |
| `reading_time` | — | auto | string |
| `is_published` | — | `true` | boolean |
| `featured` | — | `false` | boolean |

## PUT Body

```json
{ "slug": "slug-artikel", "title": "Judul Baru", "tags": ["SEO"] }
```
Kirim hanya field yang mau diupdate. `content` diupdate → `excerpt` + `reading_time` dihitung ulang otomatis.

## Aturan Konten

1. Minimal 500 kata, content **wajib HTML**: `<p>`, `<h2>`, `<h3>`, `<ul>`, `<blockquote>`
2. Bahasa Indonesia informal — pakai "kamu", bukan "Anda"
3. Target keyword harus muncul di: **judul**, **H2 pertama**, **paragraf pembuka**
4. Internal link ke `https://www.refaadstack.com`, `/portfolio`, `/products`
5. Akhiri CTA: `<p>Tertarik? <a href="https://wa.me/6282374338273">Konsultasi gratis via WhatsApp</a>.</p>`
6. Tags: lowercase, 2–5 per artikel, relevan dengan isi

## Template Artikel

```html
<p>[Pembuka 2-3 kalimat, sebutkan target keyword]</p>

<h2>[Subtopik 1 — variasikan keyword]</h2>
<p>[2-3 paragraf]</p>

<h2>[Subtopik 2]</h2>
<p>[2-3 paragraf]</p>

<h2>Kenapa RefaadStack?</h2>
<p>RefaadStack adalah software house di Jambi yang membangun website dan aplikasi web untuk UMKM — dari desain, coding, sampai maintenance.</p>

<p>Tertarik? <a href="https://wa.me/6282374338273">Konsultasi via WhatsApp</a> — kami bantu kasih arahan yang tepat.</p>
```

## Konteks RefaadStack

- Software house berbasis **Jambi, Indonesia**
- Jam kerja: 09.00–17.00 WIB
- WA: 6282374338273 · Email: hello@refaadstack.com
- Sosmed: Instagram @refaadstack, LinkedIn Redho Fadillah Adha
- Layanan: pembuatan website, aplikasi web, POS, SaaS, dashboard, integrasi API
- Target: UMKM, startup, bisnis retail Jambi & Indonesia
- Konsultasi: gratis, kami bantu kasih arahan
- Website: https://www.refaadstack.com
