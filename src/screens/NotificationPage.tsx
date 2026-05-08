/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useRef, useEffect } from "react";
import {
  Trash2,
  CheckCircle,
  Circle,
  Bell,
  MoreVertical,
  Eye,
  RefreshCw,
  X,
  AlertCircle,
  Check,
  Loader2,
} from "lucide-react";


import { useGetUserQuery } from "@/redux/api/apiSlice";
import {
  useDeleteBulkNotificationsMutation,
  useDeleteNotificationMutation,
  useGetCurrentUserNotificationsQuery,
  useUpdateNotificationMutation,
} from "@/redux/features/notificationsApi/notificationsApi";

// Shadcn components
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const NotificationPage: React.FC = () => {
  const { data: apiResponse } = useGetUserQuery();
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>(
    []
  );
  const [showMenu, setShowMenu] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    type: "success" as "success" | "error",
  });
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const menuRef = useRef<HTMLDivElement>(null);

  const user = apiResponse?.user;

  const {
    data: notificationsData,
    isLoading,
    isError,
    refetch,
  } = useGetCurrentUserNotificationsQuery(user?._id || "", {
    skip: !user?._id,
  });

  const [updateNotification] = useUpdateNotificationMutation();
  const [deleteNotification] = useDeleteNotificationMutation();
  const [deleteBulkNotifications] = useDeleteBulkNotificationsMutation();

  const notifications = notificationsData?.notifications || [];

  const filteredNotifications = notifications.filter((notification: any) => {
    if (filter === "all") return true;
    if (filter === "unread") return notification.status === "unread";
    if (filter === "read") return notification.status === "read";
    return true;
  });

  const handleNotificationSelect = (id: string) => {
    setSelectedNotifications((prev) =>
      prev.includes(id)
        ? prev.filter((notificationId) => notificationId !== id)
        : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedNotifications.length === filteredNotifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(filteredNotifications.map((n: any) => n._id));
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await updateNotification(id).unwrap();
      setSnackbar({
        open: true,
        message: "Notification marked as read",
        type: "success",
      });
      refetch();
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Failed to mark as read",
        type: "error",
      });
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const unreadNotifications = filteredNotifications.filter(
        (n: any) => n.status === "unread"
      );
      for (const notification of unreadNotifications) {
        await updateNotification(notification._id);
      }
      setSnackbar({
        open: true,
        message: "All notifications marked as read",
        type: "success",
      });
      refetch();
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Failed to mark all as read",
        type: "error",
      });
    }
  };

  const handleDeleteNotification = async (id: string) => {
    try {
      await deleteNotification(id).unwrap();
      setSelectedNotifications((prev) =>
        prev.filter((notificationId) => notificationId !== id)
      );
      setSnackbar({
        open: true,
        message: "Notification deleted",
        type: "success",
      });
      refetch();
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Failed to delete notification",
        type: "error",
      });
    }
  };

  const handleBulkDelete = async () => {
    if (selectedNotifications.length === 0) return;
    try {
      await deleteBulkNotifications({ ids: selectedNotifications }).unwrap();
      setSelectedNotifications([]);
      setSnackbar({
        open: true,
        message: `${selectedNotifications.length} notifications deleted`,
        type: "success",
      });
      refetch();
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Failed to delete notifications",
        type: "error",
      });
    }
  };

  const handleDeleteAll = async () => {
    if (notifications.length === 0) return;
    try {
      await deleteBulkNotifications({ ids: notifications.map((n: any) => n._id) }).unwrap();
      setSelectedNotifications([]);
      setSnackbar({
        open: true,
        message: "All notifications deleted",
        type: "success",
      });
      refetch();
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Failed to delete all notifications",
        type: "error",
      });
    }
  };

  const unreadCount = notifications.filter((n: any) => n.status === "unread").length;
  const filteredUnreadCount = filteredNotifications.filter((n: any) => n.status === "unread").length;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Auto-close snackbar after 4 seconds
  useEffect(() => {
    if (snackbar.open) {
      const timer = setTimeout(() => {
        setSnackbar({ ...snackbar, open: false });
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [snackbar]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-yellow-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading notifications...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
        <Card className="max-w-md w-full bg-[#13242e] border-gray-700">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Failed to load notifications</h2>
            <p className="text-gray-400 mb-6">Please check your connection and try again.</p>
            <Button onClick={() => refetch()} className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full">
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1b2e39]">
      <div className="container mx-auto px-0 py-8 lg:px-6">
        <div className="max-w-6xl">
          {/* Stats Card */}
          <Card className="bg-[#13242e] border-gray-700 rounded-xl mb-6">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="relative">
                   
                    {unreadCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-white">Notification Center</h1>
                    <p className="text-gray-400">
                      {notifications.length} total • {unreadCount} unread • {filteredNotifications.length} showing
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Filter buttons */}
                  <div className="flex items-center gap-2 bg-gray-800/30 border border-gray-700 rounded-full p-1">
                    <button
                      onClick={() => setFilter("all")}
                      className={`px-4 py-1.5 text-sm font-medium rounded-full transition-colors ${
                        filter === "all"
                          ? "bg-yellow-500 text-gray-900"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setFilter("unread")}
                      className={`px-4 py-1.5 text-sm font-medium rounded-full transition-colors ${
                        filter === "unread"
                          ? "bg-yellow-500 text-gray-900"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      Unread ({unreadCount})
                    </button>
                    <button
                      onClick={() => setFilter("read")}
                      className={`px-4 py-1.5 text-sm font-medium rounded-full transition-colors ${
                        filter === "read"
                          ? "bg-yellow-500 text-gray-900"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      Read
                    </button>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-2">
                    {selectedNotifications.length > 0 && (
                      <Button
                        onClick={handleBulkDelete}
                        className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-full"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete ({selectedNotifications.length})
                      </Button>
                    )}

                    <Button
                      onClick={handleMarkAllAsRead}
                      disabled={filteredUnreadCount === 0}
                      className={
                        filteredUnreadCount === 0
                          ? "bg-gray-700 text-gray-500 cursor-not-allowed rounded-full"
                          : "bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full"
                      }
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      Mark All as Read
                    </Button>

                    {/* Menu button */}
                    <div className="relative" ref={menuRef}>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setShowMenu(!showMenu)}
                        className="border-gray-700 rounded-full h-9 w-9"
                      >
                        <MoreVertical className="h-4 w-4 text-gray-400" />
                      </Button>

                      {showMenu && (
                        <div className="absolute right-0 mt-2 w-56 bg-[#13242e] rounded-xl shadow-lg border border-gray-700 z-10">
                          <div className="p-2">
                            <div className="text-xs font-medium text-gray-400 px-3 py-2">Quick Actions</div>
                            <button
                              onClick={() => {
                                handleSelectAll();
                                setShowMenu(false);
                              }}
                              disabled={filteredNotifications.length === 0}
                              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left ${
                                filteredNotifications.length === 0
                                  ? "text-gray-500 cursor-not-allowed"
                                  : "text-gray-300 hover:bg-white/5"
                              }`}
                            >
                              <Check className="h-4 w-4" />
                              Select All Showing
                            </button>
                            <button
                              onClick={() => {
                                setSelectedNotifications([]);
                                setShowMenu(false);
                              }}
                              disabled={selectedNotifications.length === 0}
                              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left ${
                                selectedNotifications.length === 0
                                  ? "text-gray-500 cursor-not-allowed"
                                  : "text-gray-300 hover:bg-white/5"
                              }`}
                            >
                              <X className="h-4 w-4" />
                              Clear Selection
                            </button>
                            <div className="border-t border-gray-700 my-2" />
                            <button
                              onClick={() => {
                                handleMarkAllAsRead();
                                setShowMenu(false);
                              }}
                              disabled={filteredUnreadCount === 0}
                              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left ${
                                filteredUnreadCount === 0
                                  ? "text-gray-500 cursor-not-allowed"
                                  : "text-gray-300 hover:bg-white/5"
                              }`}
                            >
                              <Eye className="h-4 w-4" />
                              Mark All as Read
                            </button>
                            <div className="border-t border-gray-700 my-2" />
                            <button
                              onClick={() => {
                                handleDeleteAll();
                                setShowMenu(false);
                              }}
                              disabled={notifications.length === 0}
                              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left text-red-400 hover:bg-red-500/10"
                            >
                              <Trash2 className="h-4 w-4" />
                              Delete All Notifications
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bulk selection controls */}
              {filteredNotifications.length > 0 && (
                <div className="mt-4 p-4 bg-gray-800/30 rounded-xl border border-gray-700">
                  <div className="flex items-center gap-4 flex-wrap">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedNotifications.length === filteredNotifications.length}
                        onChange={handleSelectAll}
                        className="h-5 w-5 text-yellow-500 rounded border-gray-600 bg-gray-800 focus:ring-yellow-400"
                      />
                      <span className="ml-2 text-gray-300">
                        {selectedNotifications.length === filteredNotifications.length
                          ? "Deselect All"
                          : "Select All Showing"}
                      </span>
                    </label>
                    {selectedNotifications.length > 0 && (
                      <>
                        <span className="text-gray-400">{selectedNotifications.length} selected</span>
                        <button
                          onClick={() => setSelectedNotifications([])}
                          className="ml-auto flex items-center gap-1 text-sm text-gray-400 hover:text-gray-200"
                        >
                          <X className="h-4 w-4" />
                          Clear Selection
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Notifications List */}
          <Card className="bg-[#13242e] border-gray-700 overflow-hidden rounded-xl">
            <CardContent className="p-0">
              {filteredNotifications.length === 0 ? (
                <div className="text-center py-16">
                  <Bell className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-400 mb-2">No notifications found</h3>
                  <p className="text-gray-500">
                    {filter === "all"
                      ? "You're all caught up! New notifications will appear here."
                      : `No ${filter} notifications found.`}
                  </p>
                  {filter !== "all" && (
                    <Button
                      onClick={() => setFilter("all")}
                      className="mt-4 bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full"
                    >
                      Show All Notifications
                    </Button>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-gray-700">
                  {filteredNotifications.map((notification: any) => (
                    <div
                      key={notification._id}
                      className={`p-4 transition duration-200 ${
                        notification.status === "unread" ? "bg-blue-500/5" : ""
                      } ${
                        selectedNotifications.includes(notification._id)
                          ? "bg-yellow-500/10 border-l-4 border-yellow-500"
                          : ""
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        {/* Checkbox */}
                        <div className="pt-1">
                          <input
                            type="checkbox"
                            checked={selectedNotifications.includes(notification._id)}
                            onChange={() => handleNotificationSelect(notification._id)}
                            className="h-5 w-5 text-yellow-500 rounded border-gray-600 bg-gray-800 focus:ring-yellow-400"
                          />
                        </div>

                        {/* Status icon */}
                        <div className="pt-1">
                          {notification.status === "unread" ? (
                            <Circle className="h-5 w-5 text-yellow-400 fill-current" />
                          ) : (
                            <CheckCircle className="h-5 w-5 text-green-400" />
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-semibold text-white">{notification.title}</h4>
                              {notification.type && (
                                <Badge variant="outline" className="border-gray-600 text-gray-300">
                                  {notification.type}
                                </Badge>
                              )}
                              {notification.status === "unread" && (
                                <Badge className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20">Unread</Badge>
                              )}
                            </div>
                            <span className="text-sm text-gray-400 whitespace-nowrap">
                              {formatDate(notification.createdAt)}
                            </span>
                          </div>
                          <p className="text-gray-300 mb-3">{notification.message}</p>

                          <div className="flex items-center gap-3">
                            {notification.status === "unread" && (
                              <Button
                                onClick={() => handleMarkAsRead(notification._id)}
                                variant="outline"
                                className="border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 rounded-full h-8 px-3 text-xs"
                              >
                                <Eye className="h-3.5 w-3.5 mr-1" />
                                Mark as Read
                              </Button>
                            )}
                            <Button
                              onClick={() => handleDeleteNotification(notification._id)}
                              variant="outline"
                              className="border-red-500/30 text-red-400 hover:bg-red-500/10 rounded-full h-8 px-3 text-xs"
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-1" />
                              Delete
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Refresh Button */}
          {filteredNotifications.length > 0 && (
            <div className="mt-6 text-center">
              <Button
                onClick={() => refetch()}
                variant="outline"
                className="border-gray-700 text-gray-300 hover:bg-gray-800 rounded-full"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh Notifications
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Snackbar (simple toast) */}
      {snackbar.open && (
        <div className="fixed bottom-4 right-4 z-50">
          <div className={`flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg ${
            snackbar.type === "success" ? "bg-green-500/20 text-green-400 border border-green-500/20" : "bg-red-500/20 text-red-400 border border-red-500/20"
          }`}>
            {snackbar.type === "success" ? <CheckCircle className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
            <span>{snackbar.message}</span>
            <button onClick={() => setSnackbar({ ...snackbar, open: false })} className="ml-3">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationPage;