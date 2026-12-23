
import express from "express";
import morgan from "morgan";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import http from "http";
import { initSocket } from "./src/socket/index.js";
// import { Server } from "socket.io";
// import WebSocketServer from "ws";
// import { WebSoketServer } from "ws";
import { authRoute } from "./src/routes/auth.route.js";
import { testRoute } from "./src/routes/testDatabase.route.js";
import { userRoute } from "./src/routes/user.route.js";
import { chatRoute } from "./src/routes/chat.route.js";

dotenv.config();

const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use(cookieParser());

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

// HTTP routes
app.use("/api/auth", authRoute);
app.use("/api/test", testRoute);
app.use("/api/user", userRoute);
app.use("/api/chat", chatRoute);

// Alternative root handler retained without affecting the active handler:
// app.get("/", (req, res)=> {
//   res.send("Hello from khanakhoj server");
// });

app.get("/", (req, res) => {
    res.send("Hello from khanakhoj server");
});

// Create HTTP server
const httpServer = http.createServer(app);

// Attach Socket.IO to HTTP server using the shared socket initializer.
const io = initSocket(httpServer);

/*
// Alternative direct Socket.IO setup:
// import { Server } from "socket.io";
const directIo = new Server(httpServer, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"],
        credentials: true
    }
});

directIo.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});

// export { directIo };
*/
export { io };

// Start server
httpServer.listen(5000, () => {
    console.log("Server running on port 5000");
});
