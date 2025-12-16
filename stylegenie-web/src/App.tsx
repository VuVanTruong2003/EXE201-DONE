// src/App.tsx
import { GoogleOAuthProvider } from "@react-oauth/google";
import { Routes, Route } from "react-router-dom";
import Nav from "./components/Nav";
import TryOn from "./pages/TryOn";
import SkinTone from "./pages/SkinTone";
import Affiliate from "./pages/Affiliate";
import Admin from "./pages/Admin";
import Register from "./pages/Register";
import AdminHome from "./pages/AdminHome";
import StaffHome from "./pages/StaffHome";
import UserHome from "./pages/UserHome";
import LoginPage from "./pages/LoginPage.tsx";
import HomePage from "./pages/HomePage.tsx";
import ForgotPasswordPage from "./pages/ForgotPasswordPage.tsx";

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function App() {
    return (
        <GoogleOAuthProvider clientId={clientId}>
            <div style={{ maxWidth: 1000, margin: "0 auto" }}>
                <Nav />
                <Routes>
                    <Route path="/tryon" element={<TryOn />} />
                    <Route path="/skin" element={<SkinTone />} />
                    <Route path="/affiliate" element={<Affiliate />} />
                    <Route path="/admin" element={<Admin />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/admin-home" element={<AdminHome />} />
                    <Route path="/staff-home" element={<StaffHome />} />
                    <Route path="/user-home" element={<UserHome />} />
                    <Route path="/" element={<HomePage/>} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                </Routes>
            </div>
        </GoogleOAuthProvider>
    );
}
