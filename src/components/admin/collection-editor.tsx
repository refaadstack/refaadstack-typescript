'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Link2 } from 'lucide-react';
import { AdminField, AdminFormActions, AdminNotice, AdminToggleRow } from '@/components/admin/admin-form';
import { AdminLoading, AdminPageHeader, AdminPanel, AdminShell } from '@/components/admin/admin-shell';
import { CollectionCard } from '@/components/public/collection-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { getAdminSession, type AdminUser } from '@/lib/auth';
import { COLLECTION_CATEGORIES } from '@/lib/constants';
import {
  createCollectionItem,
  getCollectionItemById,
  type CollectionItemInput,
  updateCollectionItem,
} from '@/lib/crud';
import { getErrorMessage } from '@/lib/error-utils';
import { cn } from '@/lib/utils';

interface CollectionItemRecord {
  id: string;
  title: string;
  description: string | null;
  url: string;
  category: string;
  image_url: string | null;
  is_active: boolean;
  sort_order: number;
}

interface CollectionEditorProps {
  id?: string;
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

export function CollectionEditor({ id }: CollectionEditorProps) {
  const router = useRouter();
  const isEditing = Boolean(id);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    url: '',
    description: '',
    category: 'recommendation',
    image_url: '',
    sort_order: '0',
    is_active: true,
  });

  useEffect(() => {
    let mounted = true;

    async function boot() {
      try {
        const sessionUser = await getAdminSession();
        if (!sessionUser) {
          router.push('/admin/login');
          return;
        }

        if (id) {
          const data = (await getCollectionItemById(id)) as CollectionItemRecord;
          if (!mounted) return;

          setFormData({
            title: data.title || '',
            url: data.url || '',
            description: data.description || '',
            category: data.category || 'recommendation',
            image_url: data.image_url || '',
            sort_order: String(data.sort_order ?? 0),
            is_active: data.is_active,
          });
        }

        if (mounted) setUser(sessionUser);
      } catch (caught) {
        console.error('Collection editor load error:', caught);
        if (mounted) setError(isEditing ? 'Item tidak ditemukan.' : 'Gagal membuka form collection.');
      } finally {
        if (mounted) setLoading(false);
      }
    }

    boot();

    return () => {
      mounted = false;
    };
  }, [id, isEditing, router]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (event.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSaving(true);

    try {
      if (!formData.title.trim()) throw new Error('Judul wajib diisi.');
      if (!formData.url.trim()) throw new Error('URL wajib diisi.');

      const input: CollectionItemInput = {
        title: formData.title.trim(),
        url: formData.url.trim(),
        description: formData.description.trim() || null,
        category: formData.category.trim() || 'recommendation',
        image_url: formData.image_url.trim() || null,
        sort_order: Number(formData.sort_order) || 0,
        is_active: formData.is_active,
      };

      if (id) {
        await updateCollectionItem(id, input);
      } else {
        await createCollectionItem(input);
      }

      router.push('/admin/collection');
      router.refresh();
    } catch (caught) {
      console.error('Collection save error:', caught);
      setError(getErrorMessage(caught, 'Gagal menyimpan item.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <AdminLoading />;

  return (
    <AdminShell user={user}>
      <AdminPageHeader
        eyebrow="Collection editor"
        title={isEditing ? 'Edit item collection.' : 'Tambah item collection baru.'}
        description="Item ini tampil di halaman public /collection: link affiliate, profil YouTube, social media, atau tools."
        actions={
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/admin/collection">
              <ArrowLeft className="mr-2 size-4" />
              Kembali
            </Link>
          </Button>
        }
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <AdminPanel
            title="Basic information"
            description="Judul, URL tujuan, dan kategori item."
          >
            <div className="space-y-5">
              <AdminField label="Title" htmlFor="title">
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="YouTube — RefaadStack"
                  required
                  className="mt-2 rounded-2xl bg-surface"
                />
              </AdminField>

              <AdminField
                label="URL"
                htmlFor="url"
                hint="Link affiliate, profil, atau halaman tujuan. Dibuka di tab baru."
              >
                <div className="mt-2 flex items-center gap-2">
                  <Link2 className="size-4 shrink-0 text-muted-foreground" />
                  <Input
                    id="url"
                    name="url"
                    type="url"
                    value={formData.url}
                    onChange={handleChange}
                    placeholder="https://..."
                    required
                    className="rounded-2xl bg-surface"
                  />
                </div>
              </AdminField>

              <AdminField label="Category" htmlFor="category">
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className={cn(
                    'mt-2 w-full rounded-2xl border border-input bg-surface px-4 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                  )}
                >
                  {COLLECTION_CATEGORIES.map((category) => (
                    <option key={category.key} value={category.key}>
                      {category.label}
                    </option>
                  ))}
                  <option value="">Lainnya</option>
                </select>
              </AdminField>

              <AdminField
                label="Sort order"
                htmlFor="sort_order"
                hint="Angka kecil tampil lebih dulu di dalam kategori."
              >
                <Input
                  id="sort_order"
                  name="sort_order"
                  type="number"
                  value={formData.sort_order}
                  onChange={handleChange}
                  placeholder="0"
                  className="mt-2 rounded-2xl bg-surface"
                />
              </AdminField>

              <AdminToggleRow
                name="is_active"
                checked={formData.is_active}
                onChange={handleChange}
                title="Active item"
                description="Item aktif tampil di halaman public /collection."
              />
            </div>
          </AdminPanel>

          <div className="space-y-6">
            <AdminPanel
              title="Description"
              description="Copy singkat yang menjelaskan kenapa link ini direkomendasikan."
            >
              <AdminField label="Description" htmlFor="description">
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Satu-dua kalimat tentang link ini."
                  className="mt-2 rounded-2xl bg-surface"
                  rows={6}
                />
              </AdminField>
            </AdminPanel>

            <AdminPanel
              title="Thumbnail image"
              description="Opsional. Pakai URL gambar langsung (misal thumbnail YouTube atau banner affiliate). Kosongkan untuk memakai inisial judul."
            >
              <AdminField label="Image URL" htmlFor="image_url">
                <Input
                  id="image_url"
                  name="image_url"
                  value={formData.image_url}
                  onChange={handleChange}
                  placeholder="https://.../gambar.jpg"
                  className="mt-2 rounded-2xl bg-surface"
                />
              </AdminField>
            </AdminPanel>
          </div>
        </div>

        <AdminPanel
          title="Live preview"
          description="Perkiraan tampilan kartu di halaman /collection."
        >
          {formData.url.trim() ? (
            <div className="max-w-md">
              <CollectionCard
                title={formData.title.trim() || 'Judul item'}
                description={formData.description.trim()}
                url={formData.url.trim()}
                image={formData.image_url.trim() || null}
                categoryLabel={getCategoryLabel(formData.category)}
              />
            </div>
          ) : (
            <div className="rounded-md border border-dashed border-border bg-surface p-8 text-center text-sm text-muted-foreground">
              Isi judul dan URL untuk melihat preview kartu.
            </div>
          )}
        </AdminPanel>

        {error && <AdminNotice tone="error">{error}</AdminNotice>}

        <AdminFormActions
          saving={saving}
          submitLabel={isEditing ? 'Update item' : 'Create item'}
          savingLabel={isEditing ? 'Updating...' : 'Creating...'}
          cancelHref="/admin/collection"
        />
      </form>
    </AdminShell>
  );
}