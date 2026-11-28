// تهيئة Socket.io الرئيسية: المصادقة + ربط كل المعالجات (Handlers)
const socketAuthMiddleware = require('../middlewares/socketAuth');
const registerRoomHandlers = require('./roomHandlers');
const { registerNotificationHandlers } = require('./notificationHandlers');

function initSocket(io) {
  io.use(socketAuthMiddleware);

  io.on('connection', (socket) => {
    console.log(`مستخدم متصل: ${socket.user.username} (${socket.id})`);

    registerNotificationHandlers(io, socket);
    registerRoomHandlers(io, socket);

    socket.on('disconnect', () => {
      console.log(`مستخدم انقطع: ${socket.user.username}`);
    });
  });
}

module.exports = initSocket;
