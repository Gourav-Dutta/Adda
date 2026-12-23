
export default function Avatar({ name = "?", className = "size-11" }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-[#F4B63F] font-bold text-[#123C3A] ${className}`}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
// export default function Avatar({ name = "?", className = "size-11" }) {
//   return (
//     <span
//       aria-hidden="true"
//       className={`flex shrink-0 items-center justify-center rounded-full bg-[#F4B63F] font-bold text-[#123C3A] ${className}`}
//     >
//       {name.trim().charAt(0).toUpperCase()}
//     </span>
//   );
// }
