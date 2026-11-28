// مسارات طلبات الانضمام: تقديم الطلب من الزائر، وموافقة/رفض الأدمن
const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const { supabaseAdmin } = require('../config/supabaseClient');
const { sendAccountCredentials, sendRejectionEmail } = require('../services/emailService');
const { sendNotification } = require('../sockets/notificationHandlers');

// توليد اسم مستخدم ورقم سري عشوائيين وآمنين
function generateCredentials() {
  const username = `member_${crypto.randomBytes(4).toString('hex')}`;
  const password = crypto.randomBytes(9).toString('base64url') + 'A1!';
  return { username, password };
}

// 1) الزائر يرسل طلب انضمام (من الواجهة العامة)
router.post('/', async (req, res) => {
  const { fullName, email, skillTag, motivation } = req.body;

  if (!fullName || !email) {
    return res.status(400).json({ error: 'الاسم الكامل والبريد الإلكتروني مطلوبان' });
  }

  const { data, error } = await supabaseAdmin
    .from('join_requests')
    .insert({ full_name: fullName, email, skill_tag: skillTag, motivation })
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });

  // إشعار فوري لكل الأدمن بوجود طلب جديد
  const io = req.app.locals.io;
  sendNotification(io, {
    toAdmins: true,
    payload: { type: 'join_request', message: `طلب انضمام جديد من ${fullName}`, requestId: data.id },
  });

  res.status(201).json({ message: 'تم استلام طلبك، سيتم إشعارك عبر البريد بعد المراجعة', request: data });
});

// 2) الأدمن يوافق على الطلب
router.post('/:id/approve', async (req, res) => {
  const { id } = req.params;

  const { data: request, error: fetchError } = await supabaseAdmin
    .from('join_requests')
    .select('*')
    .eq('id', id)
    .single();

  if (fetchError || !request) return res.status(404).json({ error: 'الطلب غير موجود' });
  if (request.status !== 'pending') return res.status(400).json({ error: 'تمت معالجة هذا الطلب من قبل' });

  const { username, password } = generateCredentials();

  // إنشاء حساب Auth فعلي في Supabase
  const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email: request.email,
    password,
    email_confirm: true,
  });
  if (authError) return res.status(400).json({ error: authError.message });

  // إنشاء الملف الشخصي المرتبط
  const { data: profile, error: profileError } = await supabaseAdmin
    .from('profiles')
    .insert({
      id: authUser.user.id,
      username,
      email: request.email,
      full_name: request.full_name,
      skill_tag: request.skill_tag,
      role: 'member',
      status: 'approved',
    })
    .select()
    .single();
  if (profileError) return res.status(400).json({ error: profileError.message });

  // تحديث حالة الطلب
  await supabaseAdmin
    .from('join_requests')
    .update({ status: 'approved', approved_profile_id: profile.id, reviewed_at: new Date().toISOString() })
    .eq('id', id);

  // إرسال بيانات الحساب عبر البريد الإلكتروني
  await sendAccountCredentials({ to: request.email, username, password });

  res.json({ message: 'تمت الموافقة وإرسال بيانات الحساب بنجاح', profile });
});

// 3) الأدمن يرفض الطلب
router.post('/:id/reject', async (req, res) => {
  const { id } = req.params;

  const { data: request, error: fetchError } = await supabaseAdmin
    .from('join_requests')
    .select('*')
    .eq('id', id)
    .single();

  if (fetchError || !request) return res.status(404).json({ error: 'الطلب غير موجود' });

  await supabaseAdmin
    .from('join_requests')
    .update({ status: 'rejected', reviewed_at: new Date().toISOString() })
    .eq('id', id);

  await sendRejectionEmail({ to: request.email, fullName: request.full_name });

  res.json({ message: 'تم رفض الطلب وإشعار المتقدم' });
});

module.exports = router;
