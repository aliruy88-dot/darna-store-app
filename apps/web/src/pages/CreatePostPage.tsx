import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ImagePlus, Send } from 'lucide-react';
import { postsApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

export function CreatePostPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', content: '', image: '', tags: '' });
  const mutation = useMutation({ mutationFn: postsApi.create, onSuccess: () => navigate('/account/posts') });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    mutation.mutate({ title: form.title, content: form.content, image: form.image || undefined, tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean), authorId: user?.id });
  };
  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-3xl">
        <span className="text-sm font-bold text-clay-600">متجر دارنا</span>
        <h1 className="mt-2 font-display text-3xl font-bold">نشر منتج</h1>
        <p className="mt-2 text-stone-500">قدّم منتجك للمراجعة قبل نشره في متجر دارنا.</p>
        <form onSubmit={submit} className="card mt-8 space-y-5 p-6 md:p-8">
          <label className="block text-sm font-bold">اسم المنتج<input required maxLength={120} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="field mt-2" placeholder="اسم المنتج" /></label>
          <label className="block text-sm font-bold">وصف المنتج<textarea required minLength={20} value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} className="field-area mt-2 min-h-48" placeholder="أدخل وصف المنتج" /></label>
          <label className="block text-sm font-bold">رابط الصورة <span className="font-normal text-stone-400">(اختياري)</span><div className="relative mt-2"><ImagePlus className="absolute right-4 top-3.5 h-5 w-5 text-stone-400" /><input value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} className="field pr-12" dir="ltr" placeholder="https://..." /></div></label>
          <label className="block text-sm font-bold">التصنيفات <span className="font-normal text-stone-400">(افصلها بفاصلة)</span><input value={form.tags} onChange={(event) => setForm({ ...form, tags: event.target.value })} className="field mt-2" placeholder="فخار، حرف، قهوة" /></label>
          {mutation.error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{mutation.error.message}</p>}
          <div className="flex justify-end"><button disabled={mutation.isPending} className="btn-primary"><Send className="h-4 w-4" />{mutation.isPending ? 'جاري الإرسال...' : 'إرسال للمراجعة'}</button></div>
        </form>
      </div>
    </div>
  );
}
