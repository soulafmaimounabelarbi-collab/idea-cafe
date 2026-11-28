// خدمة إرسال البريد الإلكتروني (بيانات الحساب عند الموافقة على الانضمام)
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendAccountCredentials({ to, username, password }) {
  return transporter.sendMail({
    from: `"مقهى تبادل الأفكار" <${process.env.SMTP_FROM}>`,
    to,
    subject: 'تم تفعيل حسابك في مقهى تبادل الأفكار',
    html: `
      <div style="font-family: sans-serif; direction: rtl; text-align: right;">
        <h2>مرحباً بك في مقهى تبادل الأفكار!</h2>
        <p>تمت الموافقة على طلب انضمامك. بيانات حسابك:</p>
        <ul>
          <li><strong>اسم المستخدم:</strong> ${username}</li>
          <li><strong>الرقم السري المؤقت:</strong> ${password}</li>
        </ul>
        <p>يرجى تسجيل الدخول وتغيير الرقم السري فوراً من إعدادات الحساب.</p>
      </div>
    `,
  });
}

async function sendRejectionEmail({ to, fullName }) {
  return transporter.sendMail({
    from: `"مقهى تبادل الأفكار" <${process.env.SMTP_FROM}>`,
    to,
    subject: 'بخصوص طلب الانضمام إلى مقهى تبادل الأفكار',
    html: `
      <div style="font-family: sans-serif; direction: rtl; text-align: right;">
        <p>عزيزي/عزيزتي ${fullName}،</p>
        <p>نأسف لإبلاغك أنه لم تتم الموافقة على طلب انضمامك في الوقت الحالي.</p>
      </div>
    `,
  });
}

module.exports = { sendAccountCredentials, sendRejectionEmail };
