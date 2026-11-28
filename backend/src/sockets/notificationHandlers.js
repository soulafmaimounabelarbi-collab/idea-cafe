// إدارة الإشعارات الفورية: كل مستخدم له قناة خاصة، والأدمن له قناة جماعية إضافية
function registerNotificationHandlers(io, socket) {
  // كل مستخدم ينضم تلقائياً لقناته الخاصة عند الاتصال
  socket.join(`user:${socket.user.id}`);

  // الأدمن ينضم أيضاً لقناة عامة يستقبل عبرها كل الطلبات الجديدة
  if (socket.user.role === 'admin') {
    socket.join('admins');
  }
}

// دالة مساعدة تُستخدم من أي مكان في السيرفر (مثل routes الـ REST)
// لإرسال إشعار فوري لمستخدم محدد أو لكل الأدمن
function sendNotification(io, { toUserId, toAdmins, payload }) {
  if (toAdmins) {
    io.to('admins').emit('notification:new', payload);
  }
  if (toUserId) {
    io.to(`user:${toUserId}`).emit('notification:new', payload);
  }
}

module.exports = { registerNotificationHandlers, sendNotification };
