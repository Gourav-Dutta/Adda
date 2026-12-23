import { useCallback, useEffect, useRef, useState } from "react";
import { api, refreshSession } from "../api";
import { useAuth } from "../context/AuthContext";
import { socket } from "../socket/socket";
import Sidebar from "../components/Sidebar";
import MessagePane from "../components/MessagePane";

export default function ChatPage() {
  // ProtectedRoute guarantees the user exists here
  const { user: me, logout, } = useAuth();
  console.log("ChatPage me : ", me);
  const myId = me.id;

  const [chats, setChats] = useState([]);
  const [active, setActive] = useState(null); // { id, other_user }
  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState("");

  const activeId = active?.id;
  const typingTimer = useRef(null);
  const lastTypingSent = useRef(0);
  const openSeq = useRef(0);

console.log("activeId: ", activeId);
//   1.
  // Run just after login to load the chat list.
  // My Side bar where my chats are listed and I can search for users to chat with. 
  const loadChats = useCallback(async () => {
    try {
      const { data } = await api.get("/chat/chats");
      console.log("data: ", data);
      setChats(data.chats);
      console.log("chats:", chats);
    } catch (err) {
      console.error("Could not load chats", err);
    }
  }, []);

  // 2. Connect the socket and load the chat list.
  useEffect(() => {
    socket.connect();
    console.log("socket connected:", socket.connected);
    loadChats();


    // The server rejects an expired token: get a new one and reconnect
    const onConnectError = async (err) => {
      if (err.message !== "Unauthorized") return;
      try {
        console.log("refreshing session");
        await refreshSession();
        socket.connect();
      } catch {
        logout();
      }
    };
    socket.on("connect_error", onConnectError);

    // Run when the page closes
    return () => {
      socket.off("connect_error", onConnectError);
      socket.disconnect();
    };
  }, [logout, loadChats]);

  // 2. Live events from the server
  useEffect(() => {
    const markRead = (chatId) =>
      socket.emit("message:read", { chatId }, () => loadChats());
    //New message comes in. If it's for the active chat, add it to the messages list. If it's from another chat, just refresh the sidebar.
    const onNew = (message) => {
      if (message.chat_id === activeId) {
        // the sender also receives their own message, so skip duplicates
        setMessages((prev) => (prev.some((m) => m.id === message.id) ? prev : [...prev, message]));
        if (message.sender_id !== myId) return markRead(message.chat_id);
      }
      loadChats(); // refresh previews, order and unread counts
    };

    const onRead = ({ chatId, readAt }) => {
      if (chatId !== activeId) return;
      setMessages((prev) =>
        prev.map((m) => (m.sender_id === myId && !m.read_at ? { ...m, read_at: readAt } : m)),
      );
    };

    const onTyping = ({ chatId }) => {
      if (chatId !== activeId) return;
      setTyping(true);
      clearTimeout(typingTimer.current);
      typingTimer.current = setTimeout(() => setTyping(false), 3000);
    };

    // This says when the server pushes an event with this name, run this function. The event names must match the ones my server emits.

    socket.on("message:new", onNew);
    socket.on("message:read", onRead);
    socket.on("typing", onTyping);
    return () => {
      socket.off("message:new", onNew);
      socket.off("message:read", onRead);
      socket.off("typing", onTyping);
    };
  }, [activeId, myId, loadChats]);

  // 3. Search for users to chat with. use debouncing to avoid too many requests.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;

    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get("/user/search", { params: { q } });
        console.log("Search user data: ", data);
        setResults(data.data ?? data.users ?? []);
        console.log(" results:", results);
      } catch {
        setResults([]);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  //5.
  // We reseive chat ID fron pickUser function and then we will use that chat ID to get the messages of that chat using getMessages API.
  // To open a chat with a user i searched for. use open-chat API -- chatRoute.get("/chats/:chatId/messages", chatController.getMessages);
  const openChat = useCallback(
    async (chat) => {
      const seq = ++openSeq.current;
      setActive(chat);
      setMessages([]);
      setHasMore(false);
      setTyping(false);
      setError("");
      console.log("Active chat: ", activeId);

      try {
        const { data } = await api.get(`/chat/chats/${chat.id}/messages`);
        if (seq !== openSeq.current) return; // the user already opened another chat
        setMessages(data.messages);
        setHasMore(data.hasMore);
        socket.emit("message:read", { chatId: chat.id }, () => loadChats());
      } catch {
        setError("Could not load messages.");
      }
    },
    [loadChats],
  );

  //4.
  // When i click on a user from the search results, it will open a chat with that user.  Using open-chat API.
  // When we search for a user, we got the response and save it in results.
  // Then using the results, we display user to me. When i click on a user, we will invoke pickUser function and pass the user object id to it. This part is done in Sideber.jsx.
  const pickUser = async (user) => {
    try {
      const { data } = await api.post("/chat/open-chat", { userId: user.id });
      console.log("data: ", data);
      setQuery("");
      setResults([]);
      openChat({ id: data.chat.id, other_user: data.other_user });
    } catch (err) {
      setError(err.response?.data?.message || "Could not open the chat.");
    }
  };

  const loadOlder = async () => {
    const before = messages[0]?.id;
    if (!before || !activeId) return;
    try {
      const { data } = await api.get(`/chat/chats/${activeId}/messages`, { params: { before } });
      setMessages((prev) => [...data.messages, ...prev]);
      setHasMore(data.hasMore);
    } catch {
      setError("Could not load older messages.");
    }
  };

  // The new message comes back through "message:new", so it isn't added here
  const send = (content) => {
    setError("");
    socket.emit("message:send", { chatId: activeId, content }, (reply) => {
      if (!reply?.ok) setError(reply?.error || "Message not sent.");
    });
  };

  // at most once every 2 seconds
  const sendTyping = () => {
    const now = Date.now();
    if (now - lastTypingSent.current < 2000) return;
    lastTypingSent.current = now;
    socket.emit("typing", { chatId: activeId });
  };

  return (
    <main className="flex h-dvh bg-white">
      <Sidebar
        me={me}
        chats={chats}
        activeId={activeId}
        query={query}
        onQuery={setQuery}
        results={results}
        onPickChat={(c) => openChat({ id: c.id, other_user: c.other_user })}
        onPickUser={pickUser}
        onLogout={logout}
        className={active ? "hidden md:flex" : "flex"}
      />
      <MessagePane
        me={me}
        chat={active}
        messages={messages}
        hasMore={hasMore}
        onLoadOlder={loadOlder}
        onSend={send}
        onTyping={sendTyping}
        typing={typing}
        error={error}
        onBack={() => setActive(null)}
        className={active ? "flex" : "hidden md:flex"}
      />
    </main>
  );
}
// import { useCallback, useEffect, useRef, useState } from "react";
// import { api, refreshSession } from "../api";
// import { useAuth } from "../context/AuthContext";
// import { socket } from "../socket/socket";
// import Sidebar from "../components/Sidebar";
// import MessagePane from "../components/MessagePane";

