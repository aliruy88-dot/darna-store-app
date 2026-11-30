import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { ImageWithFallback } from './ImageWithFallback';
import { formatPrice } from '@/lib/api';
import { useCart } from '@/contexts/CartContext';
import type { Product } from '@/types';

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const category = typeof product.category === 'string' ? product.category : product.category?.name;
  return <article className="group overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-soft">
    <Link to={`/products/${product.slug || product.id}`} className="relative block aspect-[4/3] overflow-hidden">
      <ImageWithFallback src={product.image} wrapperClassName="h-full w-full" className="transition duration-500 group-hover:scale-105" alt={product.name} />
      {product.featured && <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-clay-700 shadow">مميّز</span>}
      <button aria-label="إضافة للمفضلة" onClick={(event) => event.preventDefault()} className="absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-stone-500 shadow transition hover:text-red-500"><Heart className="h-4 w-4" /></button>
    </Link>
    <div className="p-5">
      <div className="mb-2 flex items-center justify-between"><span className="text-xs font-bold text-clay-500">{category || 'منتجات دارنا'}</span><span className="flex items-center gap-1 text-xs text-stone-500"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{product.rating || 4.8}</span></div>
      <Link to={`/products/${product.slug || product.id}`}><h3 className="font-display text-lg font-bold leading-7 text-ink transition group-hover:text-clay-600">{product.name}</h3></Link>
      <p className="mt-2 line-clamp-2 min-h-12 text-sm leading-6 text-stone-500">{product.description}</p>
      <div className="mt-5 flex items-center justify-between gap-3"><div><strong className="font-display text-lg text-clay-700">{formatPrice(product.price)}</strong>{product.compareAtPrice && <del className="me-2 text-xs text-stone-400">{formatPrice(product.compareAtPrice)}</del>}</div><button onClick={() => addItem(product)} disabled={!product.stock} className="grid h-11 w-11 place-items-center rounded-2xl bg-clay-600 text-white transition hover:bg-clay-700 disabled:opacity-40" aria-label="أضف للسلة"><ShoppingBag className="h-5 w-5" /></button></div>
    </div>
  </article>;
}
