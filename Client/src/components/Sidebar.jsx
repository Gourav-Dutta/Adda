import AddaLogo from "./AddaLogo";
import Avatar from "./Avatar";
import { formatListTime } from "../utils/format";
import { useNavigate } from "react-router-dom";

function preview(chat, myId) {
  const m = chat.last_message;
  if (!m) return "";
  if (m.deleted_at) return "Message deleted";
  return (m.sender_id === myId ? "You: " : "") + m.content;
}

export default function Sidebar({
  me,
  chats,
  activeId,
  query,
  onQuery,
  results,
  onPickChat,
  onPickUser,
  onLogout,
  className = "",
}) {
  const searching = query.trim().length >= 2;
  const navigate = useNavigate();
  console.log("Sidebar me : ", me);
  return (
    <aside
      className={`w-full flex-col border-r border-gray-200 bg-white md:w-80 md:shrink-0 lg:w-96 ${className}`}
    >
      
<header className="flex items-center justify-between bg-[#123C3A] px-4 py-3">
  <AddaLogo className="w-16" />

  <div className="flex items-center gap-2">
    <button
      type="button"
      onClick={() => navigate("/edit-profile")}
      className="cursor-pointer rounded-full border border-white/30 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
    >
      Profile
    </button>

    <button
      type="button"
      onClick={onLogout}
      className="cursor-pointer rounded-full bg-[#F4B63F] px-4 py-2 text-sm font-semibold text-[#123C3A] transition hover:bg-[#e5a92f]"
    >
      Log out
    </button>
  </div>
</header>


      <div className="p-3">
        <input
          type="search"
          aria-label="Search people"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search people by name or email"
          className="w-full rounded-full border border-gray-300 px-4 py-2 outline-none focus:border-[#123C3A] focus:ring-2 focus:ring-[#123C3A]/25"
        />
      </div>

      <ul className="flex-1 overflow-y-auto">
        {searching ? (
          results.length ? (
            results.map((u) => (
              <li key={u.id}>
                <button
                  type="button"
                  onClick={() => onPickUser(u)}
                  className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left hover:bg-teal-50"
                >
                  <Avatar name={u.name} />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-[#123C3A]">
                      {u.name}
                    </span>
                    {u.bio && (
                      <span className="block truncate text-sm text-gray-500">
                        {u.bio}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            ))
          ) : (
            <li className="px-4 py-8 text-center text-gray-500">
              No one found
            </li>
          )
        ) : chats.length ? (
          chats.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => onPickChat(c)}
                className={`flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left hover:bg-teal-50 ${
                  c.id === activeId ? "bg-teal-50" : ""
                }`}
              >
                <Avatar name={c.other_user.name} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate font-semibold text-[#123C3A]">
                      {c.other_user.name}
                    </span>
                    {c.last_message_at && (
                      <span className="shrink-0 text-xs text-gray-500">
                        {formatListTime(c.last_message_at)}
                      </span>
                    )}
                  </span>
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm text-gray-600">
                      {preview(c, me.id)}
                    </span>
                    {c.unread_count > 0 && (
                      <span className="min-w-6 shrink-0 rounded-full bg-[#123C3A] px-2 py-0.5 text-center text-xs font-bold text-white">
                        {c.unread_count}
                      </span>
                    )}
                  </span>
                </span>
              </button>
            </li>
          ))
        ) : (
          <li className="px-6 py-8 text-center text-gray-500">
            No chats yet. Search for someone above to start one.
          </li>
        )}
      </ul>
    </aside>
  );
}
// import AddaLogo from "./AddaLogo";
// import Avatar from "./Avatar";
// import { formatListTime } from "../utils/format";

// function preview(chat, myId) {
//   const m = chat.last_message;
//   if (!m) return "";
//   if (m.deleted_at) return "Message deleted";
//   return (m.sender_id === myId ? "You: " : "") + m.content;
// }

// export default function Sidebar({
//   me,
//   chats,
//   activeId,
//   query,
//   onQuery,
//   results,
//   onPickChat,
//   onPickUser,
//   onLogout,
//   className = "",
// }) {
//   const searching = query.trim().length >= 2;

//   return (
//     <aside
//       className={`w-full flex-col border-r border-gray-200 bg-white md:w-80 md:shrink-0 lg:w-96 ${className}`}
//     >
//       <header className="flex items-center justify-between bg-[#123C3A] px-4 py-3">
//         <AddaLogo className="w-16" />
//         <button
//           type="button"
//           onClick={onLogout}
//           className="cursor-pointer rounded-full px-3 py-1 text-sm font-semibold text-white hover:bg-white/10"
//         >
//           Log out
//         </button>
//       </header>

//       <div className="p-3">
//         <input
//           type="search"
//           aria-label="Search people"
//           value={query}
//           onChange={(e) => onQuery(e.target.value)}
//           placeholder="Search people by name or email"
//           className="w-full rounded-full border border-gray-300 px-4 py-2 outline-none focus:border-[#123C3A] focus:ring-2 focus:ring-[#123C3A]/25"
//         />
//       </div>

//       <ul className="flex-1 overflow-y-auto">
//         {searching ? (
//           results.length ? (
//             results.map((u) => (
//               <li key={u.id}>
//                 <button
//                   type="button"
//                   onClick={() => onPickUser(u)}
//                   className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left hover:bg-teal-50"
//                 >
//                   <Avatar name={u.name} />
//                   <span className="min-w-0">
//                     <span className="block truncate font-semibold text-[#123C3A]">{u.name}</span>
//                     {u.bio && <span className="block truncate text-sm text-gray-500">{u.bio}</span>}
//                   </span>
//                 </button>
//               </li>
//             ))
//           ) : (
//             <li className="px-4 py-8 text-center text-gray-500">No one found</li>
//           )
//         ) : chats.length ? (
//           chats.map((c) => (
//             <li key={c.id}>
//               <button
//                 type="button"
//                 onClick={() => onPickChat(c)}
//                 className={`flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left hover:bg-teal-50 ${
//                   c.id === activeId ? "bg-teal-50" : ""
//                 }`}
//               >
//                 <Avatar name={c.other_user.name} />
//                 <span className="min-w-0 flex-1">
//                   <span className="flex items-baseline justify-between gap-2">
//                     <span className="truncate font-semibold text-[#123C3A]">{c.other_user.name}</span>
//                     {c.last_message_at && (
//                       <span className="shrink-0 text-xs text-gray-500">
//                         {formatListTime(c.last_message_at)}
//                       </span>
//                     )}
//                   </span>
//                   <span className="flex items-center justify-between gap-2">
//                     <span className="truncate text-sm text-gray-600">{preview(c, me.id)}</span>
//                     {c.unread_count > 0 && (
//                       <span className="min-w-6 shrink-0 rounded-full bg-[#123C3A] px-2 py-0.5 text-center text-xs font-bold text-white">
//                         {c.unread_count}
//                       </span>
//                     )}
//                   </span>
//                 </span>
//               </button>
//             </li>
//           ))
//         ) : (
//           <li className="px-6 py-8 text-center text-gray-500">
//             No chats yet. Search for someone above to start one.
//           </li>
//         )}
//       </ul>
//     </aside>
//   );
// }