// export default function ChatPage() {
//   // ProtectedRoute guarantees the user exists here
//   const { user: me, logout } = useAuth();
//   const myId = me.id;

//   const [chats, setChats] = useState([]);
//   const [active, setActive] = useState(null); // { id, other_user }
//   const [messages, setMessages] = useState([]);
//   const [hasMore, setHasMore] = useState(false);
//   const [query, setQuery] = useState("");
//   const [results, setResults] = useState([]);
//   const [typing, setTyping] = useState(false);
//   const [error, setError] = useState("");

//   const activeId = active?.id;
//   const typingTimer = useRef(null);
//   const lastTypingSent = useRef(0);
//   const openSeq = useRef(0);


//   // My Side bar where my chats are listed and I can search for users to chat with. 
//   const loadChats = useCallback(async () => {
//     try {
//       const { data } = await api.get("/chat/chats");
//       setChats(data.chats);
//     } catch (err) {
//       console.error("Could not load chats", err);
//     }
//   }, []);

//   // 1. Connect the socket and load the chat list.
//   useEffect(() => {
//     socket.connect();
//     loadChats();

//     // The server rejects an expired token: get a new one and reconnect
//     const onConnectError = async (err) => {
//       if (err.message !== "Unauthorized") return;
//       try {
//         await refreshSession();
//         socket.connect();
//       } catch {
//         logout();
//       }
//     };
//     socket.on("connect_error", onConnectError);

//     return () => {
//       socket.off("connect_error", onConnectError);
//       socket.disconnect();
//     };
//   }, [logout, loadChats]);

//   // 2. Live events from the server
//   useEffect(() => {
//     const markRead = (chatId) =>
//       socket.emit("message:read", { chatId }, () => loadChats());

