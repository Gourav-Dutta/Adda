import { z } from "zod";
import { prisma } from "../utils/db.js";
import { chatKey, isMember } from "../service/chat.js";

const userSelect = { id: true, name: true, bio: true, last_seen_at: true };

// wrap function to handle errors and send appropriate responses
const wrap = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Invalid request data", errors: error.issues });
    }
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};





// GET /api/chats  — my chat list with last message and unread count
//listChats is the sidebar or home screen, like the list of chats on the left in WhatsApp.
// It's meant to return all of my chats, because that screen shows everyone i talked with..
export const listChats = wrap(async (req, res) => {
  const me = req.user.id;
  const chats = await prisma.chat.findMany({
    where: {
      OR: [{ user_a_id: me }, { user_b_id: me }],
      last_message_at: { not: null }, // hide chats nobody has written in yet
    },
    orderBy: { last_message_at: "desc" },
    include: {
      user_a: { select: userSelect },
      user_b: { select: userSelect },
      messages: { orderBy: { id: "desc" }, take: 1 },
      _count: {
        select: {
          messages: { where: { sender_id: { not: me }, read_at: null, deleted_at: null } },
        },
      },
    },
  });

  res.json({
    chats: chats.map(({ user_a, user_b, messages, _count, ...chat }) => ({
      ...chat,
      other_user: chat.user_a_id === me ? user_b : user_a,
      last_message: messages[0] ?? null,
      unread_count: _count.messages,
    })),
  });
});


// We click one user and open the chat with them. If the chat doesn't exist, we create it. If it exists, we return the chat and the other user's info. We also check if the user is verified and not trying to chat with themselves.
// We will send the click user id from frontend to backend.
// This function fetch all the chat of mine with the user id we clicked on.
// POST /api/chats/open-chat
export const openChat = wrap(async (req, res) => {
  const { userId } = z.object({ userId: z.number().int().positive() }).parse(req.body);
  if (userId === req.user.id) {
    return res.status(400).json({ message: "You can't chat with yourself" });
  }

  const other = await prisma.user.findFirst({
    where: { id: userId, isVerified: true },
    select: userSelect,
  });
  if (!other) return res.status(404).json({ message: "User not found" });

  const key = chatKey(req.user.id, userId);
  const chat = await prisma.chat.upsert({
    where: { user_a_id_user_b_id: key },
    update: {},
    create: key,
  });
  res.json({ chat, other_user: other });
});

// GET /api/chats/:chatId/messages?before=<messageId>  — 30 at a time, oldest first
// After open the chat we have to fetch the old messages of that chat. We will send the chat id from frontend to backend. 
// This function fetch all the messages of that chat. We will send the chat id from frontend to backend.
export const getMessages = wrap(async (req, res) => {
  const chatId = Number(req.params.chatId);
  const before = req.query.before ? Number(req.query.before) : undefined;
  if (!Number.isInteger(chatId)) return res.status(400).json({ message: "Invalid chat id" });

  const chat = await prisma.chat.findUnique({ where: { id: chatId } });
  if (!chat || !isMember(chat, req.user.id)) {
    return res.status(404).json({ message: "Chat not found" });
  }

  const rows = await prisma.message.findMany({
    where: { chat_id: chatId, ...(before && { id: { lt: before } }) },
    orderBy: { id: "desc" },
    take: 30,
  });

  res.json({
    messages: rows.map((m) => (m.deleted_at ? { ...m, content: "" } : m)).reverse(),
    hasMore: rows.length === 30,
  });
});