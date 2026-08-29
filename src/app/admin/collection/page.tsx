'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, CheckCircle, LinkSimple, Pencil, Plus, Trash, XCircle } from '@phosphor-icons/react';
import { AdminNotice } from '@/components/admin/admin-form';
import { AdminEmptyState, AdminLoading, AdminPageHeader, AdminPanel, AdminShell, AdminStatusPill } from '@/components/admin/admin-shell';
import { getDomain } from '@/components/public/collection-card';
import { Button } from '@/components/ui/button';
import { getAdminSession, type AdminUser } from '@/lib/auth';
import { COLLECTION_CATEGORIES } from '@/lib/constants';
import { deleteCollectionItem, getCollectionItems } from '@/lib/crud';

interface CollectionItem {
  id: string;
  title: string;
  description: string | null;
  url: string;
  category: string;
  image_url: string | null;
  is_active: boolean;
  sort_order: number;
}

const CATEGORY_LABELS = new Map<string, string>(
  COLLECTION_CATEGORIES.map((category) => [category.key, category.label])
);

function getCategoryLabel(category: string): string {
  const known = CATEGORY_LABELS.get(category);
  if (known) return known;
  if (!category) return 'Lainnya';
  return category.charAt(0).toUpperCase() + category.slice(1);
}

export default function CollectionListPage() {
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<CollectionItem[]>([]);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    async function boot() {
      try {
        const sessionUser = await getAdminSession();
        if (!sessionUser) {
          router.push('/admin/login');
          return;
        }

        const data = await getCollectionItems();
        if (!mounted) return;

        setUser(sessionUser);
        setItems((data || []) as CollectionItem[]);
      } catch (caught) {
        console.error('Collection load error:', caught);
        if (mounted) setError('Gagal memuat collection dari database. Pastikan schema terbaru sudah dipush ke Supabase.');
      } finally {
        if (mounted) setLoading(false);
      }
    }

    boot();

    return () => {
      mounted = false;
    };
  }, [router]);

  const refreshItems = async () => {
    const data = await getCollectionItems();
    setItems((data || []) as CollectionItem[]);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus item ini?')) return;

    setDeleting(id);
    setError('');
    try {
      await deleteCollectionItem(id);
      await refreshItems();
    } catch (caught) {
      console.error('Collection delete error:', caught);
      setError(caught instanceof Error ? caught.message : 'Gagal menghapus item.');
    } finally {
      setDeleting(null);
    }
  };

  if (loading) return <AdminLoading />;

  return (
    <AdminShell user={user}>
      <AdminPageHeader
        eyebrow="Collection"
        title="Link affiliate, profil, dan rekomendasi dalam satu page."
        description="Item collection tampil di halaman public /collection, diurutkan berdasarkan kategori lalu sort order."
        actions={
          <Button asChild className="rounded-full">
            <Link href="/admin/collection/new">
              <Plus className="mr-2 size-4" />
              Tambah item
            </Link>
          </Button>
        }
      />

      {error && <AdminNotice tone="error" className="mb-6">{error}</AdminNotice>}

      <AdminPanel
        title="Collection database"
        description={`${items.length} item tersimpan di Supabase.`}
      >
        {items.length === 0 ? (
          <AdminEmptyState label="Belum ada item. Tambahkan link affiliate atau profil pertama untuk mengisi halaman public." />
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <article
                key={item.id}
                className="grid gap-4 rounded-md border border-border bg-surface p-4 transition hover:border-primary/40 md:grid-cols-[1fr_auto]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-xl font-bold tracking-[-0.035em] text-foreground">
                      {item.title}
                    </h2>
                    <AdminStatusPill tone={item.is_active ? 'active' : 'muted'}>
                      {item.is_active ? 'aktif' : 'nonaktif'}
                    </AdminStatusPill>
                    {item.is_active ? (
                      <CheckCircle className="size-4 text-primary" />
                    ) : (
                      <XCircle className="size-4 text-muted-foreground" />
                    )}
                  </div>
                  <p className="mt-2 text-sm font-semibold text-primary">
                    {getCategoryLabel(item.category)} · #{item.sort_order}
                  </p>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-primary-strong"
                  >
                    <LinkSimple className="size-4" />
                    {getDomain(item.url)}
                    <ArrowUpRight className="size-4" />
                  </a>
                  {item.description && (
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="flex items-start gap-2 md:justify-end">
                  <Button asChild variant="outline" size="sm" className="rounded-full">
                    <Link href={`/admin/collection/${item.id}`}>
                      <Pencil className="mr-2 size-4" />
                      Edit
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    onClick={() => handleDelete(item.id)}
                    disabled={deleting === item.id}
                    aria-label={`Hapus ${item.title}`}
                  >
                    <Trash className="size-4" />
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </AdminPanel>
    </AdminShell>
  );
}