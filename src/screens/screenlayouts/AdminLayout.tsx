import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Menu,
  X,
  Settings,
  User,
  UserCircle,
  LayoutDashboardIcon,
  BookCheck,
  HelpCircleIcon,
  MessagesSquare,
  GlobeLockIcon,
  MegaphoneIcon,
  RouteIcon,
  BellDotIcon,
  Trash2Icon,
  LucideBanknote,
  LogOut,
  AlertCircle,
  LibraryBig,
  Calendar,
  User2Icon,
} from "lucide-react";
import { Link, useLocation, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store/store";
import { useLogoutMutation } from "@/redux/api/apiSlice";
import { clearCredentials } from "@/redux/features/auth/authSlice";
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from "@radix-ui/react-dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

interface LayoutProps {
  children?: React.ReactNode;
}

export default function AdminLayout({ children }: LayoutProps) {
  const { user } = useSelector((state: RootState) => state.auth);
  const [logout] = useLogoutMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { icon: LayoutDashboardIcon, label: "Dashboard", href: "/dashboard" },
    { icon: UserCircle, label: "Accounts", href: "/dashboard/manage-users" },
    { icon: RouteIcon, label: "Digital Books", href: "/dashboard/manage-book" },
    { icon: RouteIcon, label: "Physical Store", href: "/dashboard/physical-inventory" },
    { icon: BookCheck, label: "Contact Us", href: "/dashboard/manage-messages" },
    { icon: HelpCircleIcon, label: "FAQ", href: "/dashboard/manage-faqs" },
    { icon: Calendar, label: "Slider", href: "/dashboard/slider-manager" },
    { icon: User2Icon, label: "Author", href: "/dashboard/author-manager" },
    { icon: MegaphoneIcon, label: "Purchase", href: "/dashboard/manage-order" },
    { icon: LucideBanknote, label: "Currency", href: "/dashboard/manage-currencies" },
    { icon: BellDotIcon, label: "Newsletter", href: "/dashboard/manage-newsletter" },
    { icon: MessagesSquare, label: "Feedbacks", href: "/dashboard/feedbacks" },
    { icon: GlobeLockIcon, label: "Privacy", href: "/dashboard/manage-piracy" },
    { icon: Trash2Icon, label: "Deleted Accounts", href: "/dashboard/deleted-accounts" },
    { icon: Settings, label: "Profile", href: "/dashboard/profile" },
  ];




  const handleLogout = async () => {
    try {
      await logout().unwrap();
      dispatch(clearCredentials());
      navigate("/login");
    } catch (err) {
      console.error("Failed to log out:", err);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-[#1b2e39] text-white">
      {/* Top Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-[#13242e] backdrop-blur-xl border-b border-gray-700/50">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Mobile Menu Button & Logo */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-full hover:bg-white/10 md:hidden transition-colors"
                aria-label="Toggle menu"
              >
                <Menu className="w-5 h-5 text-yellow-400" />
              </button>
              <Link to="/" className="flex items-center gap-3 group">
                <div className="w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center shadow-lg shadow-yellow-500/25">
                  <LibraryBig className="w-4 h-4 text-gray-900" />
                </div>
                <div className="hidden sm:block">
                  <span className="text-sm font-bold text-white tracking-tight">
                    {/* Salvation Ministries */}
                    GreatVictor
                  </span>
                  <span className="text-xs text-yellow-400 block -mt-1">
                    Digital Library Admin
                  </span>
                </div>
              </Link>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center gap-3">
              {/* Notifications & Help - Hidden on mobile */}
              <button className="p-2 hover:bg-white/10 rounded-full hidden sm:inline-flex transition-colors">
                <BellDotIcon className="w-5 h-5 text-gray-300" />
              </button>
              <button className="p-2 hover:bg-white/10 rounded-full hidden sm:inline-flex transition-colors">
                <AlertCircle className="w-5 h-5 text-gray-300" />
              </button>

              {/* User Dropdown */}
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <div className="flex items-center gap-3 cursor-pointer hover:bg-white/10 p-2 rounded-full transition-colors">
                      <div className="text-right hidden sm:block">
                        <p className="text-sm font-medium text-white">
                          {user?.user?.name}
                        </p>
                        <p className="text-xs text-gray-400">Admin Panel</p>
                      </div>
                      <div className="relative">
                        <Avatar className="h-9 w-9 border-2 border-yellow-500/30">
                          <AvatarImage
                            src={user?.user?.avatar?.url || "/placeholder.svg"}
                            alt="Profile"
                            className="object-cover"
                          />
                          <AvatarFallback className="bg-yellow-500/20 text-yellow-400">
                            {user?.user?.name?.charAt(0) || "A"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-[#13242e] rounded-full"></div>
                      </div>
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-56 bg-[#13242e] backdrop-blur-sm border border-gray-700 rounded-xl shadow-xl text-white"
                  >
                    <div className="px-3 py-2 border-b border-gray-700">
                      <p className="text-sm font-medium">{user?.user?.name}</p>
                      <p className="text-xs text-gray-400 truncate">
                        {user?.user?.email}
                      </p>
                    </div>
                    <Link to="/dashboard/profile">
                      <DropdownMenuItem className="cursor-pointer hover:bg-yellow-500/10 focus:bg-yellow-500/10 rounded-lg m-1">
                        <Settings className="w-4 h-4 mr-2 text-yellow-400" />
                        Settings
                      </DropdownMenuItem>
                    </Link>
                    <Link to="/profile">
                      <DropdownMenuItem className="cursor-pointer hover:bg-yellow-500/10 focus:bg-yellow-500/10 rounded-lg m-1">
                        <User className="w-4 h-4 mr-2 text-yellow-400" />
                        Profile
                      </DropdownMenuItem>
                    </Link>
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="cursor-pointer text-red-400 hover:bg-red-500/10 focus:bg-red-500/10 rounded-lg m-1"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link to="/login">
                  <Button
                    variant="ghost"
                    className="text-white hover:bg-white/10 rounded-full"
                  >
                    Login/Signup
                  </Button>
                </Link>
              )}
            </div>
          </div>

        </div>
      </nav>

      <div className="flex flex-col md:flex-row">
        {/* Sidebar */}
        <aside
          className={`
          fixed md:sticky md:top-16 inset-y-0 left-0 z-40 w-full md:w-72 bg-[#13242e] border-r border-gray-700/50
          transform transition-transform duration-300 ease-in-out md:transform-none md:translate-x-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          h-[calc(100vh-4rem)] md:h-[calc(100vh-4rem)] overflow-y-auto
        `}
        >
          <div className="h-full flex flex-col mt-8 md:mt-0">

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1">
              <div className="pt-11" />
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <div
                      className={`flex items-center gap-3 w-full px-4 py-2.5 rounded-lg transition-all duration-200 ${isActive
                          ? "bg-yellow-500/20 text-yellow-400 border-l-4 border-yellow-500"
                          : "text-gray-300 hover:bg-white/5 hover:text-white"
                        }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-sm font-medium">{item.label}</span>
                    </div>
                  </Link>
                );
              })}
            </nav>

            {/* Admin Stats */}
            <div className="p-4 md:p-6 border-t border-gray-700/50">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Admin Level</span>
                  <span className="font-medium text-yellow-400">Super Admin</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Last Login</span>
                  <span className="font-medium text-white">Today</span>
                </div>
              </div>
            </div>

            {/* Mobile Close Button */}
            <button
              onClick={() => setSidebarOpen(false)}
              className="mt-4 mb-6 md:hidden p-3 mx-4 border border-gray-700 hover:bg-white/10 rounded-full flex items-center justify-center gap-2 transition-colors"
            >
              <X className="w-5 h-5" />
              Close Menu
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-h-[calc(100vh-4rem)] p-4 md:p-6 lg:p-8">
          <div className="bg-transparent rounded-2xl min-h-[400px]">
            <Outlet />
            {children}
          </div>
        </main>
      </div>

      {/* Backdrop for sidebar on mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 md:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}