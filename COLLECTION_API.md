# RefaadStack Collection API

Endpoint untuk Hermes menambahkan dan mengelola item di halaman koleksi.

## Endpoint

```text
https://www.refaadstack.com/api/collection
```

## Authentication

Gunakan API key yang sama dengan Blog API:

```text
x-api-key: <BLOG_API_KEY>
```

## POST: Tambah item

```bash
curl -X POST https://www.refaadstack.com/api/collection \
  -H "x-api-key: <BLOG_API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "RefaadStack di YouTube",
    "description": "Video dan tutorial seputar website, aplikasi, dan teknologi.",
    "url": "https://www.youtube.com/@refaadstack",
    "category": "youtube",
    "image_url": "https://example.com/thumbnail.jpg",
    "is_active": true,
    "sort_order": 10
  }'
```

Wajib: `title`, `url` (URL harus `http://` atau `https://`).

Opsional: `description`, `category`, `image_url`, `is_active`, `sort_order`.

Kategori standar: `affiliate`, `youtube`, `social`, `tools`. Kategori custom juga diterima.

## GET: Baca spesifikasi

```bash
curl https://www.refaadstack.com/api/collection \
  -H "x-api-key: <BLOG_API_KEY>"
```

## PUT: Update item

Kirim `id` di body atau query string. Field lain bersifat parsial.

```bash
curl -X PUT https://www.refaadstack.com/api/collection \
  -H "x-api-key: <BLOG_API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "id": "uuid-item",
    "description": "Deskripsi terbaru",
    "is_active": false
  }'
```

## DELETE: Hapus item

```bash
curl -X DELETE "https://www.refaadstack.com/api/collection?id=uuid-item" \
  -H "x-api-key: <BLOG_API_KEY>"
```

## Response sukses POST

```json
{
  "success": true,
  "item": {
    "id": "uuid",
    "title": "RefaadStack di YouTube",
    "url": "https://www.youtube.com/@refaadstack",
    "category": "youtube",
    "is_active": true,
    "sort_order": 10,
    "created_at": "2026-09-16T00:00:00.000Z"
  }
}
```

Rate limit: maksimal 20 request per menit per IP.
