import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3, FolderTree, Trash2 } from 'lucide-react';
import { categoriesApi } from '@/lib/api';
import { fallbackCategories } from '@/data/fallback';
import { ImageWithFallback } from '@/components/ImageWithFallback';
import { EmptyState } from '@/components/ui';

export function AdminCategories() {
  const client = useQueryClient();
  const [form, setForm] = useState({ name: '', description: '', image: '' });
  const [editing, setEditing] = useState<string | null>(null);
  const { data: categories = [] } = useQuery({ queryKey: ['admin-categories'], queryFn: async () => { try { const result = await categoriesApi.list(); return result.length ? result : fallbackCategories; } catch { return fallbackCategories; } } });
  const save = useMutation({ mutationFn: (body: unknown) => editing ? categoriesApi.update(editing, body) : categoriesApi.create(body), onSuccess: () => { setForm({ name: '', description: '', image: '' }); setEditing(null); client.invalidateQueries({ queryKey: ['admin-categories'] }); } });
  const remove = useMutation({ mutationFn: categoriesApi.remove, onSuccess: () => client.invalidateQueries({ queryKey: ['admin-categories'] }) });
  const submit = (event: FormEvent) => { event.preventDefault(); save.mutate(form); };
  return <div><h2 className="font-display text-2xl font-bold">إدارة الفئات</h2><p className="mt-1 text-sm text-stone-500">نظّم منتجاتك في فئات سهلة التصفح.</p><form onSubmit={submit} className="card mt-6 grid gap-4 p-5 md:grid-cols-4"><input required className="field" placeholder="اسم الفئة" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /><input className="field" placeholder="وصف مختصر" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /><input className="field" dir="ltr" placeholder="رابط صورة (اختياري)" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} /><button disabled={save.isPending} className="btn-primary">{editing ? 'تحديث' : 'إضافة'}</button></form><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{categories.map((category) => <article key={category.id} className="card overflow-hidden"><ImageWithFallback src={category.image} wrapperClassName="aspect-[2/1] w-full" /><div className="p-5"><div className="flex items-start justify-between"><div><h3 className="font-display text-lg font-bold">{category.name}</h3><p className="mt-1 text-xs text-stone-500">{category.productCount || 0} منتجات</p></div><FolderTree className="h-5 w-5 text-clay-500" /></div><p className="mt-3 line-clamp-2 min-h-10 text-sm text-stone-500">{category.description}</p><div className="mt-4 flex gap-2"><button className="btn-secondary flex-1 py-2" onClick={() => { setEditing(category.id); setForm({ name: category.name, description: category.description || '', image: category.image || '' }); }}><Edit3 className="h-4 w-4" />تعديل</button><button className="grid h-10 w-10 place-items-center rounded-xl text-red-500 hover:bg-red-50" onClick={() => { if (confirm('حذف الفئة؟')) remove.mutate(category.id); }}><Trash2 className="h-4 w-4" /></button></div></div></article>)}{!categories.length && <EmptyState title="لا توجد فئات" />}</div></div>;
}
