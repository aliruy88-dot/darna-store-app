# دارنا — متجر إلكتروني عربي

متجر إلكتروني متكامل لبيع أغراض البيت والمنتجات متنوعة، بواجهة عربية RTL ودعم الإنجليزية، وخلفية Express/Prisma مع PostgreSQL.

## المزايا

- واجهة متجاوبة مبنية على React وTypeScript وTailwind CSS.
- كتالوج منتجات مع بحث، تصنيف، فلترة بالسعر، وترتيب.
- صفحات المنتج، سلة محفوظة محليًا، ودفع عند الاستلام أو دفع إلكتروني تجريبي.
- تسجيل حساب ودخول بـ JWT، وصفحة طلبات العميل.
- صفحة «انشر منتجك» بصياغة رسمية، مع مراجعة إدارية قبل النشر.
- حد أقصى لعدد المنشورات اليومية لكل مستخدم.
- ملف شخصي لكل زبون يحفظ الاسم والجوال والمدينة والعنوان.
- مراسلة مباشرة بين المشتري والبائع من صفحة المنتج أو الحساب.
- لوحة إدارة للمنتجات والأقسام والطلبات والمنشورات والإشعارات والإحصائيات.
- رفع صور آمن مع التحقق من النوع والحجم، وتنظيف المدخلات من XSS.
- بيانات تجريبية عربية/إنجليزية وحسابات جاهزة.

## البنية

```text
darna-store/
├── apps/
│   ├── api/                 # Express + Prisma + PostgreSQL
│   │   ├── prisma/          # المخطط والبيانات التجريبية
│   │   ├── public/uploads/  # الصور المرفوعة
│   │   └── src/
│   └── web/                 # React + Vite + Tailwind
├── docker-compose.yml       # PostgreSQL محلي
├── .env.example
└── package.json
```

## المتطلبات

- Node.js 20 أو أحدث.
- pnpm 10 (يمكن تفعيله عبر `corepack enable`).
- PostgreSQL 16، أو Docker مع Compose.
- Bash أو-compatible shell.

## التشغيل السريع

### 1. تثبيت الحزم

```bash
cd darna-store
corepack enable
pnpm install
```

### 2. إعداد البيئة

```bash
cp .env.example .env
```

عدّل `JWT_SECRET` إلى قيمة عشوائية طويلة. إعدادات PostgreSQL الافتراضية تطابق `docker-compose.yml`.

إن لم تستخدم Docker وشغّلت PostgreSQL محليًا، غيّر `DATABASE_URL` داخل `apps/api/.env` أو متغير البيئة الخاص بالـ API.

المتغيرات المستخدمة:

| المتغير | الوصف |
|---|---|
| `DATABASE_URL` | رابط PostgreSQL المستخدمة بواسطة Prisma |
| `JWT_SECRET` | مفتاح توقيع رموز الدخول |
| `JWT_EXPIRES_IN` | مدة صلاحية الرمز |
| `PORT` | منفذ الخلفية، افتراضيًا `4000` |
| `WEB_ORIGIN` | النطاق المسموح للواجهة |
| `UPLOAD_DIR` | مجلد الصور المرفوعة |
| `VITE_API_URL` | عنوان API الذي تستخدمه الواجهة |

### 3. تشغيل قاعدة البيانات

مع Docker:

```bash
docker compose up -d postgres
```

أو استخدم PostgreSQL محليًا ثم أنشئ قاعدة `darna_store` والمستخدم `darna`.

### 4. إنشاء الجداول والبيانات

```bash
pnpm setup
```

ينفّذ الأمر توليد Prisma Client، إنشاء الجداول، وتعبئة البيانات التجريبية.

### 5. تشغيل المشروعين

```bash
pnpm dev
```

- الواجهة: `http://localhost:5173`
- الخلفية: `http://localhost:4000/api`
- فحص صحة الخلفية: `http://localhost:4000/api/health`

## حسابات التجربة

| الدور | البريد | كلمة المرور |
|---|---|---|
| مدير | `admin@example.com` | `Admin123!` |
| مشرف | `moderator@example.com` | `Moderator123!` |
| زبون | `customer@example.com` | `Customer123!` |

## أوامر التطوير

```bash
pnpm dev:api       # تشغيل الخلفية فقط
pnpm dev:web       # تشغيل الواجهة فقط
pnpm typecheck     # فحص TypeScript في المشروعين
pnpm build         # بناء الإنتاج
pnpm lint          # فحص الجودة
pnpm db:generate   # توليد Prisma Client
pnpm db:migrate    # إنشاء migration
pnpm db:push       # مزامنة المخطط مباشرة أثناء التطوير
pnpm db:seed       # إعادة تعبئة البيانات
```

## النشر

1. استخدم PostgreSQL مُدارًا وعيّن `DATABASE_URL` و`JWT_SECRET` و`WEB_ORIGIN`.
2. نفّذ `pnpm db:migrate` ثم `pnpm build`.
3. شغّل `node apps/api/dist/src/server.js` عبر PM2 أو systemd أو منصة استضافة.
4. انشر `apps/web/dist` على CDN أو Nginx.
5. اضبط `VITE_API_URL` قبل البناء ليشير إلى نطاق الخلفية النهائي.
6. اربط مجلد `apps/api/public/uploads` بوحدة تخزين دائمة عند النشر.

## ملاحظات الدفع

مسار الدفع الإلكتروني في النسخة الحالية واجهة تجريبية تسجّل العملية كطلب ناجح؛ لربط مزود حقيقي استبدل خدمة `payment` في الخلفية ببوابة المزودSelected وتحقق من_webhook التوقيع قبل تغيير حالة الدفع.

## أمان_images

- كلمات المرور مجزأة بـ bcrypt ولا تُعاد أبدًا في استجابات API.
- صلاحيات العميل والمشرف والمدير مفصولة على الخادم.
- روابط التنقل محمية، وصفحات الأدمن لا تعتمد على إخفاء الواجهة فقط.
- نصوص المنشورات تُنظّف قبل الحفظ، والصور تُفحص وتُعاد صياغتها عبر sharp.
- حدود الطلبات، CORS، Helmet، وحجم JSON مضبوطة.
