-- Seed Koleksi affiliate refaadstack — 8 link pilihan KAEL
-- Dibuat: 2026-09-10 | Status: DRAFT — JANGAN run INSERT sebelum approval KAEL.
-- Tabel: collection_items (title, description, url, category, image_url, is_active, sort_order)
-- Catatan kejujuran: Shopee anti-scrape sehingga nama produk pasti tidak diketahui.
-- Judul/deskripsi di bawah generik saja, tanpa klaim merek/tipe/spek/harga.
-- Cek halaman produk untuk detail sebelum kamu membeli.

INSERT INTO collection_items (title, description, url, category, image_url, is_active, sort_order) VALUES
('Mini PC Home Lab Pilihan', 'Komputer mini yang kami pilih untuk kebutuhan home lab dan server kecil di rumah kamu. Cek kecocokan kebutuhan kamu (info lengkap di halaman produk).', 'https://s.shopee.co.id/6q0axGccvn', 'affiliate', NULL, true, 10),
('Kabel LAN Pilihan', 'Kabel jaringan yang kami pilih untuk koneksi kabel yang lebih stabil ke router atau switch kamu (info lengkap di halaman produk).', 'https://s.shopee.co.id/9Khvvu1yrg', 'affiliate', NULL, true, 20),
('Webcam Pilihan', 'Kamera yang kami pilih untuk video call dan recording kebutuhan konten kamu (info lengkap di halaman produk).', 'https://s.shopee.co.id/2qUSC0iYYd', 'affiliate', NULL, true, 30),
('Mic Pilihan', 'Mikrofon yang kami pilih untuk rekam suara yang lebih jernih untuk konten kamu (info lengkap di halaman produk).', 'https://s.shopee.co.id/2LYBb8v0HA', 'affiliate', NULL, true, 40),
('Stand Mic Pilihan', 'Penopang mikrofon yang kami pilih agar posisi mic kamu stabil saat recording (info lengkap di halaman produk).', 'https://s.shopee.co.id/112o0i5WEC', 'affiliate', NULL, true, 50),
('Keyboard Pilihan', 'Keyboard yang kami pilih untuk mengetik harian dan kerja kamu (info lengkap di halaman produk).', 'https://s.shopee.co.id/8V8owZ8lHU', 'affiliate', NULL, true, 60),
('Mouse Wireless Pilihan', 'Mouse nirkabel yang kami pilih untuk kerja harian kamu tanpa kabel (info lengkap di halaman produk).', 'https://s.shopee.co.id/2VrbncYOb7', 'affiliate', NULL, true, 70),
('SSD Portable Pilihan', 'Penyimpanan eksternal yang kami pilih untuk backup dan pindah file kerja kamu (info lengkap di halaman produk).', 'https://s.shopee.co.id/40gPadfCCC', 'affiliate', NULL, true, 80);
