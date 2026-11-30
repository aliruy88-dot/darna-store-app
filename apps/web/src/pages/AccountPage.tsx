import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { FileText, MessageSquare, Package, Settings, UserRound } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Badge } from '@/components/ui';
import type { ProfilePayload } from '@/types';

export function AccountPage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState<ProfilePayload>({ name: '', phone: '', address: '', city: '' });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) setForm({ name: user.name || '', phone: user.phone || '', address: user.address || '', city: user.city || '' });
  }, [user]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      await updateUser(form);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حفظ البيانات');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;
  return (
    <div className="container-page py-12">
      <h1 className="font-display text-3xl font-bold">حسابي</h1>
      <div className="mt-8 grid gap-7 lg:grid-cols-[260px_1fr]">
        <aside className="card h-fit p-4">
          <div className="flex items-center gap-3 border-b border-sand-100 p-3"><span className="grid h-12 w-12 place-items-center rounded-full bg-clay-100 font-bold text-clay-700">{user.name[0]}</span><div><p className="font-bold">{user.name}</p><p className="text-xs text-stone-500" dir="ltr">{user.email}</p></div></div>
          <nav className="mt-3 grid gap-1">
            <Link to="/account" className="flex items-center gap-3 rounded-xl bg-clay-50 px-3 py-3 text-sm font-bold text-clay-700"><UserRound className="h-4 w-4" />البيانات الشخصية</Link>
            <Link to="/account/orders" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-stone-600 hover:bg-sand-50"><Package className="h-4 w-4" />طلباتي</Link>
            <Link to="/account/posts" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-stone-600 hover:bg-sand-50"><FileText className="h-4 w-4" />منتجاتي</Link>
            <Link to="/account/messages" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-stone-600 hover:bg-sand-50"><MessageSquare className="h-4 w-4" />الرسائل</Link>
            <span className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-stone-400"><Settings className="h-4 w-4" />الإعدادات</span>
          </nav>
        </aside>
        <section className="card p-6 md:p-8">
          <div className="flex items-center justify-between"><div><h2 className="font-display text-xl font-bold">البيانات الشخصية</h2><p className="mt-1 text-sm text-stone-500">حدّث معلومات التواصل والعنوان</p></div><Badge tone="clay">{user.role === 'ADMIN' ? 'مدير' : 'عميل'}</Badge></div>
          <form onSubmit={submit} className="mt-7 grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-bold">الاسم<input required className="field mt-2" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
            <label className="text-sm font-bold">البريد<input className="field mt-2" value={user.email} disabled dir="ltr" /></label>
            <label className="text-sm font-bold">رقم الجوال<input required className="field mt-2" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} dir="ltr" /></label>
            <label className="text-sm font-bold">المدينة<input required className="field mt-2" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} /></label>
            <label className="text-sm font-bold sm:col-span-2">العنوان<input required className="field mt-2" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} /></label>
            {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700 sm:col-span-2">{error}</p>}
            <div className="sm:col-span-2"><button disabled={saving} className="btn-primary">{saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}</button>{saved && <span className="ms-4 text-sm font-bold text-emerald-600">تم الحفظ بنجاح</span>}</div>
          </form>
        </section>
      </div>
    </div>
  );
}
