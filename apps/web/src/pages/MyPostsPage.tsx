import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { PenLine } from 'lucide-react';
import { postsApi } from '@/lib/api';
import { fallbackPosts } from '@/data/fallback';
import { ImageWithFallback } from '@/components/ImageWithFallback';
import { Badge, EmptyState, Loader } from '@/components/ui';
import { formatDate } from '@/lib/utils';

export function MyPostsPage() {
  const { data, isLoading } = useQuery({ queryKey: ['my-posts'], queryFn: async () => { try { const result = await postsApi.mine(); return result.length ? result : fallbackPosts; } catch { return fallbackPosts; } } });
  if (isLoading) return <Loader />;
  const status = { PENDING: { label: 'قيد المراجعة', tone: 'amber' as const }, APPROVED: { label: 'منشور', tone: 'green' as const }, REJECTED: { label: 'مرفوض', tone: 'red' as const } };
  return (
    <div className="container-page py-12">
      <div className="flex items-end justify-between gap-4"><div><h1 className="font-display text-3xl font-bold">منتجاتي</h1><p className="mt-2 text-stone-500">تابع حالة المنتجات التي أرسلتها للمراجعة.</p></div><Link to="/community/new" className="btn-primary"><PenLine className="h-4 w-4" />انشر منتجك</Link></div>
      <div className="mt-8 space-y-4">
        {data?.length ? data.map((post) => (
          <article key={post.id} className="card flex flex-col gap-5 p-4 sm:flex-row">
            <ImageWithFallback src={post.image} wrapperClassName="h-32 rounded-2xl sm:w-48" />
            <div className="flex flex-1 flex-col justify-between py-2"><div className="flex items-start justify-between gap-3"><div><h2 className="font-display text-lg font-bold">{post.title}</h2><p className="mt-2 line-clamp-2 text-sm text-stone-500">{post.content}</p></div><Badge tone={status[post.status].tone}>{status[post.status].label}</Badge></div><div className="mt-4 text-xs text-stone-400">{formatDate(post.createdAt)}{post.rejectionReason && <span className="ms-4 text-red-600">سبب الرفض: {post.rejectionReason}</span>}</div></div>
          </article>
        )) : <EmptyState title="لم تنشر منتجًا بعد" description="انشر أول منتج لإرساله إلى فريق المراجعة." action={<Link to="/community/new" className="btn-primary">انشر منتجك</Link>} />}
      </div>
    </div>
  );
}
