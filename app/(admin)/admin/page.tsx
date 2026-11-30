import { Metadata } from "next";
import AdminDashboardClient from "./AdminDashboardClient";

export const metadata: Metadata = {
  title: "Admin Dashboard — Apex Motors",
  description: "Manage inventory, inquiries, and showroom settings.",
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
