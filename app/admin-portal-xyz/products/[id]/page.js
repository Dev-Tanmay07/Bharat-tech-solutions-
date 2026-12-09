import { notFound } from 'next/navigation';
import ProductForm from '@/components/ProductForm';
import { getProductById, isValidId } from '@/lib/products';

export const dynamic = 'force-dynamic';

export default async function EditProductPage({ params }) {
  const { id } = params;

  if (!isValidId(id)) {
    notFound();
  }

  const product = await getProductById(id);
  if (!product) {
    notFound();
  }

  return (
    <div className="container">
      <ProductForm initialProduct={product} />
    </div>
  );
}
