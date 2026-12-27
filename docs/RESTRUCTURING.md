# Pazora / eMarket — تقرير إعادة الهيكلة وخطة التنفيذ

> تاريخ الإعداد: 2026-12-21 · نطاق العمل: Frontend بالكامل (React 19 + Vite 8 + Tailwind 4 + TypeScript 6)

---

## أولاً: المشاكل المكتشفة (Architecture & Design Debt)

### 1. نظام التصميم — التصميم الحقيقي مفقود

| المشكلة | التفاصيل |
|---|---|
| CSS Overrides هشة | `index.css` (679 سطراً) يعيد تصميم الصفحات عبر selectors مثل `button[class*="bg-green-600"]` و `.pazora-storefront > div:first-child` — أي تغيير في كلاسات Tailwind يكسر التصميم بصمت. |
| جيلان من التوكنز متضاربان | الملف يعرّف `--pazora-primary: #0f766e` (teal) ثم لاحقاً `--pazora-forest: #146b58` (green) — هويتان بصريتان متنازعتان في نفس التطبيق. |
| ألوان مبعثرة | لا يقل عن 6 قيم "أخضر العلامة" مختلفة: `#0F766E`, `#176B4D`, `#176e59`, `green-600`, `teal-700`, `#16836d`. |
| لا توجد مكتبة مكونات | 3210 `className=` موزعة على 37 صفحة؛ كل زر/بطاقة/جدول/مودال/حالة تحميل يُبنى يدوياً من الصفر في كل مرة. |

### 2. التكرار (Duplication)

| المكرَّر | المواضع |
|---|---|
| منطق الإشعارات كاملاً (fetch + SignalR + mark read + mark all) | `Header.tsx` و `CustomerLayout.tsx` — نسختان متطابقتان (~200 سطر لكل منهما) |
| `businessTypeNames` (خريطة أنواع المتاجر) | `CustomerHomePage`, `CustomerBusinessesPage`, `BusinessesPage` وغيرها |
| `getRolesFromToken` (تفكيك JWT) | `AuthContext.tsx` و `LoginPage.tsx` |
| `formatPrice` / `formatDate` / خرائط ألوان الحالات | معاد تعريفها في 8+ صفحات |
| `getSellerDashboard` | `businesses.api.ts` و `seller-dashboard.api.ts` |
| `deleteProduct` | `products.api.ts` و `businesses.api.ts` |
| دوال API كاملة مكررة بنسخ ضعيفة الأنواع | `backend-extended.api.ts` يكرر `customer-health.api.ts` و `admin-dashboard.api.ts` و `merchant-insights.api.ts` بإرجاع `unknown` |

### 3. صفحات عملاقة غير قابلة للصيانة

| الملف | الأسطر |
|---|---|
| `BusinessDetailsPage.tsx` | 3436 |
| `CustomerBusinessPage.tsx` | 2489 |
| `AdminDashboardPage.tsx` | 2124 |
| `CheckoutPage.tsx` | 1062 |
| `ReportsPage.tsx` | 1023 |
| `PromotionsPage.tsx` | 1011 |
| `CustomerLayout.tsx` | 1008 |

### 4. جودة الكود والوظائف

- كتل `if (items.length === 0)` مكررة متتالية في `CartPage.tsx` (الأولى غير قابلة للوصول).
- `console.log` إنتاجية متروكة في `CartContext`, `cart.api.ts`, `CustomerBusinessPage`.
- `Header.tsx` يوجه إلى `/profile` — مسار غير موجود (الصحيح `/customer/profile`).
- لا توجد صفحة 404؛ المسارات المجهولة تذهب إلى `/dashboard` حتى للعملاء.
- بيانات Unsplash خارجية ثابتة في الصفحة الرئيسية (تُعرض كأنها فئات حقيقية).
- أزرار شكلية في Top bar (مساعدة/تتبع/حملات) لا تؤدي لأي مكان.
- `catch (error: any)` منتشر؛ لا يوجد توحيد لرسائل الأخطاء من الـ API.
- مفاتيح localStorage غير منسقة: `eMarket_access_token` مقابل `pazora_selected_address_id`.
- AuthContext لا يحمل هوية المستخدم (الاسم/البريد) — الهيدر يعرض "C/A/S" حرفاً واحداً ثابتاً.

### 5. البنية (Structure)

```
الحالي:  api/ (31 ملفاً مسطحاً) · Pages/ (بأحجام عملاقة) · components/ (غير مصنف حسب ملكية)
مفقود:   shared UI kit · hooks مشتركة · layouts منظمة · توحيد states (loading/error/empty) · utils
```

---

## ثانياً: القيود المحفوظة (Backend Contracts)

جميع الـ endpoints والـ DTOs التالية **لا تُمس** — أعيد بناء الواجهة فوقها فقط:

