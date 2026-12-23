import { useEffect, useRef, useState } from "react";
import AddaLogo from "./AddaLogo";
import Avatar from "./Avatar";
import { formatListTime, formatTime } from "../utils/format";

export default function MessagePane({
  me,
  chat,
  messages,
  hasMore,
  onLoadOlder,
  onSend,
  onTyping,
  typing,
  error,
  onBack,
  className = "",
}) {
  const [draft, setDraft] = useState("");
  const bottomRef = useRef(null);
  const lastId = messages.at(-1)?.id;

  // Scroll to the newest message. Loading OLDER messages doesn't change
  // lastId, so the view doesn't jump.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lastId, chat?.id]);

  if (!chat) {
    return (
      <section
        className={`min-w-0 flex-1 flex-col items-center justify-center gap-4 bg-[#123C3A] px-6 text-center ${className}`}
      >
        <AddaLogo className="w-56" />
        <p className="text-lg text-teal-100">Pick a chat, or search for someone to start talking.</p>
      </section>
    );
  }

  const { other_user: other } = chat;

  const handleSubmit = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onSend(text);
    setDraft("");
  };

  return (
    <section className={`min-w-0 flex-1 flex-col bg-white ${className}`}>
      <header className="flex items-center gap-3 border-b border-gray-200 px-4 py-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to chats"
          className="cursor-pointer rounded-full px-2 py-1 text-xl text-[#123C3A] hover:bg-teal-50 md:hidden"
        >
          ←
        </button>
        <Avatar name={other.name} />
        <div className="min-w-0">
          <h2 className="truncate font-bold text-[#123C3A]">{other.name}</h2>
          <p className="h-5 text-sm text-gray-500">
            {typing
              ? "typing…"
              : other.last_seen_at
                ? `last seen ${formatListTime(other.last_seen_at)}`
                : ""}
          </p>
        </div>
      </header>

      <ul className="flex flex-1 flex-col gap-2 overflow-y-auto bg-[#F6F8F7] px-4 py-4">
        {hasMore && (
          <li className="self-center">
            <button
              type="button"
              onClick={onLoadOlder}
              className="cursor-pointer rounded-full border border-[#123C3A] px-4 py-1 text-sm font-semibold text-[#123C3A] hover:bg-teal-50"
            >
              Load older messages
            </button>
          </li>
        )}

        {messages.length === 0 && (
          <li className="my-auto text-center text-gray-500">Say hi to {other.name}.</li>
        )}

        {messages.map((m) => {
          const mine = m.sender_id === me.id;
          return (
            <li
              key={m.id}
              className={`max-w-[75%] whitespace-pre-wrap break-words rounded-3xl px-4 py-2 ${
                mine
                  ? "self-end rounded-br-md bg-[#123C3A] text-white"
                  : "self-start rounded-bl-md bg-white text-gray-900 shadow-sm"
              }`}
            >
              {m.deleted_at ? (
                <span className="italic opacity-70">This message was deleted</span>
              ) : (
                m.content
              )}
              <span
                className={`mt-0.5 flex items-center justify-end gap-1 text-[11px] ${
                  mine ? "text-teal-100" : "text-gray-500"
                }`}
              >
                {formatTime(m.created_at)}
                {mine && (
                  <span
                    aria-label={m.read_at ? "Read" : "Sent"}
                    className={m.read_at ? "text-[#F4B63F]" : ""}
                  >
                    {m.read_at ? "✓✓" : "✓"}
                  </span>
                )}
              </span>
            </li>
          );
        })}
        <li ref={bottomRef} aria-hidden="true" />
      </ul>

      {error && (
        <p role="alert" className="bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2 border-t border-gray-200 p-3">
        <input
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            onTyping();
          }}
          maxLength={2000}
          aria-label="Message"
          placeholder="Type a message"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-full border border-gray-300 px-4 py-2 outline-none focus:border-[#123C3A] focus:ring-2 focus:ring-[#123C3A]/25"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          className="cursor-pointer rounded-full bg-[#F4B63F] px-5 py-2 font-bold text-[#123C3A] hover:bg-[#e8a92e] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </section>
  );
}
// import { useEffect, useRef, useState } from "react";
// import AddaLogo from "./AddaLogo";
// import Avatar from "./Avatar";
// import { formatListTime, formatTime } from "../utils/format";

// export default function MessagePane({
//   me,
//   chat,
//   messages,
//   hasMore,
//   onLoadOlder,
//   onSend,
//   onTyping,
//   typing,
//   error,
//   onBack,
//   className = "",
// }) {
//   const [draft, setDraft] = useState("");
//   const bottomRef = useRef(null);
//   const lastId = messages.at(-1)?.id;

