import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, Send } from 'lucide-react';
import { notificationsApi } from '@/lib/api';
import { fallbackNotifications } from '@/data/fallback';
import { Badge, EmptyState } from '@/components/ui';
import { formatDate } from '@/lib/utils';

export function AdminNotifications() {
  const client = useQueryClient();
  const [form, setForm] = useState({ title: '', message: '', type: 'INFO' });
  const { data: notifications = [] } = useQuery({ queryKey: ['admin-notifications'], queryFn: async () => { try { const result = await notificationsApi.list(); return result.length ? result : fallbackNotifications; } catch { return fallbackNotifications; } } });
  const send = useMutation({ mutationFn: notificationsApi.create, onSuccess: () => { setForm({ title: '', message: '', type: 'INFO' }); client.invalidateQueries({ queryKey: ['admin-notifications'] }); } });
  const mark = useMutation({ mutationFn: notificationsApi.markRead, onSuccess: () => client.invalidateQueries({ queryKey: ['admin-notifications'] }) });
  const submit = (event: FormEvent) => { event.preventDefault(); send.mutate(form); };
  return <div><h2 className="font-display text-2xl font-bold">الإشعارات</h2><p className="mt-1 text-sm text-stone-500">أرسل رسائل مهمة إلى العملاء.</p><form onSubmit={submit} className="card mt-6 space-y-4 p-5"><div className="grid gap-4 sm:grid-cols-[220px_1fr]"><label className="text-sm font-bold">العنوان<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="field mt-2" /></label><label className="text-sm font-bold">النوع<select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="field mt-2"><option value="INFO">معلومة</option><option value="SUCCESS">نجاح</option><option value="WARNING">تنبيه</option><option value="ORDER">طلب</option></select></label></div><label className="block text-sm font-bold">نص الإشعار<textarea required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="field-area mt-2" /></label><button disabled={send.isPending} className="btn-primary"><Send className="h-4 w-4" />إرسال الإشعار</button></form><div className="mt-7 space-y-3">{notifications.map((notification) => <article key={notification.id} className="card flex items-start gap-4 p-5"><span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${notification.read ? 'bg-stone-100 text-stone-500' : 'bg-clay-50 text-clay-600'}`}><Bell className="h-5 w-5" /></span><div className="flex-1"><div className="flex items-center gap-3"><h3 className="font-bold">{notification.title}</h3>{!notification.read && <Badge>جديد</Badge>}</div><p className="mt-2 text-sm text-stone-500">{notification.message}</p><p className="mt-2 text-xs text-stone-400">{formatDate(notification.createdAt)}</p></div><button onClick={() => mark.mutate(notification.id)} className="text-xs font-bold text-clay-600">تحديد كمقروء</button></article>)}{!notifications.length && <EmptyState title="لا توجد إشعارات" />}</div></div>;
}
