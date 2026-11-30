import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { productsApi } from '@/lib/api';
import { fallbackCategories, fallbackProducts } from '@/data/fallback';
import { ProductCard } from '@/components/ProductCard';
import { EmptyState, Loader } from '@/components/ui';

export function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') || '');
  const category = params.get('category') || '';
  const sort = params.get('sort') || 'newest';
  const { data, isLoading } = useQuery({ queryKey: ['products', params.toString()], queryFn: async () => { try { const result = await productsApi.list({ q: params.get('q') ?? undefined, category, sort, limit: 60 }); return result.length ? result : fallbackProducts.filter((item) => { const itemCategory = typeof item.category === 'string' ? item.category : item.category.slug; return !category || itemCategory === category; }); } catch { return fallbackProducts; } } });
  const categories = useMemo(() => fallbackCategories, []);
  const sorted = useMemo(() => [...(data || [])].sort((a, b) => sort === 'price-low' ? a.price - b.price : sort === 'price-high' ? b.price - a.price : sort === 'name' ? a.name.localeCompare(b.name, 'ar') : 0), [data, sort]);
  const update = (key: string, value: string) => { const next = new URLSearchParams(params); value ? next.set(key, value) : next.delete(key); setParams(next); };
  return <div className="container-page py-12"><div className="mb-10 max-w-2xl"><span className="text-sm font-bold text-clay-600">كتالوج دارنا</span><h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">منتجات مختارة لبيتك</h1><p className="mt-3 leading-7 text-stone-500">اكتشف مجموعة مختارة بعناية من المنتجات العربية المصنوعة يدويًا.</p></div><div className="mb-8 flex flex-col gap-3 rounded-3xl border border-sand-200 bg-white p-4 shadow-card md:flex-row"><div className="relative flex-1"><Search className="absolute right-4 top-3.5 h-5 w-5 text-stone-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') update('q', search); }} placeholder="ابحث عن منتج..." className="field pr-12" /></div><select value={category} onChange={(event) => update('category', event.target.value)} className="field md:w-52"><option value="">كل الفئات</option>{categories.map((item) => <option value={item.slug} key={item.slug}>{item.name}</option>)}</select><select value={sort} onChange={(event) => update('sort', event.target.value)} className="field md:w-48"><option value="newest">الأحدث</option><option value="price-low">السعر: الأقل</option><option value="price-high">السعر: الأعلى</option><option value="name">الاسم</option></select></div><div className="mb-6 flex items-center justify-between"><p className="text-sm text-stone-500"><strong className="text-ink">{sorted.length}</strong> منتج</p>{params.size > 0 && <button onClick={() => setParams({})} className="flex items-center gap-1 text-sm text-clay-600"><X className="h-4 w-4" />مسح الفلاتر</button>}</div>{isLoading ? <Loader /> : sorted.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{sorted.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <EmptyState title="لم نجد ما يطابق بحثك" description="جرّب كلمة أخرى أو أزل بعض خيارات التصفية." action={<button className="btn-secondary" onClick={() => setParams({})}><SlidersHorizontal className="h-4 w-4" />إظهار كل المنتجات</button>} />}</div>;
}
