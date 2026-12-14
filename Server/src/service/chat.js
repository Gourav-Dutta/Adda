export function chatKey(id1, id2) {
  return id1 < id2
    ? { user_a_id: id1, user_b_id: id2 }
    : { user_a_id: id2, user_b_id: id1 };
}

export const isMember = (chat, userId) =>
  chat.user_a_id === userId || chat.user_b_id === userId;

export const otherUserId = (chat, myId) =>
  chat.user_a_id === myId ? chat.user_b_id : chat.user_a_id;