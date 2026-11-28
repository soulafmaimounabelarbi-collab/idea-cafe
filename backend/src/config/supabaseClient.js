// عميل Supabase الخاص بالسيرفر — يستخدم Service Role Key
// يُستعمل للعمليات الحساسة (إنشاء حسابات، تجاوز RLS) ولا يُستخدم أبداً في الواجهة (Frontend)
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl) {
  throw new Error('متغير SUPABASE_URL غير موجود في .env');
}

if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.warn('⚠️ تحذير: لم يتم توفير SUPABASE_SERVICE_ROLE_KEY. سيتم استخدام المفتاح العام كبديل مؤقت. قد لا تعمل بعض ميزات الإدارة.');
}

const supabaseAdmin = createClient(
  supabaseUrl,
  supabaseKey || 'placeholder-key',
  { auth: { autoRefreshToken: false, persistSession: false } }
);

module.exports = { supabaseAdmin };
