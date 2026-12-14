import express from "express";
import morgan from "morgan";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
<<<<<<< Updated upstream
import { authRoute } from "./src/routes/auth.route.js";
import { testRoute } from "./src/routes/testDatabase.route.js";
import cors from "cors";
// import WebSocketServer from "ws";
// import { WebSoketServer } from "ws";
=======
import cors from "cors";
import http from "http";
import {initSocket} from "./src/socket/index.js";

import { authRoute } from "./src/routes/auth.route.js";
import { testRoute } from "./src/routes/testDatabase.route.js";
import { userRoute } from "./src/routes/user.route.js";
>>>>>>> Stashed changes

import {WebSocketServer} from "ws";
dotenv.config();
const app = express();
// const wss = new WebSocketServer({ port: 8080 });
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use(cookieParser());
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());


// wss.on("connection", (ws) => {
// console.log("Client connected");

// ws.on("message", (message) => {
// console.log("Message Received: ", message.toString());
// });
// });

app.use("/api/auth", authRoute);
app.use("/api/test", testRoute);
app.use("/api/user", userRoute);

<<<<<<< Updated upstream
app.get("/", (req, res)=> {
  res.send("Hello from khanakhoj server");
=======
app.get("/", (req, res) => {
    res.send("Hello from khanakhoj server");
});

// Create HTTP server
const httpServer = http.createServer(app);

// Attach Socket.IO to HTTP server
// const io = new Server(httpServer, {
//     cors: {
//         origin: "http://localhost:5173",
//         methods: ["GET", "POST"],
//         credentials: true
//     }
// });

// // Socket connection
// io.on("connection", (socket) => {

//     console.log("User connected:", socket.id);

//     socket.on("disconnect", () => {
//         console.log("User disconnected:", socket.id);
//     });

// });

// Export socket instance
const io = initSocket(httpServer);
export { io };

// Start server
httpServer.listen(5000, () => {
    console.log("Server running on port 5000");
>>>>>>> Stashed changes
});
app.listen(5000, () => {
  console.log("Server running on port 5000");
});