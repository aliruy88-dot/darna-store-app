# النشر على Vercel + Neon (بدون بطاقة)

Render يطلب بطاقة حتى للخطة المجانية. هذا المسار لا يطلبها.

## 1. قاعدة البيانات: Neon

1. افتح [neon.com](https://neon.com) وسجّل الدخول بحساب GitHub.
2. **New Project** → الاسم `darna` → المنطقة `AWS eu-central-1` (أقرب للسعودية).
3. من **Connect** انسخ رابط الاتصال. استخدم رابط **Pooled connection** لأنه مناسب للدوال.
4. أضف إلى نهاية الرابط: `?sslmode=require&pgbouncer=true&connection_limit=1` إن لم يكن موجودًا.

## 2. الموقع: Vercel

1. افتح [vercel.com/new/clone?repository-url=https://github.com/aliruy88-dot/darna-store-app](https://vercel.com/new/clone?repository-url=https://github.com/aliruy88-dot/darna-store-app)
2. سجّل الدخول بحساب GitHub نفسه.
3. أضف متغيرات البيئة:

```text
DATABASE_URL = رابط Neon المجمّع
JWT_SECRET   = سلسلة عشوائية 32 حرفًا على الأقل
RATE_LIMIT_MAX = 2000
```

4. اضغط **Deploy**. الإعدادات تُقرأ من `vercel.json`:

- البناء: `pnpm db:generate && pnpm build`
- الإخراج: `apps/web/dist`
- API: دالة واحدة في `api/[...path].ts`.

## 3. تهيئة البيانات (مرة واحدة)

من جهازك أو من أي طرفية:

```bash
export DATABASE_URL="رابط Neon المباشر (غير المجمّع)"
pnpm --filter @darna/api exec prisma db push
pnpm --filter @darna/api db:seed
```

رابط Neon المباشر هو نفسه بدون `-pooler` ومن دون `pgbouncer=true`.

## ملاحظات

- صور المنتجات تُدخل كروابط، فلا حاجة لتخزين ملفات.
- مسار رفع الصور `/api/uploads/images` غير مناسب لدوال Vercel لأنه يكتب على قرص مؤقت.
- Vercel Hobby مجاني بلا بطاقة، مع حد استخدام شهري.
- بدّل كلمات مرور الحسابات التجريبية قبل الاستخدام العام.
