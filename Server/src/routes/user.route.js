import {authMiddleware} from "../middleware/auth.middleware.js";
import {searchUsers,UpdateUserProfile} from "../Controller/user.controller.js";
import {Router}  from "express";


const userRoute = Router();
userRoute.use(authMiddleware);
userRoute.get("/search", searchUsers);
userRoute.put("/update-profile", UpdateUserProfile);





// route.get("/get-user", authMiddleware, getUser);
// route.get("/get-all-users", authMiddleware, getAllUsers);



export { userRoute };