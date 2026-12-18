// import { io } from "socket.io-client";

// export const socket = io("http://localhost:5000", {
//     autoConnect: false,
//     withCredentials: true
// });

import { io } from "socket.io-client";
import { SOCKET_URL, getAccessToken } from "../api";

// One shared socket for the whole app. It is connected from ChatPage, not here.
export const socket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
  // a function, so every (re)connect sends the newest token from memory
  auth: (cb) => cb({ token: getAccessToken() }),
});