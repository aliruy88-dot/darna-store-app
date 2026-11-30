import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, PenLine, Search, Users } from 'lucide-react';
import { postsApi } from '@/lib/api';
import { fallbackPosts } from '@/data/fallback';
import { ImageWithFallback } from '@/components/ImageWithFallback';
import { EmptyState, Loader } from '@/components/ui';
import { formatDate, initials } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

export function CommunityPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const { data, isLoading } = useQuery({ queryKey: ['posts'], queryFn: async () => { try { const result = await postsApi.list(); return result.length ? result : fallbackPosts.filter((post) => post.status === 'APPROVED'); } catch { return fallbackPosts.filter((post) => post.status === 'APPROVED'); } } });
  const posts = (data || []).filter((post) => post.status === 'APPROVED' && (!search || post.title.includes(search) || post.content.includes(search)));
  return <div>
    <section className="bg-clay-700 py-16 text-white">
      <div className="container-page text-center">
        <Users className="mx-auto h-9 w-9 text-sand-200" />
        <h1 className="mt-4 font-display text-4xl font-bold">منتجات دارنا</h1>
        <p className="mx-auto mt-4 max-w-2xl leading-8 text-clay-100">استعرض المنتجات التي نشرها البائعون، وتعرّف على الخيارات المتاحة في متجر دارنا.</p>
        <Link to={user ? '/community/new' : '/login'} className="btn mt-7 bg-white text-clay-700"><PenLine className="h-4 w-4" />انشر منتجك</Link>
      </div>
    </section>
    <div className="container-page py-12">
      <div className="relative mx-auto mb-9 max-w-xl"><Search className="absolute right-4 top-3.5 h-5 w-5 text-stone-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} className="field pr-12" placeholder="ابحث في المنتجات..." /></div>
      {isLoading ? <Loader /> : posts.length ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article key={post.id} className="card overflow-hidden">
              <ImageWithFallback src={post.image} wrapperClassName="aspect-[16/10] w-full" />
              <div className="p-6">
                <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-clay-100 text-xs font-bold text-clay-700">{initials(typeof post.author === 'string' ? post.author : post.author?.name || '')}</span><div><p className="text-sm font-bold">{post.authorName || (typeof post.author === 'string' ? post.author : post.author?.name)}</p><p className="text-xs text-stone-400">{formatDate(post.createdAt)}</p></div></div>
                <h2 className="mt-5 font-display text-xl font-bold leading-8">{post.title}</h2>
                <p className="mt-3 line-clamp-3 text-sm leading-7 text-stone-500">{post.content}</p>
                <div className="mt-5 flex items-center gap-5 border-t border-sand-100 pt-4 text-sm text-stone-500"><span className="flex items-center gap-1"><Heart className="h-4 w-4" />{post.likes}</span><span className="flex items-center gap-1"><MessageCircle className="h-4 w-4" />{post.commentsCount || 0}</span></div>
              </div>
            </article>
          ))}
        </div>
      ) : <EmptyState title="لا توجد منتجات منشورة" description="انشر منتجك ليظهر بين خيارات متجر دارنا." action={<Link to={user ? '/community/new' : '/login'} className="btn-primary"><PenLine className="h-4 w-4" />انشر منتجك</Link>} />}
    </div>
  </div>;
}
