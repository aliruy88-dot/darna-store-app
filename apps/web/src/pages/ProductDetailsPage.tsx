import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Check, Heart, MessageCircle, Minus, Plus, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { conversationsApi, productsApi, formatPrice } from '@/lib/api';
import { fallbackProducts } from '@/data/fallback';
import { ImageWithFallback } from '@/components/ImageWithFallback';
import { ProductCard } from '@/components/ProductCard';
import { Loader } from '@/components/ui';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import type { Product } from '@/types';

export function ProductDetailsPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState('');
  const { data: product, isLoading } = useQuery({ queryKey: ['product', id], queryFn: async () => { try { return await productsApi.get(id); } catch { return fallbackProducts.find((item) => item.id === id || item.slug === id) || fallbackProducts[0]; } } });
  const contactSeller = useMutation({
    mutationFn: async (item: Product) => {
      const conversations = await conversationsApi.list();
      const sellerId = item.sellerId || item.userId || (typeof item.seller === 'string' ? undefined : item.seller?.id);
      const existing = conversations.find((conversation) => conversation.productId === item.id && (!sellerId || conversation.sellerId === sellerId));
      if (existing) return existing;
      const sellerName = item.sellerName || item.artisan || (typeof item.seller === 'string' ? item.seller : item.seller?.name);
      return conversationsApi.create({ productId: item.id, sellerId, sellerName });
    },
    onSuccess: (conversation) => navigate(`/account/messages/${conversation.id}`),
  });

  if (isLoading || !product) return <Loader />;
  const images = product.images?.length ? product.images : [product.image || ''];
  const activeImage = selectedImage || images[0];
  const category = typeof product.category === 'string' ? product.category : product.category?.name;

  const handleContact = () => {
    if (!user) {
      navigate('/login', { state: { from: `/products/${product.slug || product.id}` } });
      return;
    }
    contactSeller.mutate(product);
  };

  return (
    <div className="container-page py-10">
      <Link to="/products" className="mb-7 inline-flex items-center gap-2 text-sm font-bold text-clay-700"><ArrowRight className="h-4 w-4" />العودة للمنتجات</Link>
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="overflow-hidden rounded-[2rem] bg-sand-100"><ImageWithFallback src={activeImage} wrapperClassName="aspect-square w-full" /></div>
          {images.length > 1 && <div className="mt-4 flex gap-3">{images.map((item) => <button key={item} onClick={() => setSelectedImage(item)} className={`h-20 w-20 overflow-hidden rounded-2xl border-2 ${activeImage === item ? 'border-clay-500' : 'border-transparent'}`}><ImageWithFallback src={item} wrapperClassName="h-full w-full" /></button>)}</div>}
        </div>
        <div className="py-2">
          <span className="text-sm font-bold text-clay-600">{category}</span>
          <h1 className="mt-3 font-display text-3xl font-bold leading-tight md:text-4xl">{product.name}</h1>
          <div className="mt-4 flex items-center gap-4 text-sm"><span className="text-amber-500">★ {product.rating || 4.8}</span><span className="text-stone-400">{product.reviewCount || 0} تقييمًا</span><span className="text-stone-400">صُنع بواسطة {product.artisan || 'بائع دارنا'}</span></div>
          <div className="mt-6 flex items-center gap-3"><strong className="font-display text-3xl text-clay-700">{formatPrice(product.price)}</strong>{product.compareAtPrice && <del className="text-stone-400">{formatPrice(product.compareAtPrice)}</del>}</div>
          <p className="mt-7 whitespace-pre-line text-base leading-8 text-stone-600">{product.description}</p>
          <div className="mt-7 flex items-center gap-4 rounded-2xl bg-sand-100 p-4"><div className="flex items-center rounded-xl border border-sand-200 bg-white"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-3"><Minus className="h-4 w-4" /></button><span className="w-10 text-center font-bold">{quantity}</span><button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="p-3"><Plus className="h-4 w-4" /></button></div><span className="text-sm text-stone-500">متوفر: {product.stock} قطعة</span></div>
          <div className="mt-4 grid grid-cols-2 gap-3"><button onClick={() => addItem(product, quantity)} disabled={!product.stock} className="btn-primary"><ShoppingBag className="h-5 w-5" />أضف إلى السلة</button><button className="btn-secondary"><Heart className="h-5 w-5" />أضف للمفضلة</button></div>
          <button onClick={handleContact} disabled={contactSeller.isPending} className="btn-secondary mt-3 w-full border-clay-300"><MessageCircle className="h-5 w-5" />{contactSeller.isPending ? 'جاري فتح المحادثة...' : 'تواصل مع البائع'}</button>
          {contactSeller.error && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{contactSeller.error.message}</p>}
          <div className="mt-8 grid gap-4 border-t border-sand-200 pt-6 text-sm"><p className="flex items-center gap-3"><Truck className="h-5 w-5 text-clay-600" />شحن خلال 2–4 أيام عمل</p><p className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-clay-600" />ضمان الجودة عند الاستلام</p><p className="flex items-center gap-3"><Check className="h-5 w-5 text-clay-600" />منتج محلي من بائع معتمد</p></div>
        </div>
      </div>
      <section className="mt-20 border-t border-sand-200 pt-14"><h2 className="font-display text-2xl font-bold">قد يعجبك أيضًا</h2><div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{fallbackProducts.filter((item) => item.id !== product.id).slice(0, 4).map((item) => <ProductCard key={item.id} product={item} />)}</div></section>
    </div>
  );
}
