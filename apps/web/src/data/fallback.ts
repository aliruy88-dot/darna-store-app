import type { Category, Notification, Order, Post, Product } from '@/types';

const images = {
  pottery: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85',
  textile: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=900&q=85',
  coffee: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=85',
  incense: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=85',
  lamp: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=85',
  rug: 'https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=900&q=85'
};

export const fallbackCategories: Category[] = [
  { id: 'c1', name: 'منتجات يدوية', slug: 'handmade', image: images.pottery, productCount: 12 },
  { id: 'c2', name: 'أقمشة ومفروشات', slug: 'textiles', image: images.textile, productCount: 9 },
  { id: 'c3', name: 'قهوة', slug: 'coffee', image: images.coffee, productCount: 8 },
  { id: 'c4', name: 'عطور وبخور', slug: 'incense', image: images.incense, productCount: 6 }
];

export const fallbackProducts: Product[] = [
  { id: 'p1', name: 'مزهرية فخار دارية', slug: 'dariya-pottery-vase', description: 'قطعة فخار مصنوعة يدويًا بنقوش مستوحاة من العمارة العربية، مناسبة للزينة أو الاستخدام اليومي.', price: 185, compareAtPrice: 220, image: images.pottery, images: [images.pottery, images.lamp], category: fallbackCategories[0], stock: 7, featured: true, rating: 4.9, reviewCount: 24, artisan: 'ورشة الرمل' },
  { id: 'p2', name: 'مفرش مطرز يدويًا', slug: 'embroidered-rug', description: 'مفرش قطني بتطريز ملون وتشطيب متين، يناسب غرفة المعيشة أو غرفة الضيافة.', price: 320, image: images.rug, category: fallbackCategories[1], stock: 4, featured: true, rating: 4.8, reviewCount: 12, artisan: 'سارة' },
  { id: 'p3', name: 'بن عربي محمّص', slug: 'arabic-coffee', description: 'بن عربي محمّص على الطريقة التقليدية، عبوة 250 جرامًا برائحة واضحة ومذاق متوازن.', price: 65, image: images.coffee, category: fallbackCategories[2], stock: 20, rating: 4.7, reviewCount: 36, artisan: 'محمصة نجد' },
  { id: 'p4', name: 'مبخرة نحاسية', slug: 'copper-incense-burner', description: 'مبخرة نحاسية بنقوش هادئة، مناسبة لطاولة الضيافة أو ركن الهدوء.', price: 145, image: images.incense, category: fallbackCategories[3], stock: 9, rating: 4.9, reviewCount: 19, artisan: 'دلال للحرف' },
  { id: 'p5', name: 'مصباح جبال', slug: 'mountain-lamp', description: 'مصباح من خشب الزيتون بخطوط بسيطة وإضاءة دافئة.', price: 210, image: images.lamp, category: fallbackCategories[0], stock: 5, featured: true, rating: 4.6, reviewCount: 8, artisan: 'أولاد الجبل' },
  { id: 'p6', name: 'حقيبة قمح طبيعية', slug: 'wheat-bag', description: 'حقيبة منسوجة بحجم مناسب للخبز أو الاستخدام اليومي، متينة وسهلة التنظيف.', price: 78, image: images.textile, category: fallbackCategories[1], stock: 14, rating: 4.8, reviewCount: 21, artisan: 'أم حمد' }
];

export const fallbackPosts: Post[] = [
  { id: 'post1', title: 'مزهرية فخار بخطوط هادئة', content: 'مزهرية فخار مصنوعة يدويًا بنقوش بسيطة، مناسبة للزينة أو للاستخدام اليومي.', image: images.pottery, author: 'ورشة الرمل', authorName: 'ورشة الرمل', status: 'APPROVED', likes: 48, commentsCount: 6, createdAt: '2026-11-22T10:00:00Z', tags: ['منتجات يدوية', 'فخار'] },
  { id: 'post2', title: 'مفرش قطني مطرز', content: 'مفرش قطني بتطريز ملون وتشطيب متين، متوفر بمقاسات مناسبة لغرفة المعيشة.', image: images.textile, author: 'سارة', authorName: 'سارة', status: 'APPROVED', likes: 31, createdAt: '2026-11-25T09:00:00Z', tags: ['مفروشات'] },
  { id: 'post3', title: 'منتج جديد بانتظار المراجعة', content: 'تم إرسال هذا المنتج إلى فريق دارنا للمراجعة قبل نشره.', image: images.incense, author: 'ضيف', authorName: 'ضيف', status: 'PENDING', likes: 0, createdAt: '2026-11-29T12:00:00Z' }
];

export const fallbackOrders: Order[] = [
  { id: 'o1', orderNumber: 'DN-1042', items: [{ id: 'i1', productId: 'p1', name: 'مزهرية فخار دارية', price: 185, quantity: 1, image: images.pottery }], total: 217, status: 'SHIPPED', paymentStatus: 'PAID', shippingAddress: 'الرياض، حي الياسمين', phone: '0500000000', createdAt: '2026-11-26T11:30:00Z' },
  { id: 'o2', orderNumber: 'DN-1018', items: [{ id: 'i2', productId: 'p3', name: 'بن عربي محمّص', price: 65, quantity: 2, image: images.coffee }], total: 130, status: 'DELIVERED', paymentStatus: 'PAID', shippingAddress: 'جدة', phone: '0500000000', createdAt: '2026-11-08T08:00:00Z' }
];

export const fallbackNotifications: Notification[] = [
  { id: 'n1', title: 'طلبك في الطريق', message: 'طلبك DN-1042 في مرحلة التوصيل، ويتوقع وصوله خلال يومين.', type: 'ORDER', read: false, createdAt: '2026-11-28T10:00:00Z', link: '/account/orders' },
  { id: 'n2', title: 'مرحبًا بك في دارنا', message: 'يمكنك الآن تصفح المنتجات ومتابعة طلباتك من حسابك.', type: 'INFO', read: false, createdAt: '2026-11-20T10:00:00Z', link: '/account' }
];
