import { useState } from "react"
import { Outlet } from "react-router-dom"
import { Header } from "./Header"
import { Sidebar } from "./Sidebar"
import { ChatWidget } from "./ChatWidget"
import { useAuth } from "@/contexts/AuthContext"

export function Layout() {
  console.log('Layout: Component rendering');
  const { isAdmin } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  console.log('Layout: isAdmin value:', isAdmin);

  return (
    <div className="min-h-screen bg-background">
      {console.log('Layout: Rendering layout structure')}
      <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <div className="flex">
        <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        {/* Add proper margin for desktop to account for sidebar width */}
        <main className="flex-1 p-6 lg:ml-64 transition-all duration-300 ease-in-out">
          {console.log('Layout: About to render Outlet')}
          <Outlet />
          {console.log('Layout: Outlet rendered')}
        </main>
      </div>
      <ChatWidget />
    </div>
  )
}