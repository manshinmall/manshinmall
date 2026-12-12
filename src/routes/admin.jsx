import { useState } from "react";
import { Outlet, createFileRoute } from "@tanstack/react-router";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminGuard from "@/components/admin/AdminGuard";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "관리자 | 만신몰" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLayout,
});

function AdminLayout() {
  const [open, setOpen] = useState(false);

  return (
    <AdminGuard>
      <div className="min-h-screen bg-[#F7F8FA] font-body text-ink">
        <AdminSidebar open={open} onClose={() => setOpen(false)} />
        <div className="lg:pl-[236px]">
          <AdminHeader onMenu={() => setOpen(true)} />
          <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </main>
        </div>
      </div>
    </AdminGuard>
  );
}