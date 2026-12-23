import { Server } from "socket.io";
import { z } from "zod";
import { prisma } from "../utils/db.js";
import { verifyToken } from "../service/auth.js";
import { isMember, otherUserId } from "../service/chat.js";

const sendSchema = z.object({
  chatId: z.number().int().positive(),
  content: z.string().trim().min(1).max(2000),
});
const chatSchema = z.object({ chatId: z.number().int().positive() });

const room = (userId) => `user:${userId}`;   // user:<id>

async function getMyChat(chatId, me) {
  const chat = await prisma.chat.findUnique({ where: { id: chatId } });
  return chat && isMember(chat, me) ? chat : null;
}

export function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: "http://localhost:5173", methods: ["GET", "POST"], credentials: true },
  });

  // Reject the connection unless the client sends a valid access token
  io.use((socket, next) => {
    try {
      socket.userId = verifyToken(socket.handshake.auth?.token).id;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    const me = socket.userId;
    socket.join(room(me));

    socket.on("message:send", async (payload, ack = () => {}) => {
      try {
        const { chatId, content } = sendSchema.parse(payload);
        const chat = await getMyChat(chatId, me);
        if (!chat) return ack({ ok: false, error: "Chat not found" });

        const [message] = await prisma.$transaction([
          prisma.message.create({ data: { chat_id: chatId, sender_id: me, content } }),
          prisma.chat.update({ where: { id: chatId }, data: { last_message_at: new Date() } }),
        ]);

        io.to(room(chat.user_a_id)).to(room(chat.user_b_id)).emit("message:new", message);
        ack({ ok: true, message });
      } catch (err) {
        ack({ ok: false, error: err instanceof z.ZodError ? "Invalid message" : "Could not send message" });
      }
    });

    // I opened the chat, so mark the other person's messages as read
    socket.on("message:read", async (payload, ack = () => {}) => {
      try {
        const { chatId } = chatSchema.parse(payload);
        const chat = await getMyChat(chatId, me);
        if (!chat) return ack({ ok: false });

        const readAt = new Date();
        const { count } = await prisma.message.updateMany({
          where: { chat_id: chatId, sender_id: { not: me }, read_at: null },
          data: { read_at: readAt },
        });
        if (count > 0) io.to(room(otherUserId(chat, me))).emit("message:read", { chatId, readAt });
        ack({ ok: true });
      } catch {
        ack({ ok: false });
      }
    });

    socket.on("typing", async (payload) => {
      try {
        const { chatId } = chatSchema.parse(payload);
        const chat = await getMyChat(chatId, me);
        if (chat) io.to(room(otherUserId(chat, me))).emit("typing", { chatId, userId: me });
      } catch {}
    });

    // Save last seen only when their last tab or device disconnects
    socket.on("disconnect", async () => {
      const remaining = await io.in(room(me)).fetchSockets();
      if (remaining.length === 0) {
        await prisma.user
          .update({ where: { id: me }, data: { last_seen_at: new Date() } })
          .catch(() => {});
      }
    });
  });

  return io;
}