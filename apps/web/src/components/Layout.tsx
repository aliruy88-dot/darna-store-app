import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Heart, Menu, MessageSquare, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { cn, initials } from '@/lib/utils';

const nav = [{ to: '/', label: 'الرئيسية' }, { to: '/products', label: 'المنتجات' }, { to: '/community', label: 'مجتمع دارنا' }];
export function Layout() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => { setOpen(false); setAccountOpen(false); }, [location.pathname]);
  const submit = (event: React.FormEvent) => { event.preventDefault(); if (query.trim()) navigate(`/products?q=${encodeURIComponent(query.trim())}`); setSearchOpen(false); };
  return <div className="min-h-screen bg-sand-50 text-ink">
    <header className="sticky top-0 z-40 border-b border-sand-200/80 bg-sand-50/95 backdrop-blur">
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-4 px-4 py-3 md:px-8">
        <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="القائمة">{open ? <X /> : <Menu />}</button>
        <Link to="/" className="flex shrink-0 items-center gap-2"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-clay-600 font-display text-xl font-bold text-white shadow-card">د</span><span className="font-display text-2xl font-bold text-clay-700">دارنا</span></Link>
        <nav className="mx-auto hidden items-center gap-8 lg:flex">{nav.map((item) => <NavLink key={item.to} to={item.to} className={({ isActive }) => cn('border-b-2 py-2 text-sm font-bold transition', isActive ? 'border-clay-500 text-clay-700' : 'border-transparent text-stone-600 hover:text-clay-600')}>{item.label}</NavLink>)}</nav>
        <div className="ms-auto flex items-center gap-1 md:gap-2">
          <button onClick={() => setSearchOpen(!searchOpen)} className="grid h-10 w-10 place-items-center rounded-full text-stone-600 hover:bg-sand-100" aria-label="بحث"><Search className="h-5 w-5" /></button>
          <Link to="/community" className="hidden h-10 w-10 place-items-center rounded-full text-stone-600 hover:bg-sand-100 sm:grid" aria-label="المفضلة"><Heart className="h-5 w-5" /></Link>
          <Link to="/cart" className="relative grid h-10 w-10 place-items-center rounded-full text-stone-600 hover:bg-sand-100" aria-label="السلة"><ShoppingBag className="h-5 w-5" />{count > 0 && <span className="absolute -top-1 -left-1 grid h-5 min-w-5 place-items-center rounded-full bg-clay-600 px-1 text-[10px] font-bold text-white">{count}</span>}</Link>
          {user ? <div className="relative"><button onClick={() => setAccountOpen(!accountOpen)} className="flex items-center gap-2 rounded-full bg-sand-100 p-1 pe-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-clay-100 text-xs font-bold text-clay-700">{initials(user.name)}</span><ChevronDown className="h-3.5 w-3.5" /></button>{accountOpen && <div className="absolute left-0 top-12 w-56 rounded-2xl border border-sand-200 bg-white p-2 text-sm shadow-soft"><div className="border-b border-sand-100 px-3 py-2 font-bold">{user.name}</div><Link className="block rounded-xl px-3 py-2.5 hover:bg-sand-50" to="/account">حسابي</Link><Link className="block rounded-xl px-3 py-2.5 hover:bg-sand-50" to="/account/orders">طلباتي</Link><Link className="block rounded-xl px-3 py-2.5 hover:bg-sand-50" to="/account/posts">منتجاتي</Link><Link className="flex items-center gap-2 rounded-xl px-3 py-2.5 hover:bg-sand-50" to="/account/messages"><MessageSquare className="h-4 w-4" />الرسائل</Link>{user.role === 'ADMIN' && <Link className="block rounded-xl px-3 py-2.5 hover:bg-sand-50" to="/admin">لوحة الإدارة</Link>}<button className="w-full rounded-xl px-3 py-2.5 text-right text-red-600 hover:bg-red-50" onClick={() => { logout(); navigate('/'); }}>تسجيل الخروج</button></div>}</div> : <Link to="/login" className="hidden items-center gap-2 rounded-full border border-clay-200 px-4 py-2 text-sm font-bold text-clay-700 hover:bg-clay-50 md:flex"><UserRound className="h-4 w-4" />دخول</Link>}
        </div>
      </div>
      {searchOpen && <form onSubmit={submit} className="mx-auto max-w-3xl px-4 pb-4 md:px-8"><div className="flex items-center rounded-2xl border border-sand-200 bg-white px-4 shadow-sm"><Search className="h-5 w-5 text-stone-400" /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث عن منتج أو حرفي..." className="h-12 flex-1 bg-transparent px-3 outline-none" /><button className="text-sm font-bold text-clay-700">بحث</button></div></form>}
      {open && <div className="border-t border-sand-200 bg-white p-4 lg:hidden"><nav className="grid gap-1">{nav.map((item) => <NavLink key={item.to} to={item.to} className={({ isActive }) => cn('rounded-xl px-4 py-3 font-bold', isActive ? 'bg-clay-50 text-clay-700' : 'text-stone-600')}>{item.label}</NavLink>)}{!user && <Link to="/login" className="rounded-xl px-4 py-3 font-bold text-clay-700">تسجيل الدخول</Link>}</nav></div>}
    </header>
    <main><Outlet /></main>
    <footer className="mt-20 bg-clay-700 text-clay-50"><div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-3 md:px-8"><div><div className="font-display text-2xl font-bold">دارنا</div><p className="mt-3 max-w-sm text-sm leading-7 text-clay-100/80">متجر إلكتروني لمنتجات البيت، نختارها بعناية ونعرضها بوضوح.</p></div><div><h3 className="font-bold">روابط</h3><div className="mt-4 grid gap-2 text-sm text-clay-100/80"><Link to="/products">كل المنتجات</Link><Link to="/community">مجتمع دارنا</Link><Link to="/cart">سلة المشتريات</Link></div></div><div><h3 className="font-bold">تواصل معنا</h3><p className="mt-4 text-sm leading-7 text-clay-100/80">hello@darna.store<br />الرياض، المملكة العربية السعودية</p></div></div><div className="border-t border-white/10 py-5 text-center text-xs text-clay-100/60">© 2026 دارنا. جميع الحقوق محفوظة.</div></footer>
  </div>;
}
