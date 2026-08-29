import type { Metadata } from 'next';
import { CollectionCard } from '@/components/public/collection-card';
import { CollectionHero } from '@/components/public/collection-hero';
import { Container } from '@/components/public/container';
import { PublicShell } from '@/components/public/public-shell';
import { COLLECTION_CATEGORIES } from '@/lib/constants';
import { getPublicCollectionItems } from '@/lib/public-data';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Koleksi Link, Tools & Rekomendasi',
  description:
    'Kurasi link affiliate, profil YouTube, social media, dan tools favorit RefaadStack — semua dalam satu halaman.',
  alternates: {
    canonical: '/collection',
  },
  openGraph: {
    title: 'Koleksi Link, Tools & Rekomendasi | RefaadStack',
    description:
      'Kumpulan link affiliate, profil YouTube, social media, dan tools yang kami rekomendasikan.',
    url: '/collection',
    siteName: 'RefaadStack',
    locale: 'id_ID',
    type: 'website',
  },
};

const CATEGORY_META = new Map<string, { label: string; description?: string }>(
  COLLECTION_CATEGORIES.map((category) => [category.key, category])
);

function getCategoryLabel(category: string): string {
  const meta = CATEGORY_META.get(category);
  if (meta) return meta.label;
  if (!category) return 'Lainnya';
  return category.charAt(0).toUpperCase() + category.slice(1);
}

function getCategoryDescription(category: string) {
  return CATEGORY_META.get(category)?.description;
}

export default async function CollectionPage() {
  const items = await getPublicCollectionItems();

  const presentCategories = Array.from(
    new Set(items.map((item) => item.category))
  );
  const orderedCategories = [
    ...COLLECTION_CATEGORIES.map((category) => category.key).filter((key) =>
      presentCategories.includes(key)
    ),
    ...presentCategories.filter(
      (key) => !COLLECTION_CATEGORIES.some((category) => category.key === key)
    ),
  ];

  const hasAffiliate = orderedCategories.includes('affiliate');

  return (
    <PublicShell>
      <CollectionHero
        label="Koleksi"
        title="Link, tools, dan rekomendasi yang kami pakai."
        description="Kurasi link affiliate, profil YouTube, social media, dan sumber daya lain dalam satu tempat."
      />

      {orderedCategories.length === 0 ? (
        <Container className="py-16 sm:py-24">
          <p className="text-sm text-muted-foreground">
            Koleksi sedang dipersiapkan — segera hadir.
          </p>
        </Container>
      ) : (
        <div>
          {orderedCategories.map((category) => {
            const groupItems = items.filter((item) => item.category === category);
            if (groupItems.length === 0) return null;

            return (
              <section
                key={category}
                className="border-b border-border last:border-b-0"
              >
                <Container className="py-16 sm:py-20">
                  <p className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-primary">
                    {getCategoryLabel(category)}
                  </p>
                  <div className="mt-6 grid gap-4 md:grid-cols-2">
                    {groupItems.map((item) => (
                      <CollectionCard
                        key={item.id}
                        title={item.title}
                        description={item.description}
                        url={item.url}
                        image={item.imageUrl}
                        categoryLabel={getCategoryLabel(item.category)}
                      />
                    ))}
                  </div>
                  {getCategoryDescription(category) ? (
                    <p className="mt-6 text-sm leading-6 text-muted-foreground">
                      {getCategoryDescription(category)}
                    </p>
                  ) : null}
                </Container>
              </section>
            );
          })}
        </div>
      )}

      {hasAffiliate ? (
        <Container className="py-10 sm:py-14">
          <p className="max-w-3xl text-xs leading-5 text-muted-foreground">
            Disclosure: sebagian link di halaman ini adalah link affiliate (atribusi).
            RefaadStack bisa menerima komisi saat kamu membeli lewat link tersebut,
            tanpa biaya tambahan untukmu. Ini membantu kami terus membuat konten gratis.
            Terima kasih sudah mendukung!
          </p>
        </Container>
      ) : null}
    </PublicShell>
  );
}