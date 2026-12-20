import { useCallback, useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function DashboardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const closeSidebar = useCallback(() => setIsSidebarOpen(false), []);

  return (
    <div className="pazora-enterprise-shell min-h-screen bg-[#F5F7F8] text-slate-800 selection:bg-emerald-100 selection:text-emerald-950 lg:flex">
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Menüyü kapat"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-slate-950/55 backdrop-blur-[3px] lg:hidden"
        />
      )}
      <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col bg-[#F7F9FA]">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="pazora-enterprise-main min-w-0 flex-1 overflow-x-hidden px-4 py-5 sm:px-6 lg:px-8 lg:py-8 xl:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
