import { useGetUserQuery } from "@/redux/api/apiSlice";
import { LibraryBig, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { data: apiResponse } = useGetUserQuery();
  const user = apiResponse?.user;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close menu when clicking outside or pressing Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        isOpen &&
        !target.closest(".mobile-menu") &&
        !target.closest(".menu-button")
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.addEventListener("click", handleClickOutside);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("click", handleClickOutside);
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  // Social Icons Component (unchanged styling, just adjust hover)
  const SocialIcons = ({ className = "" }) => (
    <div className={`flex justify-center gap-3 ${className}`}>
      {/* Facebook */}
      <a
        href="https://facebook.com"
        target="_blank"
        rel="noopener noreferrer"
        className="p-2 hover:bg-blue-600/20 rounded-full transition-all duration-300 group"
        aria-label="Facebook"
      >
        <svg className="w-5 h-5 text-gray-300 group-hover:text-blue-400 transition-colors" fill="currentColor" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      </a>
      {/* Instagram */}
      <a
        href="https://instagram.com"
        target="_blank"
        rel="noopener noreferrer"
        className="p-2 hover:bg-pink-600/20 rounded-full transition-all duration-300 group"
        aria-label="Instagram"
      >
        <svg className="w-5 h-5 text-gray-300 group-hover:text-pink-400 transition-colors" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
        </svg>
      </a>
      {/* YouTube */}
      <a
        href="https://youtube.com"
        target="_blank"
        rel="noopener noreferrer"
        className="p-2 hover:bg-red-600/20 rounded-full transition-all duration-300 group"
        aria-label="YouTube"
      >
        <svg className="w-5 h-5 text-gray-300 group-hover:text-red-400 transition-colors" fill="currentColor" viewBox="0 0 24 24">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      </a>
      {/* TikTok */}
      <a
        href="https://tiktok.com"
        target="_blank"
        rel="noopener noreferrer"
        className="p-2 hover:bg-black/20 rounded-full transition-all duration-300 group"
        aria-label="TikTok"
      >
        <svg className="w-5 h-5 text-gray-300 group-hover:text-white transition-colors" fill="currentColor" viewBox="0 0 24 24">
          <path d="M19.589 6.686a4.793 4.793 0 0 1-3.77-4.245V2h-3.445v13.672a2.896 2.896 0 0 1-5.201 1.743l-.002-.001.002.001a2.895 2.896 0 0 1 3.183-4.51v-3.5a6.329 6.329 0 0 0-5.394 10.692 6.33 6.33 0 0 0 10.857-4.424V8.687a8.182 8.182 0 0 0 4.773 1.526V6.79a4.831 4.831 0 0 1-1.003-.104z" />
        </svg>
      </a>
      {/* X (Twitter) */}
      <a
        href="https://twitter.com"
        target="_blank"
        rel="noopener noreferrer"
        className="p-2 hover:bg-gray-800/20 rounded-full transition-all duration-300 group"
        aria-label="X (Twitter)"
      >
        <svg className="w-5 h-5 text-gray-300 group-hover:text-gray-200 transition-colors" fill="currentColor" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </a>
    </div>
  );

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? "bg-[#13242e] backdrop-blur-xl shadow-2xl shadow-black/30 border-b border-yellow-400/20"
            : "bg-[#1b2e39]/80 backdrop-blur-sm border-b border-yellow-400/10"
        }`}
      >
        <nav className="px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative group">
                <div className="absolute inset-0 bg-yellow-400 rounded-full blur-lg opacity-0 group-hover:opacity-50 transition-opacity duration-300 -z-10"></div>
                <LibraryBig className="w-8 h-8 text-yellow-400" />
              </div>
              <div className="hidden sm:block">
                <Link to="/">
                  <h1 className="text-lg font-bold text-white tracking-tight">
                    Salvation Ministries
                    {/* GreatVitor */}
                    <span className="block text-yellow-400 text-sm">Digital Library</span>
                  </h1>
                </Link>
              </div>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex flex-1 justify-center mx-8">
            <div className="flex gap-6 lg:gap-8 items-center">
              <NavLink to="/">Home</NavLink>
              <NavLink to="/all-books">Books</NavLink>
              <NavLink to="/about">About</NavLink>
              <NavLink to="/contact">Contact</NavLink>
            </div>
          </div>

          {/* Desktop CTA Buttons */}
          <div className="hidden lg:flex items-center gap-4 flex-shrink-0">
            {!user && (
              <Link to="/login">
                <button className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-yellow-500/30">
                  Get Started
                </button>
              </Link>
            )}
            {user?.role === "user" && (
              <Link to="/my-dashboard">
                <button className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-yellow-500/30">
                  Dashboard
                </button>
              </Link>
            )}
            {user?.role === "admin" && (
              <Link to="/dashboard">
                <button className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-yellow-500/30">
                  Admin Dashboard
                </button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setIsOpen(true)}
              className="menu-button p-2 rounded-full hover:bg-white/10 transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6 text-yellow-400" />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 z-50 transition-all duration-300 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          className={`absolute inset-0 bg-black transition-opacity duration-300 ${
            isOpen ? "opacity-70" : "opacity-0"
          }`}
          onClick={() => setIsOpen(false)}
        />

        <div
          className={`mobile-menu absolute inset-y-0 right-0 w-full max-w-sm bg-[#1b2e39] border-l border-yellow-400/20 transform transition-transform duration-300 ease-out ${
            isOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="h-full overflow-y-auto flex flex-col">
            {/* Mobile Menu Header */}
            <div className="sticky top-0 z-10 bg-[#1b2e39] border-b border-yellow-400/10 p-6 flex justify-between items-center">
              <Link to="/" onClick={() => setIsOpen(false)} className="flex items-center gap-3">
                <LibraryBig className="w-8 h-8 text-yellow-400" />
                <div>
                  <h1 className="text-lg font-bold text-white tracking-tight">Salvation Ministries</h1>
                  <p className="text-xs text-yellow-400/80 font-medium">Digital Library</p>
                </div>
              </Link>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-full hover:bg-white/10 transition-colors"
                aria-label="Close menu"
              >
                <X className="w-6 h-6 text-yellow-400" />
              </button>
            </div>

            {/* Mobile Menu Links */}
            <div className="flex-1 p-6 space-y-1">
              <MobileNavLink to="/" onClick={() => setIsOpen(false)}>Home</MobileNavLink>
              <MobileNavLink to="/all-books" onClick={() => setIsOpen(false)}>Ebooks</MobileNavLink>
              <MobileNavLink to="/about" onClick={() => setIsOpen(false)}>About</MobileNavLink>
              <MobileNavLink to="/contact" onClick={() => setIsOpen(false)}>Contact</MobileNavLink> 
            </div>

            {/* CTA Section */}
            <div className="p-6 border-t border-yellow-400/20">
              <div className="space-y-4">
                {!user && (
                  <Link to="/login" onClick={() => setIsOpen(false)}>
                    <button className="w-full py-3 bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-full transition-all duration-300">
                      Get Started
                    </button>
                  </Link>
                )}
                {user?.role === "user" && (
                  <Link to="/my-dashboard" onClick={() => setIsOpen(false)}>
                    <button className="w-full py-3 bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-full transition-all duration-300">
                      Dashboard
                    </button>
                  </Link>
                )}
                {user?.role === "admin" && (
                  <Link to="/dashboard" onClick={() => setIsOpen(false)}>
                    <button className="w-full py-3 bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-full transition-all duration-300">
                      Admin Dashboard
                    </button>
                  </Link>
                )}
                <p className="text-center text-gray-400 text-sm">Join 50,000+ families growing in faith</p>
              </div>
            </div>

            {/* Social Media */}
            <div className="p-6 border-t border-yellow-400/20">
              <p className="text-center text-gray-400 text-sm mb-4">Follow us on social media</p>
              <SocialIcons />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// Helper components for consistent link styling
const NavLink = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <Link
    to={to}
    className="text-gray-200 hover:text-yellow-400 transition-all duration-300 font-medium px-3 py-2 rounded-full hover:bg-white/5 relative group"
  >
    {children}
    <span className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-yellow-400 group-hover:w-3/4 transition-all duration-300"></span>
  </Link>
);

const MobileNavLink = ({ to, onClick, children }: { to: string; onClick: () => void; children: React.ReactNode }) => (
  <Link
    to={to}
    onClick={onClick}
    className="flex items-center gap-3 px-4 py-3 text-gray-200 hover:text-yellow-400 hover:bg-white/5 rounded-full transition-all duration-200"
  >
    <div className="w-1 h-6 bg-yellow-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
    <span className="font-medium">{children}</span>
  </Link>
);