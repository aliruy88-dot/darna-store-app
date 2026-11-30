import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export function NotFoundPage() { return <div className="container-page grid min-h-[65vh] place-items-center py-20 text-center"><div><p className="font-display text-8xl font-bold text-clay-200">404</p><h1 className="mt-4 font-display text-3xl font-bold">يبدو أن الصفحة تاهت</h1><p className="mt-3 text-stone-500">دعنا نعيدك إلى بيت دارنا.</p><Link to="/" className="btn-primary mt-7"><Home className="h-4 w-4" />العودة للرئيسية</Link></div></div>; }
