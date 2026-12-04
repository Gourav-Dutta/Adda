import {createBrowserRouter, RouterProvider} from "react-router-dom";
import Dashboard from "./views/Dashboard";
import SignUpPage from "./views/Signup";
import VerifyOtpPage from "./views/VerifyOtpPage";
import LoginPage from "./views/LoginPage";
import UserPage from "./views/UserPage";
import TestSocket from "./views/TestConnection";



const router = createBrowserRouter([
    {
        path: "/",
        element: <Dashboard/>
    },
    {
        path: "/signup",
        element: <SignUpPage/>
    },
    {
        path: "/verify-otp",
        element: <VerifyOtpPage/>
    },
    {
        path: "/login",
        element: <LoginPage/>
    },
    {
        path: "/my-page",
        element: <UserPage/>
    },
    {
        path: "/test-socket",
        element: <TestSocket/>
    }
])


export default router;