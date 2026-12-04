import { Link } from "react-router-dom";
import AddaLogo from "../components/AddaLogo";

const chats = [
  { text: "Chai at 6? Everyone's coming.", mine: false, pos: "md:left-[5%] md:top-[10%]" },
  { text: "Save me a seat!", mine: true, pos: "md:right-[6%] md:top-[15%]" },
  { text: "Who's bringing the playlist?", mine: false, pos: "md:left-[9%] md:bottom-[26%]" },
  { text: "Me. Obviously.", mine: true, pos: "md:right-[7%] md:bottom-[30%]" },
  { text: "Bring your best stories.", mine: false, pos: "md:left-[36%] md:top-[5%]" },
];

export default function Dashboard() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center gap-8 overflow-hidden bg-[#123C3A] px-6 py-12">
      <style>{`
        @keyframes adda-pop {
          from { opacity: 0; transform: translateY(14px) scale(.94); }
          to   { opacity: 1; transform: none; }
        }
        @media (prefers-reduced-motion: no-preference) {
          .adda-pop { animation: adda-pop .5s cubic-bezier(.2,.8,.2,1) both; }
        }
      `}</style>

      <AddaLogo className="w-[min(92vw,130vh)]" />

      <div className="flex w-full max-w-md flex-col gap-3 sm:flex-row">
        <Link
          to="/signup"
          className="flex-1 rounded-full bg-white py-3.5 text-center text-lg font-bold text-[#123C3A] hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Sign up
        </Link>
        <Link
          to="/login"
          className="flex-1 rounded-full border-2 border-white py-3 text-center text-lg font-bold text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Log in
        </Link>
      </div>

      <ul aria-hidden="true" className="flex w-full max-w-sm flex-col gap-3 md:contents">
        {chats.map(({ text, mine, pos }, i) => (
          <li
            key={text}
            style={{ animationDelay: `${300 + i * 450}ms` }}
            className={`adda-pop w-fit max-w-[16rem] rounded-3xl px-5 py-3 text-lg font-medium shadow-lg md:absolute ${pos} ${
              mine
                ? "self-end rounded-br-md bg-white text-[#123C3A]"
                : "self-start rounded-bl-md bg-[#1B5450] text-white ring-1 ring-white/25"
            }`}
          >
            {text}
          </li>
        ))}

       
        <li
          style={{ animationDelay: `${300 + chats.length * 450}ms` }}
          className="adda-pop flex w-fit gap-1.5 self-start rounded-3xl rounded-bl-md bg-[#1B5450] px-5 py-4 shadow-lg ring-1 ring-white/25 md:absolute md:bottom-[9%] md:left-[14%]"
        >
          {[0, 150, 300].map((d) => (
            <span
              key={d}
              style={{ animationDelay: `${d}ms` }}
              className="size-2.5 rounded-full bg-teal-100 motion-safe:animate-bounce"
            />
          ))}
        </li>
      </ul>
    </main>
  );
}