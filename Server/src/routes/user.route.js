import {authMiddleware} from "../middleware/auth.middleware.js";
import {getUser, getAllUsers} from "../Controller/user.controller.js";
import {Router}  from "express";


const route = Router();



route.get("/get-user", authMiddleware, getUser);
route.get("/get-all-users", authMiddleware, getAllUsers);