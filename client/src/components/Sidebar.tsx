import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import {
  Home,
  Package,
  ShoppingCart,
  ClipboardList,
  User,
  Phone,
  Info,
  Settings,
  Users,
  MessageSquare,
  BarChart3,
  FileText,
  X,
  Star,
  TrendingUp,
} from "lucide-react";

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export function Sidebar({ sidebarOpen, setSidebarOpen }: SidebarProps) {
  const location = useLocation();
  const { isAdmin } = useAuth();

  console.log("Sidebar: isAdmin value:", isAdmin);
  console.log("Sidebar: user from auth context:", useAuth().user);
  console.log("Sidebar: user role:", useAuth().user?.role);
  console.log("Sidebar: Should show admin navigation:", isAdmin);
  console.log("Sidebar: Should show main navigation:", !isAdmin);

  const mainNavigation = [
    { name: "Home", href: "/", icon: Home },
    { name: "Products", href: "/products", icon: Package },
    { name: "Dashboard", href: "/dashboard", icon: Info },
    { name: "Cart", href: "/cart", icon: ShoppingCart },
    { name: "Orders", href: "/orders", icon: ClipboardList },
    // { name: "Profile", href: "/profile", icon: User },
    { name: "Contact Us", href: "/contact", icon: Phone },
  ];

  const adminItems = [
    {
      title: "Dashboard",
      url: "/admin",
      icon: BarChart3,
    },
    {
      title: "Products",
      url: "/admin/products",
      icon: Package,
    },
    {
      title: "Orders",
      url: "/admin/orders",
      icon: ShoppingCart,
    },
    // {
    //   title: "Quotes",
    //   url: "/admin/quotes",
    //   icon: FileText,
    // },
    {
      title: "Customers",
      url: "/admin/customers",
      icon: Users,
    },
    {
      title: "Reviews",
      url: "/admin/reviews",
      icon: Star,
    },
    // {
    //   title: "Support",
    //   url: "/admin/support",
    //   icon: MessageSquare,
    // },
    {
      title: "Reports",
      url: "/admin/reports",
      icon: TrendingUp,
    },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-black bg-opacity-50"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Fixed positioning with proper z-index and responsive behavior */}
      <div
        className={cn(
          "fixed top-16 left-0 z-30 h-[calc(100vh-4rem)] w-64 transform bg-white shadow-lg transition-transform duration-300 ease-in-out border-r border-gray-200",
          // On mobile: slide in/out based on sidebarOpen state
          // On desktop (lg+): always visible (translate-x-0)
          "lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-full flex-col overflow-y-auto">
          {/* Mobile close button */}
          <div className="flex items-center justify-between p-4 lg:hidden border-b border-gray-200">
            <h2 className="text-lg font-semibold">Navigation</h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="rounded-md p-2 hover:bg-gray-100 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex-1 space-y-1 p-4">
            {/* Main Navigation - Show only for non-admin users */}
            {!isAdmin && (
              <div className="space-y-1">
                <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  Main
                </h3>
                {mainNavigation.map((item) => {
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={cn(
                        "group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                        isActive
                          ? "bg-blue-50 text-blue-700 border-r-2 border-blue-700"
                          : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                      )}
                    >
                      <item.icon
                        className={cn(
                          "mr-3 h-5 w-5 flex-shrink-0",
                          isActive
                            ? "text-blue-500"
                            : "text-gray-400 group-hover:text-gray-500"
                        )}
                      />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Admin Navigation - Show only for admins */}
            {isAdmin && (
              <div className="space-y-1">
                <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  Admin
                </h3>
                {adminItems.map((item) => {
                  const isActive = location.pathname === item.url;
                  return (
                    <Link
                      key={item.title}
                      to={item.url}
                      onClick={() => setSidebarOpen(false)}
                      className={cn(
                        "group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                        isActive
                          ? "bg-blue-50 text-blue-700 border-r-2 border-blue-700"
                          : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                      )}
                    >
                      <item.icon
                        className={cn(
                          "mr-3 h-5 w-5 flex-shrink-0",
                          isActive
                            ? "text-blue-500"
                            : "text-gray-400 group-hover:text-gray-500"
                        )}
                      />
                      {item.title}
                    </Link>
                  );
                })}
              </div>
            )}
          </nav>
        </div>
      </div>
    </>
  );
}