- **Auth**: `/api/auth/login|register|refresh|logout|forgot-password|reset-password|change-password|identity-number` · JWT في localStorage + refresh عبر cookies · الأدوار: `Customer, Seller, Admin, SuperAdmin, DeliveryDriver, StoreManager`.
- **Multi-business**: ترويسة `X-Business-Id` لعمليات البائع.
- **Cart/Orders/Payments**: `/api/cart*`, `/api/orders*`, `/api/payments/orders|subscriptions/*` (iyzico checkout عبر `paymentUrl` + `returnUrl`).
- **Subscriptions**: `/api/subscriptions*` (إنشاء/إلغاء/تخطي/الدفع).
- **Seller**: `/api/seller/dashboard|reports/*|inventory/*|ai/*` + plans/billing.
- **Admin**: `/api/admin/dashboard|businesses/*|seller-plans*|seller-plan-management/*|revenue/*|b2b|b2c refunds|marketplace-approvals|marketplace/b2b-commission-policy`.
- **Nutrition/AI**: `/api/customer/health-profile*`, `/api/customer/nutrition/*`, `/api/customer/shopping/chat`, `/api/customer/pazora/decision-*`, `/api/nutrition/recipes*`.
- **SignalR**: `/hubs/notifications` مع حدث `NotificationReceived`.
- **B2B**: `/api/b2b/supply-offers|purchase-orders`.

---

## ثالثاً: البنية الجديدة

```
src/
├── app/                    # نقطة التجميع: providers + router
│   ├── App.tsx
│   └── router.tsx          # مسارات منظمة بـ route groups
├── api/                    # طبقة الخدمات (محافَظ عليها + تنظيف التكرار)
│   ├── client.ts           # axios + refresh token (كما هو)
│   └── *.api.ts            # بواجهات مكتوبة بدقة (إزالة التكرار والـ unknown)
├── features/               # مكونات لكل ميزة (page-specific components)
│   ├── storefront/         # مكونات المتجر
│   ├── seller/             # مكونات لوحة البائع
│   └── admin/              # مكونات لوحة الإدارة
├── layouts/                # أصداف التخطيط
│   ├── StorefrontLayout.tsx
│   ├── WorkspaceLayout.tsx
│   └── AuthLayout.tsx
├── shared/                 # نظام التصميم
│   ├── ui/                 # Button, Input, Card, Badge, Modal, DataTable,
│   │                       # Toast, Skeleton, EmptyState, ErrorState, Select,
│   │                       # Tabs, Pagination, StatusPill, PageHeader...
│   └── lib/                # format.ts (currency/date), status.ts (خرائط الحالات),
│                           # api-error.ts (توحيد رسائل الأخطاء), business-types.ts
├── hooks/                  # useNotifications, useBusinesses (سياق المتجر النشط),
│                           # useDebounce, usePagination
├── auth/                   # AuthContext (موسّع بهوية المستخدم)
└── context/                # CartContext (منظف)
```

### الهوية البصرية الجديدة (Pazora Design Language)

- **Palette**: `Pine #0E5F4F` (أساسي) · `Pine-Deep #0A463A` · `Moss #1B7A5E` (تفاعلي) · `Sand #C9A227` (تمييز محدود) · `Mist #F4F7F5` (خلفية) · `Paper #FFFFFF` · `Ink #16241E` / `Ink-Soft #5C6B63` · `Line #E3EAE5` · حالات: success/warning/danger هادئة.
- **Typography**: Inter؛ عناوين بـ tracking سالب ووزن 650-750؛ جداول 12-13px بأحرف uppercase متباعدة للرؤوس.
- **Radius**: بطاقات 16px، عناصر تحكم 10px، Pills 999px.
- **Elevation**: ظل واحد هادئ `0 1px 2px + 0 8px 24px @ 4%` — لا تدرجات عشوائية.
- **مبدأ**: كل لون/مسافة/ظل يأتي من token، ولا يكتب hex مباشرة في الصفحات.

---

## رابعاً: خطة التنفيذ (تم تنفيذها في هذا الترتيب)

1. ✅ فحص المستودع + البنية + عقود الـ API (هذا التقرير).
2. نظام التصميم: `index.css` جديد مبني على `@theme` في Tailwind 4 + `shared/ui` كامل.
3. البنية التحتية: `useNotifications` موحد، `lib/` (format/status/api-error/business-types)، تنظيف API المكرر.
4. Layouts الثلاثة + التنقل + صفحة 404 + إصلاح مسار `/profile`.
5. صفحات العميل (Storefront).
6. صفحات البائع (Workspace).
7. لوحة الإدارة.
8. صفحات AI والتغذية.
9. التحقق: `tsc -b` + `vite build` صفر أخطاء.
