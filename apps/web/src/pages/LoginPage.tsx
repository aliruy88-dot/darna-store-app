import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async (event: FormEvent) => { event.preventDefault(); setError(''); setLoading(true); try { await login(email, password); navigate((location.state as { from?: string })?.from || '/', { replace: true }); } catch (err) { setError(err instanceof Error ? err.message : 'تعذر تسجيل الدخول'); } finally { setLoading(false); } };
  return <div className="container-page grid min-h-[650px] place-items-center py-12"><div className="w-full max-w-md"><div className="text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-clay-600 font-display text-2xl font-bold text-white">د</span><h1 className="mt-5 font-display text-3xl font-bold">أهلًا بعودتك</h1><p className="mt-2 text-stone-500">ادخل إلى حسابك لمتابعة طلباتك ورسائلك.</p></div><form onSubmit={submit} className="card mt-8 space-y-5 p-7"><label className="block text-sm font-bold">البريد الإلكتروني<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field mt-2" dir="ltr" placeholder="name@example.com" /></label><label className="block text-sm font-bold">كلمة المرور<div className="relative mt-2"><input type={show ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} className="field pl-12" dir="ltr" /><button type="button" onClick={() => setShow(!show)} className="absolute left-3 top-3 text-stone-400">{show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button></div></label>{error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}<button disabled={loading} className="btn-primary w-full py-3">{loading ? 'جاري الدخول...' : <><LogIn className="h-5 w-5" />تسجيل الدخول</>}</button><p className="text-center text-sm text-stone-500">ليس لديك حساب؟ <Link to="/register" className="font-bold text-clay-700 hover:underline">أنشئ حسابًا</Link></p></form></div></div>;
}
