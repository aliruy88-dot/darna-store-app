import { LoaderCircle, PackageOpen } from 'lucide-react';
import type { ReactNode } from 'react';

export function Loader({ label = 'جاري التحميل...' }: { label?: string }) {
  return <div className="flex min-h-40 items-center justify-center gap-3 text-clay-600"><LoaderCircle className="h-6 w-6 animate-spin" /><span>{label}</span></div>;
}
export function EmptyState({ title = 'لا توجد نتائج', description = 'جرّب تغيير خياراتك أو البحث بكلمة أخرى.', action }: { title?: string; description?: string; action?: ReactNode }) {
  return <div className="rounded-3xl border border-dashed border-sand-300 bg-white px-6 py-14 text-center shadow-sm"><div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-clay-50 text-clay-500"><PackageOpen className="h-8 w-8" /></div><h3 className="font-display text-xl font-bold text-ink">{title}</h3><p className="mx-auto mt-2 max-w-md text-sm text-stone-500">{description}</p>{action && <div className="mt-6">{action}</div>}</div>;
}
export function Badge({ children, tone = 'clay' }: { children: ReactNode; tone?: 'clay' | 'green' | 'red' | 'amber' | 'gray' }) {
  const tones = { clay: 'bg-clay-50 text-clay-700', green: 'bg-emerald-50 text-emerald-700', red: 'bg-red-50 text-red-700', amber: 'bg-amber-50 text-amber-700', gray: 'bg-stone-100 text-stone-600' };
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${tones[tone]}`}>{children}</span>;
}
export function SectionTitle({ eyebrow, title, description }: { eyebrow?: string; title: string; description?: string }) {
  return <div className="max-w-2xl"><span className="mb-2 inline-block text-sm font-bold tracking-wide text-clay-600">{eyebrow}</span><h2 className="font-display text-2xl font-bold text-ink md:text-3xl">{title}</h2>{description && <p className="mt-3 leading-7 text-stone-500">{description}</p>}</div>;
}
