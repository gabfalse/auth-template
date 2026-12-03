import { Navigate, Route, Routes } from "react-router-dom";

import AuthRoute from "./AuthRoute";
import PublicRoute from "./PublicRoute";

import { NotFound, Unauthorized } from "./FallbackRoute";

import Home from "../Pages/Public/Home";
import Login from "../Pages/Auth/Login";
import Register from "../Pages/Auth/Register";
import VerifyEmail from "../Pages/Auth/VerifyEmail";
import UserDashboard from "../Pages/Dashboard/UserDashboard";

export default function AppRouter() {
  return (
    <Routes>
      {/* PUBLIC HOME */}
      <Route path="/" element={<Home />} />

      {/* GUEST ROUTES */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
      </Route>

      {/* AUTHENTICATED ROUTES */}
      <Route element={<AuthRoute />}>
        <Route path="/dashboard" element={<UserDashboard />} />
      </Route>

      {/* FALLBACK */}
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
