// إدارة أحداث الغرف: الانضمام، المغادرة، إرسال الرسائل، مؤشر الكتابة
const { supabaseAdmin } = require('../config/supabaseClient');

function registerRoomHandlers(io, socket) {
  // الانضمام إلى غرفة (محادثة جماعية حية)
  socket.on('room:join', ({ roomId }) => {
    socket.join(`room:${roomId}`);
    socket.to(`room:${roomId}`).emit('room:user_joined', {
      userId: socket.user.id,
      username: socket.user.username,
    });
  });

  // مغادرة الغرفة
  socket.on('room:leave', ({ roomId }) => {
    socket.leave(`room:${roomId}`);
    socket.to(`room:${roomId}`).emit('room:user_left', {
      userId: socket.user.id,
    });
  });

  // إرسال رسالة في الغرفة (تُحفظ ثم تُبث للجميع)
  socket.on('room:send_message', async ({ roomId, content, attachmentUrl }) => {
    try {
      const { data: message, error } = await supabaseAdmin
        .from('room_messages')
        .insert({
          room_id: roomId,
          sender_id: socket.user.id,
          content,
          attachment_url: attachmentUrl || null,
        })
        .select()
        .single();

      if (error) throw error;

      io.to(`room:${roomId}`).emit('room:new_message', {
        ...message,
        sender_username: socket.user.username,
      });
    } catch (err) {
      socket.emit('room:error', { message: 'فشل إرسال الرسالة' });
    }
  });

  // مؤشر الكتابة الجارية
  socket.on('room:typing', ({ roomId }) => {
    socket.to(`room:${roomId}`).emit('room:user_typing', {
      userId: socket.user.id,
      username: socket.user.username,
    });
  });
}

module.exports = registerRoomHandlers;
