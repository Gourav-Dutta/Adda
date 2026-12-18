import * as chatController from "../Controller/chat.controller.js";
import Router from "express";
import {authMiddleware} from "../middleware/auth.middleware.js";



const chatRoute = Router();
chatRoute.use(authMiddleware);
chatRoute.post("/open-chat", chatController.openChat);
chatRoute.get("/chats/:chatId/messages", chatController.getMessages);
chatRoute.get("/chats", chatController.listChats);




export { chatRoute };