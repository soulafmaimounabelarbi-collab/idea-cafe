// التحقق من هوية المستخدم عند الاتصال بـ Socket.io
// العميل يمرر access_token الخاص بـ Supabase ضمن handshake.auth.token
const { supabaseAdmin } = require('../config/supabaseClient');

async function socketAuthMiddleware(socket, next) {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('UNAUTHORIZED: لا يوجد رمز مصادقة'));
    }

    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data?.user) {
      return next(new Error('UNAUTHORIZED: رمز غير صالح'));
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('id, username, role, status')
      .eq('id', data.user.id)
      .single();

    if (profileError || !profile) {
      return next(new Error('FORBIDDEN: لا يوجد ملف شخصي مرتبط'));
    }
    if (profile.status !== 'approved') {
      return next(new Error('FORBIDDEN: الحساب غير معتمد بعد'));
    }

    socket.user = profile; // إرفاق بيانات المستخدم بجلسة Socket الحالية
    next();
  } catch (err) {
    next(new Error('SERVER_ERROR: فشل التحقق من الهوية'));
  }
}

module.exports = socketAuthMiddleware;
