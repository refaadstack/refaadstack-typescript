import { CollectionEditor } from '@/components/admin/collection-editor';

export default function EditCollectionItemPage({ params }: { params: { id: string } }) {
  return <CollectionEditor id={params.id} />;
}