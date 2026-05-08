/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Mail,
  Phone,
  MapPin,
  Heart,
  ArrowRight,
  Send,
  Shield,
  LibraryBig,
  Apple,
  Play,
} from "lucide-react";
import { useState } from "react";
import { useAddNewsletterMutation } from "@/redux/features/newsletter/newsletterApi";
import { Link } from "react-router-dom";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [email, setEmail] = useState("");
  const [subscriptionStatus, setSubscriptionStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  const [addNewsletter] = useAddNewsletterMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      setMessage("Please enter a valid email address");
      setSubscriptionStatus("error");
      return;
    }

    setSubscriptionStatus("loading");
    setMessage("");

    try {
      const response = await addNewsletter({ email }).unwrap();
      console.log("Subscription successful:", response);

      setSubscriptionStatus("success");
      setMessage("Thank you for subscribing to our newsletter!");
      setEmail("");

      setTimeout(() => {
        setSubscriptionStatus("idle");
        setMessage("");
      }, 5000);
    } catch (error: any) {
      console.error("Subscription error:", error);
      setSubscriptionStatus("error");

      if (error.data?.message) {
        setMessage(error.data.message);
      } else if (error.status === 409) {
        setMessage("This email is already subscribed to our newsletter.");
      } else {
        setMessage("Failed to subscribe. Please try again later.");
      }
    }
  };

  // Social Media Icons Component (rounded-full)
  const SocialIcons = ({ className = "" }) => (
    <div className={`flex justify-start gap-3 ${className}`}>
      {/* Facebook */}
      <a
        href="https://facebook.com"
        target="_blank"
        rel="noopener noreferrer"
        className="p-2 hover:bg-blue-600/20 rounded-full transition-all duration-300 group"
        aria-label="Facebook"
      >
        <svg
          className="w-5 h-5 text-gray-300 group-hover:text-blue-400 transition-colors"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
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
        <svg
          className="w-5 h-5 text-gray-300 group-hover:text-pink-400 transition-colors"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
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
        <svg
          className="w-5 h-5 text-gray-300 group-hover:text-red-400 transition-colors"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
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
        <svg
          className="w-5 h-5 text-gray-300 group-hover:text-white transition-colors"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M19.589 6.686a4.793 4.793 0 0 1-3.77-4.245V2h-3.445v13.672a2.896 2.896 0 0 1-5.201 1.743l-.002-.001.002.001a2.895 2.895 0 0 1 3.183-4.51v-3.5a6.329 6.329 0 0 0-5.394 10.692 6.33 6.33 0 0 0 10.857-4.424V8.687a8.182 8.182 0 0 0 4.773 1.526V6.79a4.831 4.831 0 0 1-1.003-.104z" />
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
        <svg
          className="w-5 h-5 text-gray-300 group-hover:text-gray-200 transition-colors"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </a>
    </div>
  );

  return (
    <footer
      id="contact"
      className="bg-[#13242e] text-white pt-16 pb-8 border-t border-yellow-400/20 overflow-x-hidden"
    >
      <div className=" px-4 lg:px-8">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 mb-12">
          {/* Brand & Description */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-3 mb-4">
              <Link to="/" className="flex items-center gap-3">
                <LibraryBig className="w-8 h-8 text-yellow-400" />
                <div>
                  <h1 className="text-lg font-bold text-white tracking-tight">
                    Salvation Ministries
                    {/* GreatVictor */}
                  </h1>
                  <p className="text-xs text-yellow-400/80 font-medium">
                    Digital Library
                  </p>
                </div>
              </Link>
            </div>

            <p className="text-gray-300 leading-relaxed max-w-md">
              Dedicated to raising godly families and equipping parents with
              biblical wisdom for navigating modern challenges with faith and
              purpose.
            </p>

            <div className="pt-4">
              <p className="text-gray-400 text-sm font-medium mb-3">
                Follow our journey
              </p>
              <SocialIcons />
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-bold text-white mb-6 pb-2 border-b border-yellow-400/20 inline-block">
              Quick Links
            </h4>
            <ul className="space-y-3">
              <li>
                <a
                  href="#home"
                  className="text-gray-300 hover:text-yellow-400 transition-all duration-300 flex items-center gap-2 group"
                >
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#videos"
                  className="text-gray-300 hover:text-yellow-400 transition-all duration-300 flex items-center gap-2 group"
                >
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  Video Library
                </a>
              </li>
              <li>
                <a
                  href="#ebooks"
                  className="text-gray-300 hover:text-yellow-400 transition-all duration-300 flex items-center gap-2 group"
                >
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  Ebook Marketplace
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-300 hover:text-yellow-400 transition-all duration-300 flex items-center gap-2 group"
                >
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  About Us
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-bold text-white mb-6 pb-2 border-b border-yellow-400/20 inline-block">
              Contact Info
            </h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-yellow-400 mt-1 flex-shrink-0" />
                <div>
                  <p className="text-gray-400 text-sm">Email us at</p>
                  <a
                    href="mailto:support@salvationlibrary.org"
                    className="text-gray-300 hover:text-yellow-400 transition-colors"
                  >
                    support@salvationlibrary.org
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-yellow-400 mt-1 flex-shrink-0" />
                <div>
                  <p className="text-gray-400 text-sm">Call us</p>
                  <a
                    href="tel:+11234567890"
                    className="text-gray-300 hover:text-yellow-400 transition-colors"
                  >
                    +1 (123) 456-7890
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-yellow-400 mt-1 flex-shrink-0" />
                <div>
                  <p className="text-gray-400 text-sm">Based in</p>
                  <p className="text-gray-300">Nashville, TN</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* 🔥 NEW: App Download Section (iOS & Android) */}
        <div className="mb-12 bg-[#1b2e39]/50 rounded-2xl p-6 md:p-8 border border-gray-700 text-center">
          <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">
            Get the SMHOS <span className="text-yellow-400">E‑library App</span>
          </h3>
          <p className="text-gray-300 max-w-2xl mx-auto mb-8">
            Access thousands of faith‑based ebooks, sermons, and resources on the go.
            Download now for iOS or Android.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-5">
            {/* App Store Button (iOS) */}
            <a
              href="https://apps.apple.com/app/idXXXXXX" // 🔁 Replace with your actual App Store URL
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center justify-center gap-3 px-6 py-3 bg-gray-900 hover:bg-gray-800 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              <Apple className="w-7 h-7 text-white" />
              <div className="text-left">
                <p className="text-xs text-gray-400">Download on the</p>
                <p className="text-lg font-semibold text-white">App Store</p>
              </div>
            </a>

            {/* Google Play Button (Android) */}
            <a
              href="https://play.google.com/store/apps/details?id=com.smhos.elibrary" // 🔁 Replace with your actual Google Play URL
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center justify-center gap-3 px-6 py-3 bg-green-800/80 hover:bg-green-700 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              <Play className="w-7 h-7 text-white" />
              <div className="text-left">
                <p className="text-xs text-gray-200">Get it on</p>
                <p className="text-lg font-semibold text-white">Google Play</p>
              </div>
            </a>
          </div>
        </div>

        {/* Newsletter Section */}
        <div className="bg-[#1b2e39] rounded-2xl p-6 md:p-8 mb-8 border border-gray-700">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl font-bold text-white mb-3">
                Join Our <span className="text-yellow-400">Newsletter</span>
              </h3>
              <p className="text-gray-300">
                Get weekly faith-building resources, parenting tips, and
                exclusive content delivered straight to your inbox.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  placeholder="Your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={subscriptionStatus === "loading"}
                  className="flex-1 px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-full text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all disabled:opacity-50"
                  required
                />
                <button
                  type="submit"
                  disabled={subscriptionStatus === "loading"}
                  className="px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-full transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  {subscriptionStatus === "loading" ? (
                    <>
                      <svg
                        className="animate-spin h-4 w-4 text-gray-900"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Subscribing...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Subscribe
                    </>
                  )}
                </button>
              </div>

              {message && (
                <div
                  className={`px-4 py-2 rounded-full text-sm font-medium ${
                    subscriptionStatus === "success"
                      ? "bg-green-500/20 text-green-400 border border-green-500/30"
                      : "bg-red-500/20 text-red-400 border border-red-500/30"
                  }`}
                >
                  {message}
                </div>
              )}

              <p className="text-gray-400 text-xs">
                By subscribing, you agree to our Privacy Policy. No spam,
                unsubscribe anytime.
              </p>
            </form>
          </div>
        </div>

        {/* Divider */}
        <div className="relative py-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full h-px bg-gradient-to-r from-transparent via-yellow-400/20 to-transparent"></div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-8 border-t border-gray-700/50">
          <div className="text-center md:text-left">
            <p className="text-gray-400 text-sm">
              © {currentYear} Salvation Ministries Digital Library. All rights reserved.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4 md:gap-6 text-sm">
            <a
              href="#"
              className="text-gray-400 hover:text-yellow-400 transition-colors duration-300"
            >
              Privacy Policy
            </a>
            <a
              href="#"
              className="text-gray-400 hover:text-yellow-400 transition-colors duration-300"
            >
              Terms of Service
            </a>
            <a
              href="#"
              className="text-gray-400 hover:text-yellow-400 transition-colors duration-300"
            >
              Cookie Policy
            </a>
            <a
              href="#"
              className="text-gray-400 hover:text-yellow-400 transition-colors duration-300"
            >
              Disclaimer
            </a>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="flex flex-wrap justify-center gap-6 mt-8 pt-8 border-t border-gray-700/50">
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <Shield className="w-4 h-4 text-green-400" />
            <span>Secure Payments</span>
          </div>
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <Heart className="w-4 h-4 text-red-400" />
            <span>Faith-Based Content</span>
          </div>
        </div>
      </div>
    </footer>
  );
}