import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
export const SOCKET_URL = API_BASE_URL.replace(/\/api\/?$/, "");

// The access token lives ONLY in this variable (JS memory). A page reload
// clears it, and AuthProvider gets a new one using the refresh cookie.
let accessToken = null;
export const getAccessToken = () => accessToken;
export const setAccessToken = (token) => {
  accessToken = token;
};

// withCredentials lets the browser save and send the refresh-token cookie
export const api = axios.create({ baseURL: API_BASE_URL, withCredentials: true });

// Attach the access token to every request
//api.interceptors.request: runs before the request leaves
api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

// Get a new access token (and the user) using the refresh cookie.

// If the cookie is missing or expired, the server returns 401 and we are logged out.
let refreshing = null;
export function refreshSession() {
  refreshing ??= axios
    .post(`${API_BASE_URL}/auth/refresh-token`, {}, { withCredentials: true })
    .then(({ data }) => {
      console.log("Refreshed session:", data);
      setAccessToken(data.accessToken);
      console.log("New access token: ", accessToken);
      return data; // { accessToken, user }
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}


// I clicks a chat
//       → api.get("/chat/chats/1/messages") sends the old, expired token
//       → server's authMiddleware: token expired → replies 401

//       The response interceptor in api.js catches the 401:
//       → refreshSession()   (sends the cookie to /auth/refresh-token)
//       → server returns a new accessToken
//       → setAccessToken(new token)
//       → api(original)      (re-sends the SAME request, now with the new token)
//       → 200 OK, the messages load
// If a request fails with 401 (token expired): refresh once, then retry it

// api.interceptors.response: runs after the answer comes back
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const isAuthRoute = original?.url?.startsWith("/auth/");

    if (error.response?.status === 401 && original && !original._retried && !isAuthRoute) {
      original._retried = true;
      try {
        await refreshSession();
        return api(original);
      } catch {
        setAccessToken(null);
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);