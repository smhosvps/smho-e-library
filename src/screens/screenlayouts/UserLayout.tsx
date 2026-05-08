import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Menu,
  X,
  Settings,
  LayoutDashboardIcon,
  GiftIcon,
  TicketCheck,
  Gift,
  Mail,
  Phone,
  Shield,
  LibraryBig,
  BellDotIcon,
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

export default function UserLayout({ children }: LayoutProps) {
  const { user: userData } = useSelector((state: RootState) => state.auth);
  const [logout] = useLogoutMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = userData?.user;
  const location = useLocation();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const navItems = [
    { icon: LayoutDashboardIcon, label: "My Library", href: "/my-dashboard" },
    { icon: GiftIcon, label: "My Wallet", href: "/my-dashboard/my-wallet" },
    { icon: TicketCheck, label: "Favorites", href: "/my-dashboard/favorites" },
    {
      icon: BellDotIcon,
      label: "Notifications",
      href: "/my-dashboard/notifications",
    },
    { icon: Gift, label: "Currency", href: "/my-dashboard/currency" },
    { icon: Settings, label: "Profile", href: "/my-dashboard/profile" },
  ];

  const getUserInitials = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName.charAt(0)}${user.lastName.charAt(
        0
      )}`.toUpperCase();
    }
    if (user?.firstName) {
      return user.firstName.charAt(0).toUpperCase();
    }
    if (user?.email) {
      return user.email.charAt(0).toUpperCase();
    }
    return "U";
  };

  const getMemberSince = () => {
    if (user?.createdAt) {
      return new Date(user.createdAt).getFullYear();
    }
    return "2024";
  };

  const handleLogout = async () => {
    try {
      await logout().unwrap();
      dispatch(clearCredentials());
      navigate("/");
      window.location.reload();
    } catch (err) {
      console.error("Failed to log out:", err);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate("/");
    }
  }, [user, navigate]);

  // Prevent body scroll when mobile sidebar is open
  useEffect(() => {
    if (mobileSidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [mobileSidebarOpen]);

  if (!user) return null;

  return (
    <div className="flex h-screen bg-[#1b2e39] text-white">
      {/* Desktop Sidebar - only visible on screens >= 1200px */}
      <aside className="hidden min-[1200px]:flex flex-col bg-[#13242e] w-72 h-full shadow-xl border-r border-gray-700">
        {/* Logo Section */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <Link to="/" className="flex items-center gap-3">
            <LibraryBig className="w-8 h-8 text-yellow-400" />
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">
                {/* GreatVictor */}
                 Salvation Ministries
              </h1>
              <p className="text-xs text-yellow-400/80 font-medium">
                Digital Library
              </p>
            </div>
          </Link>
        </div>

        {/* User Profile Card */}
        <div className="mt-8 px-6">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              {user?.avatar?.url ? (
                <img
                  src={user.avatar.url}
                  alt={`${user.firstName || ""} ${user.lastName || ""}`}
                  className="w-20 h-20 rounded-full border-2 border-yellow-400 object-cover"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center text-xl font-bold text-gray-900">
                  {getUserInitials()}
                </div>
              )}
              <div className="absolute -inset-1 bg-yellow-400/20 rounded-full blur-xl -z-10"></div>
            </div>
            <div className="text-center">
              <h2 className="text-lg font-bold text-white">
                {user?.firstName || ""} {user?.lastName || ""}
              </h2>
              <p className="text-sm text-gray-400 truncate max-w-[200px]">
                {user?.email || ""}
              </p>
              <div className="flex items-center justify-center gap-2 mt-1">
                <Shield className="w-3 h-3 text-green-400" />
                <span className="text-xs text-gray-400">
                  {user?.isVerified ? "Verified" : "Not Verified"} • Member
                  since {getMemberSince()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* User Contact Info */}
        <div className="mt-6 space-y-3 px-6">
          <div className="flex items-center gap-3 text-sm">
            <Mail className="w-4 h-4 text-gray-400" />
            <span className="text-gray-300 truncate">{user?.email || ""}</span>
          </div>
          {user?.phoneNumber && (
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-4 h-4 text-gray-400" />
              <span className="text-gray-300">{user.phoneNumber}</span>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 mt-8 px-4 overflow-y-auto">
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link to={item.href}>
                  <Button
                    variant="ghost"
                    className={`w-full justify-start rounded-full ${
                      location.pathname === item.href
                        ? "bg-yellow-500 text-gray-900 hover:bg-yellow-600"
                        : "text-gray-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <item.icon className="mr-2 h-4 w-4" />
                    {item.label}
                  </Button>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-[#13242e] shadow-md border-b border-gray-700">
          <div className="py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
            <div className="flex items-center gap-3">
              {/* Hamburger Menu Button - visible only below 1200px */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileSidebarOpen(true)}
                className="min-[1200px]:hidden text-gray-400 hover:text-white hover:bg-white/10 rounded-full"
              >
                <Menu className="h-6 w-6" />
              </Button>
              <h1 className="text-lg font-semibold text-white">
                {navItems.find((item) => item.href === location.pathname)
                  ?.label || "Dashboard"}
              </h1>
            </div>
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <div className="flex items-center cursor-pointer hover:bg-white/10 rounded-full px-3 py-2 transition-colors gap-2">
                    <span className="text-gray-300 hidden sm:inline">
                      {user?.firstName || ""} {user?.lastName || ""}
                    </span>
                    <Avatar className="h-8 w-8 border-2 border-yellow-400">
                      {user?.avatar?.url ? (
                        <AvatarImage src={user.avatar.url} alt="Profile" />
                      ) : (
                        <AvatarFallback className="bg-yellow-500 text-gray-900">
                          {getUserInitials()}
                        </AvatarFallback>
                      )}
                    </Avatar>
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-[200px] bg-[#13242e] border-gray-700 text-white"
                >
                  <Link to="/my-dashboard/profile">
                    <DropdownMenuItem className="text-gray-300 hover:text-white hover:bg-white/10 cursor-pointer rounded-full">
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="text-gray-300 hover:text-white hover:bg-white/10 cursor-pointer rounded-full"
                  >
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/sign-in">
                <Button
                  variant="ghost"
                  className="text-gray-300 hover:text-white hover:bg-white/10 rounded-full"
                >
                  Login/Signup
                </Button>
              </Link>
            )}
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-[#1b2e39]">
          <div className="mx-auto py-6 px-4 sm:px-6 lg:px-8">
            <Outlet />
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Sidebar (Drawer) - visible only below 1200px */}
      {/* Overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 min-[1200px]:hidden transition-opacity duration-300"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 left-0 h-full w-72 bg-[#13242e] shadow-2xl z-50 transform transition-transform duration-300 ease-in-out min-[1200px]:hidden flex flex-col ${
          mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Drawer Header with Close Button */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700 flex-shrink-0">
          <Link to="/" className="flex items-center gap-3" onClick={() => setMobileSidebarOpen(false)}>
            <LibraryBig className="w-8 h-8 text-yellow-400" />
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">
                GreatVictor
              </h1>
              <p className="text-xs text-yellow-400/80 font-medium">
                Digital Library
              </p>
            </div>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileSidebarOpen(false)}
            className="text-gray-400 hover:text-white hover:bg-white/10 rounded-full"
          >
            <X className="h-6 w-6" />
          </Button>
        </div>

        {/* Scrollable content area */}
        <div className="flex-1 overflow-y-auto">
          {/* User Profile Card (simplified for mobile) */}
          <div className="mt-8 px-6">
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                {user?.avatar?.url ? (
                  <img
                    src={user.avatar.url}
                    alt={`${user.firstName || ""} ${user.lastName || ""}`}
                    className="w-20 h-20 rounded-full border-2 border-yellow-400 object-cover"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center text-xl font-bold text-gray-900">
                    {getUserInitials()}
                  </div>
                )}
                <div className="absolute -inset-1 bg-yellow-400/20 rounded-full blur-xl -z-10"></div>
              </div>
              <div className="text-center">
                <h2 className="text-lg font-bold text-white">
                  {user?.firstName || ""} {user?.lastName || ""}
                </h2>
                <p className="text-sm text-gray-400 truncate max-w-[200px]">
                  {user?.email || ""}
                </p>
                <div className="flex items-center justify-center gap-2 mt-1">
                  <Shield className="w-3 h-3 text-green-400" />
                  <span className="text-xs text-gray-400">
                    {user?.isVerified ? "Verified" : "Not Verified"} • Member
                    since {getMemberSince()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* User Contact Info (mobile) */}
          <div className="mt-6 space-y-3 px-6">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-gray-400" />
              <span className="text-gray-300 truncate">{user?.email || ""}</span>
            </div>
            {user?.phoneNumber && (
              <div className="flex items-center gap-3 text-sm">
                <Phone className="w-4 h-4 text-gray-400" />
                <span className="text-gray-300">{user.phoneNumber}</span>
              </div>
            )}
          </div>

          {/* Navigation (mobile) - scrollable */}
          <nav className="mt-8 px-4 pb-6">
            <ul className="space-y-2">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    onClick={() => setMobileSidebarOpen(false)}
                  >
                    <Button
                      variant="ghost"
                      className={`w-full justify-start rounded-full ${
                        location.pathname === item.href
                          ? "bg-yellow-500 text-gray-900 hover:bg-yellow-600"
                          : "text-gray-300 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      {item.label}
                    </Button>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </div>
  );
}