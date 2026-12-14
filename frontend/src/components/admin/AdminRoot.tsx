import { Outlet } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";

/**
 * Wraps only the admin pages with Firebase login.
 * Public visitors never download the Firebase login code and never wait
 * for the "Initializing Application..." screen.
 */
const AdminRoot = () => (
  <AuthProvider>
    <Outlet />
  </AuthProvider>
);

export default AdminRoot;
