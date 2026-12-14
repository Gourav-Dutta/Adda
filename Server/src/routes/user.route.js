import {authMiddleware} from "../middleware/auth.middleware.js";
<<<<<<< HEAD
import {getUser, getAllUsers} from "../Controller/user.controller.js";
import {Router}  from "express";


const route = Router();



route.get("/get-user", authMiddleware, getUser);
route.get("/get-all-users", authMiddleware, getAllUsers);
=======
import {searchUsers} from "../Controller/user.controller.js";
import {Router}  from "express";


const userRoute = Router();
userRoute.use(authMiddleware);
userRoute.get("/search", searchUsers);





// route.get("/get-user", authMiddleware, getUser);
// route.get("/get-all-users", authMiddleware, getAllUsers);



export { userRoute };
>>>>>>> server
