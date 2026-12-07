
import { Navigate, Route, Routes } from "react-router-dom";

import AuthPage from "./pages/AuthPage.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Customers from "./pages/Customers.jsx";
import Orders from "./pages/Orders.jsx";
import Invoices from "./pages/Invoices.jsx";
import Payments from "./pages/Payments.jsx";
import Enquiry from "./pages/Enquiry.jsx";
import Enquiries from "./pages/Enquiries.jsx";

import ProtectedRoute from "./components/ProtectedRoute.jsx";

export default function App() {
  return (
    <Routes>
      {/* Customer Website Homepage */}
      <Route path="/" element={<Enquiry />} />
      <Route path="/enquiry" element={<Enquiry />} />

      {/* Admin Login */}
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/signup" element={<Navigate to="/login" replace />} />

      {/* Admin Dashboard */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/invoices" element={<Invoices />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/enquiries" element={<Enquiries />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
