import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { ordersApi, formatPrice } from '@/lib/api';
import { fallbackOrders } from '@/data/fallback';
import { Badge, EmptyState, Loader } from '@/components/ui';
import { ImageWithFallback } from '@/components/ImageWithFallback';
import { formatDate } from '@/lib/utils';

export function OrdersPage() {
  const { data, isLoading } = useQuery({ queryKey: ['my-orders'], queryFn: async () => { try { const result = await ordersApi.mine(); return result.length ? result : fallbackOrders; } catch { return fallbackOrders; } } });
  if (isLoading) return <Loader />;
  return <div className="container-page py-12"><h1 className="font-display text-3xl font-bold">طلباتي</h1><p className="mt-2 text-stone-500">تابع حالة طلباتك وخدماتها.</p><div className="mt-8 space-y-4">{data?.length ? data.map((order) => <OrderCard key={order.id} order={order} />) : <EmptyState title="لا توجد طلبات بعد" description="عند طلب أول قطعة ستظهر تفاصيله هنا." action={<Link to="/products" className="btn-primary">ابدأ التسوق</Link>} />}</div></div>;
}
function OrderCard({ order }: { order: import('@/types').Order }) {
  const tone = order.status === 'DELIVERED' ? 'green' : order.status === 'CANCELLED' ? 'red' : order.status === 'SHIPPED' ? 'clay' : 'amber';
  const labels = { PENDING: 'قيد المراجعة', CONFIRMED: 'تم التأكيد', SHIPPED: 'تم الشحن', DELIVERED: 'تم التوصيل', CANCELLED: 'ملغي' };
  return <article className="card overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-100 bg-sand-50/50 px-5 py-4"><div><p className="font-bold">طلب #{order.orderNumber || order.id.slice(-6)}</p><p className="mt-1 text-xs text-stone-500">{formatDate(order.createdAt)}</p></div><Badge tone={tone}>{labels[order.status]}</Badge></div><div className="p-5"><div className="space-y-3">{order.items.map((item) => <div key={item.id || item.productId} className="flex items-center gap-3"><ImageWithFallback src={item.image} wrapperClassName="h-14 w-14 rounded-xl" /><div className="flex-1"><p className="text-sm font-bold">{item.name}</p><p className="text-xs text-stone-500">الكمية: {item.quantity}</p></div><span className="text-sm font-bold">{formatPrice(item.price * item.quantity)}</span></div>)}</div><div className="mt-5 flex items-center justify-between border-t border-sand-100 pt-4"><span className="flex items-center gap-2 text-xs text-stone-500"><Package className="h-4 w-4" />توصيل إلى {order.shippingAddress || 'العنوان المحفوظ'}</span><strong className="text-clay-700">{formatPrice(order.total)}</strong></div></div></article>;
}
