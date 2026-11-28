# مقهى تبادل الأفكار — هيكل المشروع التقني

هذا المستند يلخص خطة العمل الكاملة للمشروع: قاعدة البيانات، هيكلية المجلدات، خادم Socket.io، وسيناريو التسجيل.

## 1. التقنيات

| الطبقة | التقنية |
|---|---|
| Frontend | React + Tailwind CSS |
| Backend | Node.js + Express |
| Real-time | Socket.io |
| Database / Auth / Storage | Supabase |

## 2. قاعدة البيانات

ملف `database/schema.sql` يحتوي على:
- 11 جدولاً: `profiles`, `join_requests`, `rooms`, `room_content`, `room_messages`,
  `direct_messages`, `activities`, `announcements`, `quizzes`, `quiz_questions`,
  `quiz_attempts`, `notifications`.
- فهارس (Indexes) على الأعمدة الأكثر استعلاماً.
- سياسات Row Level Security (RLS) أساسية لكل جدول حساس.
- دالة مساعدة `is_admin()` تُستخدم داخل السياسات.

لتطبيقه: افتح SQL Editor في مشروع Supabase وشغّل محتوى الملف، أو استخدمه كملف migration.

## 3. هيكلية المجلدات

### Frontend

```
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/        # Button, Modal, Loader, Navbar, Footer
│   │   ├── admin/         # AdminSidebar, RequestsTable, AnnouncementForm
│   │   ├── member/        # MemberSidebar, RoomCard, QuizBuilder, ChatBox
│   │   └── public/        # Hero, ActivitiesList, JoinForm
│   ├── pages/
│   │   ├── Landing/
│   │   ├── Auth/
│   │   ├── AdminDashboard/
│   │   ├── MemberDashboard/
│   │   └── RoomDetails/
│   ├── context/           # AuthContext, SocketContext
│   ├── hooks/              # useAuth, useSocket, useRooms
│   ├── services/           # supabaseClient.js, api.js
│   ├── utils/
│   ├── App.jsx
│   └── main.jsx
├── tailwind.config.js
└── package.json
```

### Backend (موجود فعلياً في هذا التسليم)

```
backend/
├── src/
│   ├── config/
│   │   └── supabaseClient.js      # عميل Supabase بصلاحيات Service Role
│   ├── middlewares/
│   │   └── socketAuth.js          # التحقق من JWT عند اتصال Socket.io
│   ├── routes/
│   │   └── joinRequests.routes.js # REST: تقديم/موافقة/رفض طلبات الانضمام
│   ├── sockets/
│   │   ├── index.js                # تهيئة Socket.io الرئيسية
│   │   ├── roomHandlers.js         # أحداث الغرف: انضمام، رسائل، كتابة
│   │   └── notificationHandlers.js # قنوات الإشعارات (مستخدم/أدمن)
│   ├── services/
│   │   └── emailService.js         # إرسال بيانات الحساب عبر Nodemailer
│   └── server.js                    # نقطة الدخول (Express + Socket.io)
├── .env.example
└── package.json
```

## 4. خادم Socket.io — الأفكار الأساسية

- **المصادقة**: كل اتصال يمرّر `access_token` الخاص بـ Supabase ضمن
  `socket.handshake.auth.token`، ويتحقق منه `socketAuth.js` قبل قبول الاتصال.
- **القنوات الشخصية**: كل مستخدم يدخل تلقائياً قناة `user:{id}` لاستقبال إشعاراته،
  والأدمن يدخل أيضاً قناة `admins` لاستقبال كل الطلبات الجديدة فورياً.
- **غرف النقاش**: تُدار عبر أحداث `room:join` / `room:leave` / `room:send_message` /
  `room:typing`. كل رسالة تُحفظ في `room_messages` ثم تُبث للغرفة بالكامل.
- **REST + Socket معاً**: عمليات مثل الموافقة على طلب انضمام تتم عبر REST API
  (لأنها تتطلب صلاحيات Service Role)، ثم تستخدم `sendNotification()` لبث
  الإشعار فورياً عبر Socket.io دون تحديث الصفحة.

### تشغيل الباك إند

```bash
cd backend
npm install
cp .env.example .env   # ثم عبّئ القيم الفعلية
npm run dev
```

## 5. سيناريو تسجيل المستخدم

1. الزائر يعبّئ نموذج الانضمام في الصفحة العامة → `POST /api/join-requests` →
   يُحفظ الطلب في `join_requests` بحالة `pending`.
2. السيرفر يبث فوراً حدث `notification:new` إلى قناة `admins` في Socket.io.
3. الأدمن يراجع الطلب من لوحة التحكم:
   - **عند الموافقة** (`POST /api/join-requests/:id/approve`):
     يولّد اسم مستخدم ورقماً سرياً عشوائيين وآمنين عبر `crypto.randomBytes`،
     يُنشئ المستخدم في `auth.users` عبر `supabaseAdmin.auth.admin.createUser`،
     يُنشئ صفه في `profiles` بحالة `approved`، ثم يرسل البيانات بالبريد عبر
     `emailService.sendAccountCredentials`.
   - **عند الرفض** (`POST /api/join-requests/:id/reject`):
     تُحدَّث حالة الطلب فقط وتُرسل رسالة اعتذار، دون إنشاء أي حساب.
4. العضو يسجّل الدخول عبر Supabase Auth بالبيانات المستلمة، يحصل على JWT،
   ويستخدمه لفتح اتصال Socket.io موثّق فيدخل تلقائياً قناته الخاصة وأي غرف
   نقاش يرغب بها.

> توصية أمنية: الحقل `force_password_reset` في `profiles` يُستخدم لإجبار العضو
> على تغيير الرقم السري المؤقت عند أول تسجيل دخول.

## 6. الواجهات الثلاث — ملخص الصلاحيات

| الواجهة | أهم الإمكانيات |
|---|---|
| Admin Dashboard | موافقة/رفض الطلبات (انضمام، غرف، أنشطة)، نشر الإعلانات، الرد على الرسائل |
| Member Dashboard | محادثات حية، غرفة خاصة بالمهارة (محتوى تعليمي)، إنشاء اختبارات، رسائل للأدمن |
| Public Landing | تعريف بالمقهى، عرض الأنشطة والإعلانات، نموذج طلب الانضمام |
