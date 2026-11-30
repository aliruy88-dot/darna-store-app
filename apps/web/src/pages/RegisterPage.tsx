import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async (event: FormEvent) => { event.preventDefault(); setError(''); setLoading(true); try { await register(form.name, form.email, form.password, form.phone); navigate('/'); } catch (err) { setError(err instanceof Error ? err.message : 'تعذر إنشاء الحساب'); } finally { setLoading(false); } };
  return <div className="container-page grid min-h-[720px] place-items-center py-12"><div className="w-full max-w-md"><div className="text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-clay-600 font-display text-2xl font-bold text-white">د</span><h1 className="mt-5 font-display text-3xl font-bold">انضم إلى دارنا</h1><p className="mt-2 text-stone-500">حسابك لطلب المنتجات وإدارة طلباتك.</p></div><form onSubmit={submit} className="card mt-8 space-y-4 p-7"><label className="block text-sm font-bold">الاسم الكامل<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field mt-2" /></label><label className="block text-sm font-bold">البريد الإلكتروني<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="field mt-2" dir="ltr" /></label><label className="block text-sm font-bold">رقم الجوال <span className="font-normal text-stone-400">(اختياري)</span><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="field mt-2" dir="ltr" /></label><label className="block text-sm font-bold">كلمة المرور<div className="relative mt-2"><input type={show ? 'text' : 'password'} required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="field pl-12" dir="ltr" /><button type="button" onClick={() => setShow(!show)} className="absolute left-3 top-3 text-stone-400">{show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button></div></label>{error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}<button disabled={loading} className="btn-primary w-full py-3">{loading ? 'جاري إنشاء الحساب...' : <><UserPlus className="h-5 w-5" />إنشاء الحساب</>}</button><p className="text-center text-sm text-stone-500">لديك حساب؟ <Link to="/login" className="font-bold text-clay-700 hover:underline">سجّل دخولك</Link></p></form></div></div>;
}
