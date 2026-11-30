import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const categories = [
  {
    slug: 'electronics',
    nameAr: 'إلكترونيات',
    nameEn: 'Electronics',
    descriptionAr: 'أجهزة تقنية تجمع بين الأداء والتصميم.',
    descriptionEn: 'Tech products combining performance and design.',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800',
  },
  {
    slug: 'fashion',
    nameAr: 'أزياء',
    nameEn: 'Fashion',
    descriptionAr: 'قطع عصرية تناسب إطلالتك اليومية.',
    descriptionEn: 'Modern pieces for your everyday look.',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=800',
  },
  {
    slug: 'home',
    nameAr: 'المنزل',
    nameEn: 'Home',
    descriptionAr: 'لمسات عملية وجمالية لكل زاوية في منزلك.',
    descriptionEn: 'Practical and beautiful touches for every corner.',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800',
  },
  {
    slug: 'beauty',
    nameAr: 'الجمال والعناية',
    nameEn: 'Beauty & Care',
    descriptionAr: 'منتجات عناية مختارة بعناية.',
    descriptionEn: 'Carefully selected beauty and personal care products.',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800',
  },
  {
    slug: 'sports',
    nameAr: 'الرياضة',
    nameEn: 'Sports',
    descriptionAr: 'معدات تدعم نشاطك وحركتك.',
    descriptionEn: 'Equipment that supports your activity and movement.',
    image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800',
  },
];

const products = [
  {
    sku: 'DAR-EL-001',
    category: 'electronics',
    nameAr: 'سماعات لاسلكية برو',
    nameEn: 'Pro Wireless Headphones',
    descriptionAr: 'عزل ضوضاء نشط وصوت متوازن مع بطارية تدوم طوال اليوم.',
    descriptionEn: 'Active noise cancellation, balanced sound and all-day battery life.',
    price: 249.99,
    compareAtPrice: 299.99,
    stock: 25,
    isFeatured: true,
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900'],
  },
  {
    sku: 'DAR-EL-002',
    category: 'electronics',
    nameAr: 'ساعة ذكية اكس',
    nameEn: 'X Smart Watch',
    descriptionAr: 'متابعة النشاط والإشعارات مع شاشة AMOLED واضحة.',
    descriptionEn: 'Activity and notification tracking with a clear AMOLED display.',
    price: 179.5,
    compareAtPrice: null,
    stock: 18,
    isFeatured: true,
    images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900'],
  },
  {
    sku: 'DAR-FA-001',
    category: 'fashion',
    nameAr: 'حقيبة جلد يومية',
    nameEn: 'Everyday Leather Bag',
    descriptionAr: 'حقيبة عملية من مواد عالية الجودة مع جيبات منظمة.',
    descriptionEn: 'A practical premium-material bag with organized pockets.',
    price: 129,
    compareAtPrice: 159,
    stock: 32,
    isFeatured: false,
    images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900'],
  },
  {
    sku: 'DAR-FA-002',
    category: 'fashion',
    nameAr: 'جاكيت شتوي عصري',
    nameEn: 'Modern Winter Jacket',
    descriptionAr: 'دافئ وخفيف بتفاصيل عصرية يناسب الطقس المتقلب.',
    descriptionEn: 'Warm and lightweight with modern details for changing weather.',
    price: 299,
    compareAtPrice: null,
    stock: 14,
    isFeatured: true,
    images: ['https://images.unsplash.com/photo-1551028719-00167b16eac5?w=900'],
  },
  {
    sku: 'DAR-HO-001',
    category: 'home',
    nameAr: 'مصباح مكتبي دائري',
    nameEn: 'Round Desk Lamp',
    descriptionAr: 'إضاءة مريحة قابلة للتعديل بتصميم موفّر للمساحة.',
    descriptionEn: 'Comfortable adjustable lighting in a space-saving design.',
    price: 64.75,
    compareAtPrice: 79.9,
    stock: 40,
    isFeatured: false,
    images: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900'],
  },
  {
    sku: 'DAR-HO-002',
    category: 'home',
    nameAr: 'طقم أكواب سيراميك',
    nameEn: 'Ceramic Mug Set',
    descriptionAr: 'أربعة أكواب خزفية بلون محايد تناسب كل صباح.',
    descriptionEn: 'Four neutral-toned ceramic mugs for every morning.',
    price: 39.9,
    compareAtPrice: null,
    stock: 55,
    isFeatured: false,
    images: ['https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=900'],
  },
  {
    sku: 'DAR-BE-001',
    category: 'beauty',
    nameAr: 'مجموعة عناية يومية',
    nameEn: 'Daily Care Set',
    descriptionAr: 'مجموعة متكاملة للعناية بالبشرة والحفاظ على نضارتها.',
    descriptionEn: 'A complete skincare set designed to maintain a fresh complexion.',
    price: 119.99,
    compareAtPrice: 145,
    stock: 21,
    isFeatured: true,
    images: ['https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=900'],
  },
  {
    sku: 'DAR-SP-001',
    category: 'sports',
    nameAr: 'حقيبة تمرين مقاومة',
    nameEn: 'Resistance Training Bag',
    descriptionAr: 'حقيبة متينة مع مقابض تقاوم الاستخدام المكثف.',
    descriptionEn: 'A durable bag with handles built for intensive use.',
    price: 89,
    compareAtPrice: null,
    stock: 28,
    isFeatured: false,
    images: ['https://images.unsplash.com/photo-1599058917212-d750089bc07e?w=900'],
  },
];

async function main(): Promise<void> {
  const adminPassword = await bcrypt.hash('Admin123!', 12);
  const customerPassword = await bcrypt.hash('Customer123!', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {
      name: 'إدارة دارنا',
      passwordHash: adminPassword,
      role: 'ADMIN',
      isActive: true,
      isStoreSeller: true,
    },
    create: {
      name: 'إدارة دارنا',
      email: 'admin@example.com',
      passwordHash: adminPassword,
      role: 'ADMIN',
      isStoreSeller: true,
    },
  });

  await prisma.user.upsert({
    where: { email: 'customer@example.com' },
    update: { name: 'عميل تجريبي', passwordHash: customerPassword, role: 'CUSTOMER', isActive: true },
    create: {
      name: 'عميل تجريبي',
      email: 'customer@example.com',
      passwordHash: customerPassword,
      role: 'CUSTOMER',
    },
  });

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: category,
      create: category,
    });
  }

  for (const product of products) {
    const { category, ...data } = product;
    const categoryRecord = await prisma.category.findUniqueOrThrow({ where: { slug: category } });
    await prisma.product.upsert({
      where: { sku: data.sku },
      update: { ...data, categoryId: categoryRecord.id, sellerId: admin.id },
      create: { ...data, categoryId: categoryRecord.id, sellerId: admin.id },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
