
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useRef } from "react";
import { Bell, AlertCircle, CheckCircle, ChevronRight, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useGetUserQuery } from "@/redux/api/apiSlice";
import { useGetCurrentUserNotificationsQuery } from "@/redux/features/notificationsApi/notificationsApi";


const NotificationBell: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { data: apiResponse } = useGetUserQuery();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const user = apiResponse?.user;

  const { data } = useGetCurrentUserNotificationsQuery(user?._id || "", {
    skip: !user?._id,
    pollingInterval: 60000,
  });

  const notifications = data?.notifications || [];
  const unreadCount = notifications.filter(
    (n: any) => n.status === "unread"
  ).length;

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
    }).format(date);
  };

  const getNotificationIcon = (type?: string, status?: string) => {
    if (status === "unread") {
      return <AlertCircle className="h-5 w-5 text-yellow-400 flex-shrink-0" />;
    }
    
    switch (type?.toLowerCase()) {
      case "success":
        return <CheckCircle className="h-5 w-5 text-green-400 flex-shrink-0" />;
      case "warning":
        return <AlertCircle className="h-5 w-5 text-yellow-400 flex-shrink-0" />;
      case "error":
        return <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0" />;
      default:
        return <Bell className="h-5 w-5 text-blue-400 flex-shrink-0" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 hover:bg-white/10 rounded-[6px] shadow-md transition-all duration-300 group"
        aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}
      >
        <Bell className="h-5 w-5 text-gray-300 group-hover:text-yellow-400 transition-colors" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-lg shadow-red-500/20">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-96 bg-gradient-to-b from-gray-900 to-gray-800 backdrop-blur-xl border border-gray-700/50 rounded-2xl shadow-2xl z-50 overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b border-gray-700/50 bg-gray-900/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-500/10 rounded-lg">
                  <Bell className="h-5 w-5 text-yellow-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">Notifications</h3>
                  {unreadCount > 0 && (
                    <p className="text-sm text-yellow-400 font-medium">
                      {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                aria-label="Close notifications"
              >
                <X className="h-4 w-4 text-gray-400" />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
            {notifications.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-20 h-20 mx-auto mb-4 bg-white/5 rounded-full flex items-center justify-center">
                  <Bell className="h-10 w-10 text-gray-500" />
                </div>
                <p className="text-gray-400 font-medium mb-1">No notifications yet</p>
                <p className="text-gray-500 text-sm">We'll notify you when something arrives</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-700/50">
                {notifications.slice(0, 8).map((notification: any) => (
                  <div
                    key={notification._id}
                    className={`p-4 hover:bg-white/5 transition-colors cursor-pointer ${
                      notification.status === "unread" 
                        ? "bg-yellow-500/5 border-l-4 border-l-yellow-500" 
                        : ""
                    }`}
                    onClick={() => {
                      // Handle notification click
                      setIsOpen(false);
                    }}
                  >
                    <div className="flex items-start gap-4">
                      <div className="mt-0.5">
                        {getNotificationIcon(notification.type, notification.status)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-semibold text-white text-sm">
                            {notification.title}
                          </h4>
                          <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
                            {formatDate(notification.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-400 mb-2 line-clamp-2">
                          {notification.message}
                        </p>
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center gap-2">
                            {notification.status === "unread" && (
                              <span className="px-2 py-0.5 bg-yellow-500/10 text-yellow-400 text-xs font-medium rounded-full">
                                New
                              </span>
                            )}
                            {notification.type && (
                              <span className="px-2 py-0.5 bg-white/5 text-gray-400 text-xs font-medium rounded-full">
                                {notification.type}
                              </span>
                            )}
                          </div>
                          {notification.status === "unread" && (
                            <button className="text-xs text-yellow-400 hover:text-yellow-300 font-medium flex items-center gap-1">
                              Mark as read
                              <ChevronRight className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="p-4 border-t border-gray-700/50 bg-gray-900/50">
              <Link
                to="/notifications"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-white/5 hover:bg-white/10 border border-gray-700/50 hover:border-yellow-400/30 text-white font-medium rounded-lg transition-all duration-300"
              >
                <span>View all notifications</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          {/* No notifications footer */}
          {notifications.length === 0 && (
            <div className="p-4 border-t border-gray-700/50 bg-gray-900/50">
              <Link
                to="/settings"
                onClick={() => setIsOpen(false)}
                className="text-sm text-gray-400 hover:text-yellow-400 transition-colors text-center block"
              >
                Adjust notification settings
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Custom Scrollbar Styles */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  );
};

export default NotificationBell;