//   // Scroll to the newest message. Loading OLDER messages doesn't change
//   // lastId, so the view doesn't jump.
//   useEffect(() => {
//     bottomRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [lastId, chat?.id]);

//   if (!chat) {
//     return (
//       <section
//         className={`min-w-0 flex-1 flex-col items-center justify-center gap-4 bg-[#123C3A] px-6 text-center ${className}`}
//       >
//         <AddaLogo className="w-56" />
//         <p className="text-lg text-teal-100">Pick a chat, or search for someone to start talking.</p>
//       </section>
//     );
//   }

//   const { other_user: other } = chat;

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     const text = draft.trim();
//     if (!text) return;
//     onSend(text);
//     setDraft("");
//   };

//   return (
//     <section className={`min-w-0 flex-1 flex-col bg-white ${className}`}>
//       <header className="flex items-center gap-3 border-b border-gray-200 px-4 py-3">
//         <button
//           type="button"
//           onClick={onBack}
//           aria-label="Back to chats"
//           className="cursor-pointer rounded-full px-2 py-1 text-xl text-[#123C3A] hover:bg-teal-50 md:hidden"
//         >
//           ←
//         </button>
//         <Avatar name={other.name} />
//         <div className="min-w-0">
//           <h2 className="truncate font-bold text-[#123C3A]">{other.name}</h2>
//           <p className="h-5 text-sm text-gray-500">
//             {typing
//               ? "typing…"
//               : other.last_seen_at
//                 ? `last seen ${formatListTime(other.last_seen_at)}`
//                 : ""}
//           </p>
//         </div>
//       </header>

//       <ul className="flex flex-1 flex-col gap-2 overflow-y-auto bg-[#F6F8F7] px-4 py-4">
//         {hasMore && (
//           <li className="self-center">
//             <button
//               type="button"
//               onClick={onLoadOlder}
//               className="cursor-pointer rounded-full border border-[#123C3A] px-4 py-1 text-sm font-semibold text-[#123C3A] hover:bg-teal-50"
//             >
//               Load older messages
//             </button>
//           </li>
//         )}

//         {messages.length === 0 && (
//           <li className="my-auto text-center text-gray-500">Say hi to {other.name}.</li>
//         )}

//         {messages.map((m) => {
//           const mine = m.sender_id === me.id;
//           return (
//             <li
//               key={m.id}
//               className={`max-w-[75%] whitespace-pre-wrap break-words rounded-3xl px-4 py-2 ${
//                 mine
//                   ? "self-end rounded-br-md bg-[#123C3A] text-white"
//                   : "self-start rounded-bl-md bg-white text-gray-900 shadow-sm"
//               }`}
//             >
//               {m.deleted_at ? (
//                 <span className="italic opacity-70">This message was deleted</span>
//               ) : (
//                 m.content
//               )}
//               <span
//                 className={`mt-0.5 flex items-center justify-end gap-1 text-[11px] ${
//                   mine ? "text-teal-100" : "text-gray-500"
//                 }`}
//               >
//                 {formatTime(m.created_at)}
//                 {mine && (
//                   <span
//                     aria-label={m.read_at ? "Read" : "Sent"}
//                     className={m.read_at ? "text-[#F4B63F]" : ""}
//                   >
//                     {m.read_at ? "✓✓" : "✓"}
//                   </span>
//                 )}
//               </span>
//             </li>
//           );
//         })}
//         <li ref={bottomRef} aria-hidden="true" />
//       </ul>

//       {error && (
//         <p role="alert" className="bg-red-50 px-4 py-2 text-sm text-red-700">
//           {error}
//         </p>
//       )}

//       <form onSubmit={handleSubmit} className="flex gap-2 border-t border-gray-200 p-3">
//         <input
//           value={draft}
//           onChange={(e) => {
//             setDraft(e.target.value);
//             onTyping();
//           }}
//           maxLength={2000}
//           aria-label="Message"
//           placeholder="Type a message"
//           autoComplete="off"
//           className="min-w-0 flex-1 rounded-full border border-gray-300 px-4 py-2 outline-none focus:border-[#123C3A] focus:ring-2 focus:ring-[#123C3A]/25"
//         />
//         <button
//           type="submit"
//           disabled={!draft.trim()}
//           className="cursor-pointer rounded-full bg-[#F4B63F] px-5 py-2 font-bold text-[#123C3A] hover:bg-[#e8a92e] disabled:cursor-not-allowed disabled:opacity-50"
//         >
//           Send
//         </button>
//       </form>
//     </section>
//   );
// }