//     const onNew = (message) => {
//       if (message.chat_id === activeId) {
//         // the sender also receives their own message, so skip duplicates
//         setMessages((prev) => (prev.some((m) => m.id === message.id) ? prev : [...prev, message]));
//         if (message.sender_id !== myId) return markRead(message.chat_id);
//       }
//       loadChats(); // refresh previews, order and unread counts
//     };

//     const onRead = ({ chatId, readAt }) => {
//       if (chatId !== activeId) return;
//       setMessages((prev) =>
//         prev.map((m) => (m.sender_id === myId && !m.read_at ? { ...m, read_at: readAt } : m)),
//       );
//     };

//     const onTyping = ({ chatId }) => {
//       if (chatId !== activeId) return;
//       setTyping(true);
//       clearTimeout(typingTimer.current);
//       typingTimer.current = setTimeout(() => setTyping(false), 3000);
//     };

//     socket.on("message:new", onNew);
//     socket.on("message:read", onRead);
//     socket.on("typing", onTyping);
//     return () => {
//       socket.off("message:new", onNew);
//       socket.off("message:read", onRead);
//       socket.off("typing", onTyping);
//     };
//   }, [activeId, myId, loadChats]);

//   // 3. SSearch for users to chat with. use debouncing to avoid too many requests.
//   useEffect(() => {
//     const q = query.trim();
//     if (q.length < 2) return;

//     const timer = setTimeout(async () => {
//       try {
//         const { data } = await api.get("/user/search", { params: { q } });
//         setResults(data.data ?? data.users ?? []);
//       } catch {
//         setResults([]);
//       }
//     }, 300);
//     return () => clearTimeout(timer);
//   }, [query]);

//   // To open a chat with a user i searched for. use open-chat API -- chatRoute.get("/chats/:chatId/messages", chatController.getMessages);
//   const openChat = useCallback(
//     async (chat) => {
//       const seq = ++openSeq.current;
//       setActive(chat);
//       setMessages([]);
//       setHasMore(false);
//       setTyping(false);
//       setError("");

//       try {
//         const { data } = await api.get(`/chat/chats/${chat.id}/messages`);
//         if (seq !== openSeq.current) return; // the user already opened another chat
//         setMessages(data.messages);
//         setHasMore(data.hasMore);
//         socket.emit("message:read", { chatId: chat.id }, () => loadChats());
//       } catch {
//         setError("Could not load messages.");
//       }
//     },
//     [loadChats],
//   );

//   const pickUser = async (user) => {
//     try {
//       const { data } = await api.post("/chat/open-chat", { userId: user.id });
//       setQuery("");
//       setResults([]);
//       openChat({ id: data.chat.id, other_user: data.other_user });
//     } catch (err) {
//       setError(err.response?.data?.message || "Could not open the chat.");
//     }
//   };

//   const loadOlder = async () => {
//     const before = messages[0]?.id;
//     if (!before || !activeId) return;
//     try {
//       const { data } = await api.get(`/chat/chats/${activeId}/messages`, { params: { before } });
//       setMessages((prev) => [...data.messages, ...prev]);
//       setHasMore(data.hasMore);
//     } catch {
//       setError("Could not load older messages.");
//     }
//   };

//   // The new message comes back through "message:new", so it isn't added here
//   const send = (content) => {
//     setError("");
//     socket.emit("message:send", { chatId: activeId, content }, (reply) => {
//       if (!reply?.ok) setError(reply?.error || "Message not sent.");
//     });
//   };

//   // at most once every 2 seconds
//   const sendTyping = () => {
//     const now = Date.now();
//     if (now - lastTypingSent.current < 2000) return;
//     lastTypingSent.current = now;
//     socket.emit("typing", { chatId: activeId });
//   };

//   return (
//     <main className="flex h-dvh bg-white">
//       <Sidebar
//         me={me}
//         chats={chats}
//         activeId={activeId}
//         query={query}
//         onQuery={setQuery}
//         results={results}
//         onPickChat={(c) => openChat({ id: c.id, other_user: c.other_user })}
//         onPickUser={pickUser}
//         onLogout={logout}
//         className={active ? "hidden md:flex" : "flex"}
//       />
//       <MessagePane
//         me={me}
//         chat={active}
//         messages={messages}
//         hasMore={hasMore}
//         onLoadOlder={loadOlder}
//         onSend={send}
//         onTyping={sendTyping}
//         typing={typing}
//         error={error}
//         onBack={() => setActive(null)}
//         className={active ? "flex" : "hidden md:flex"}
//       />
//     </main>
//   );
// }
