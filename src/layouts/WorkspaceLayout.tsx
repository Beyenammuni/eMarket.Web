import { useCallback, useState } from "react";
import { Outlet } from "react-router-dom";
import WorkspaceSidebar from "./WorkspaceSidebar";
import WorkspaceHeader from "./WorkspaceHeader";

export default function WorkspaceLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  return (
    <div className="min-h-screen bg-mist text-ink lg:flex">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Menüyü kapat"
          onClick={closeSidebar}
          className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-[2px] lg:hidden"
        />
      )}
      <WorkspaceSidebar isOpen={sidebarOpen} onClose={closeSidebar} />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col bg-mist">
        <WorkspaceHeader onMenuClick={() => setSidebarOpen(true)} />
        <main className="min-w-0 flex-1 overflow-x-hidden px-4 py-5 sm:px-6 lg:px-8 lg:py-7 xl:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
