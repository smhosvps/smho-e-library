/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import {
  Trash2,
  Eye,
  EyeOff,
  Archive,
  Reply,
  Mail,
  Clock,
  RefreshCw,
  Search,
  Filter,
  X,
  ChevronDown,
  ChevronUp,
  Calendar,
  User,
  MessageSquare,
  CheckCircle,
} from "lucide-react";
import {
  useDeleteMessageMutation,
  useGetAllMessagesQuery,
  useUpdateMessageStatusMutation,
} from "./redux/features/contactUsApi/contactUsApi";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";

interface Message {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

const MessageAdminPanel = () => {
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [expandedMessage, setExpandedMessage] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<{
    id: string | null;
    name: string;
  }>({
    id: null,
    name: "",
  });

  const {
    data: messagesResponse,
    isLoading,
    isError,
    error,
    refetch,
  }: any = useGetAllMessagesQuery({
    status: statusFilter || undefined,
  });

  const [updateStatus, { isLoading: isUpdating }] = useUpdateMessageStatusMutation();
  const [deleteMessage, { isLoading: isDeleting }] = useDeleteMessageMutation();

  const messages = messagesResponse?.data || [];

  const filteredMessages = messages.filter((message: Message) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      message.name.toLowerCase().includes(query) ||
      message.email.toLowerCase().includes(query) ||
      message.subject.toLowerCase().includes(query) ||
      message.message.toLowerCase().includes(query) ||
      message.status.toLowerCase().includes(query)
    );
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "unread":
        return "bg-red-500/10 text-red-400 border-red-500/20";
      case "read":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "replied":
        return "bg-green-500/10 text-green-400 border-green-500/20";
      case "archived":
        return "bg-gray-500/10 text-gray-400 border-gray-500/20";
      default:
        return "bg-gray-500/10 text-gray-400";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "unread":
        return <EyeOff className="w-4 h-4" />;
      case "read":
        return <Eye className="w-4 h-4" />;
      case "replied":
        return <Reply className="w-4 h-4" />;
      case "archived":
        return <Archive className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    try {
      await updateStatus({ id, status: newStatus }).unwrap();
      refetch();
    } catch (error: any) {
      console.error("Status update failed:", error);
      alert(`Failed to update status: ${error?.data?.message || error.message}`);
    }
  };

  const handleStatusUpdateWithConfirmation = async (id: string, newStatus: string, name: string) => {
    const statusMessages = {
      archived: `Are you sure you want to archive the message from ${name}?`,
      replied: `Mark message from ${name} as replied?`,
    };
    if (newStatus === "archived" || newStatus === "replied") {
      if (window.confirm(statusMessages[newStatus as keyof typeof statusMessages])) {
        await handleStatusUpdate(id, newStatus);
      }
    } else {
      await handleStatusUpdate(id, newStatus);
    }
  };

  const openDeleteDialog = (id: string, name: string) => {
    setSelectedMessage({ id, name });
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (selectedMessage.id) {
      try {
        await deleteMessage(selectedMessage.id).unwrap();
        setDeleteDialogOpen(false);
        setSelectedMessage({ id: null, name: "" });
        refetch();
      } catch (error: any) {
        console.error("Delete failed:", error);
        alert(`Failed to delete message: ${error?.data?.message || error.message}`);
        setDeleteDialogOpen(false);
      }
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const toggleMessageExpansion = (id: string) => {
    setExpandedMessage(expandedMessage === id ? null : id);
  };

  const StatusActionButtons = ({ message }: { message: Message }) => {
    const statusOptions = [
      { status: "read", icon: <Eye className="w-4 h-4" />, label: "Mark as Read", color: "text-blue-400" },
      { status: "replied", icon: <Reply className="w-4 h-4" />, label: "Mark as Replied", color: "text-green-400" },
      { status: "archived", icon: <Archive className="w-4 h-4" />, label: "Archive", color: "text-gray-400" },
    ];

    return (
      <div className="flex flex-wrap gap-1">
        {statusOptions.map((option) => (
          <TooltipProvider key={option.status}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    handleStatusUpdateWithConfirmation(message._id, option.status, message.name)
                  }
                  disabled={message.status === option.status || isUpdating}
                  className={`p-2 h-10 w-10 ${
                    message.status === option.status ? "bg-gray-700/50" : "hover:bg-gray-700/50"
                  }`}
                >
                  <span
                    className={`${option.color} ${
                      message.status === option.status ? "opacity-100" : "opacity-60"
                    }`}
                  >
                    {option.icon}
                  </span>
                  {message.status === option.status && (
                    <CheckCircle className="w-3 h-3 text-green-400 absolute top-1 right-1" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{option.label}{message.status === option.status ? " (Current)" : ""}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ))}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => openDeleteDialog(message._id, message.name)}
                disabled={isDeleting}
                className="p-2 h-10 w-10 hover:bg-red-500/20 text-red-400 hover:text-red-300"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Delete Message</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-[#1b2e39] text-white flex items-center justify-center p-4">
        <Card className="bg-[#13242e] border-gray-700 max-w-md">
          <CardContent className="pt-6 text-center">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <X className="w-8 h-8 text-red-400" />
            </div>
            <h3 className="text-xl font-bold mb-2">Error Loading Messages</h3>
            <p className="text-gray-300 mb-4">
              {error?.data?.message || "Failed to load messages. Please try again."}
            </p>
            <Button
              onClick={() => refetch()}
              className="bg-yellow-500 hover:bg-yellow-600 text-gray-900"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1b2e39] text-white py-3 px-4 lg:px-6 py-6">
      <div className="">
        <div className="mb-8">
           <h1 className="text-2xl md:text-3xl font-bold text-yellow-400">Contacts</h1>
          <p className="text-gray-400">Manage and respond to user inquiries from the contact form</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Messages", value: messages.length, color: "bg-blue-500/10", text: "text-blue-400" },
            { label: "Unread", value: messages.filter((m: Message) => m.status === "unread").length, color: "bg-red-500/10", text: "text-red-400" },
            { label: "Replied", value: messages.filter((m: Message) => m.status === "replied").length, color: "bg-green-500/10", text: "text-green-400" },
            { label: "Archived", value: messages.filter((m: Message) => m.status === "archived").length, color: "bg-gray-500/10", text: "text-gray-400" },
          ].map((stat, index) => (
            <Card key={index} className="bg-[#13242e] border-gray-700 rounded-xl">
              <CardContent className="p-4 md:p-6">
                <div className={`w-12 h-12 rounded-full ${stat.color} flex items-center justify-center mb-3 `}>
                  <MessageSquare className={`w-6 h-6 ${stat.text}`} />
                </div>
                <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
                <p className="text-2xl md:text-3xl font-bold">{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Controls Section */}
        <Card className="bg-[#13242e] border-gray-700 mb-6 rounded-[10px]">
          <CardContent className="p-4 md:p-6">
            <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center">
              <div className="flex-1 w-full">
                <div className="relative max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <Input
                    type="text"
                    placeholder="Search messages by name, email, or content..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-gray-800/50 border-gray-700 text-white placeholder-gray-500 rounded-full"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-3 w-full lg:w-auto">
                <Button
                  variant="outline"
                  onClick={() => setShowFilters(!showFilters)}
                  className="border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 rounded-full"
                >
                  <Filter className="w-4 h-4 mr-2" />
                  Filters
                  {showFilters ? (
                    <ChevronUp className="w-4 h-4 ml-2" />
                  ) : (
                    <ChevronDown className="w-4 h-4 ml-2" />
                  )}
                </Button>
                <Button
                  onClick={() => refetch()}
                  className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </Button>
              </div>
            </div>

            {showFilters && (
              <div className="mt-4 p-4 bg-gray-800/30 rounded-xl border border-gray-700">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Status Filter</label>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                        <SelectValue placeholder="All Status" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#13242e] border-gray-700 text-white">
                        <SelectItem value="">All Status</SelectItem>
                        <SelectItem value="unread">Unread</SelectItem>
                        <SelectItem value="read">Read</SelectItem>
                        <SelectItem value="replied">Replied</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Sort By</label>
                    <Select>
                      <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                        <SelectValue placeholder="Newest First" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#13242e] border-gray-700 text-white">
                        <SelectItem value="-createdAt">Newest First</SelectItem>
                        <SelectItem value="createdAt">Oldest First</SelectItem>
                        <SelectItem value="name">Name A-Z</SelectItem>
                        <SelectItem value="status">Status</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setStatusFilter("");
                        setSearchQuery("");
                      }}
                      className="w-full border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10"
                    >
                      Clear Filters
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Messages List */}
        <div className="space-y-4">
          {filteredMessages.length === 0 ? (
            <Card className="bg-[#13242e] border-gray-700">
              <CardContent className="py-16 text-center">
                <MessageSquare className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-400 mb-2">No messages found</h3>
                <p className="text-gray-500 max-w-md mx-auto">
                  {searchQuery || statusFilter
                    ? "Try adjusting your search or filter criteria"
                    : "No messages have been received yet"}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredMessages.map((message: Message) => (
              <Card
                key={message._id}
                className="bg-[#13242e] border-gray-700 hover:border-gray-600 transition-all duration-300 rounded-[10px]"
              >
                <CardContent className="p-4 md:p-6">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-gray-800/50">
                            <User className="w-5 h-5 text-yellow-400" />
                          </div>
                          <div>
                            <h3 className="font-bold text-lg truncate">{message.name}</h3>
                            <a
                              href={`mailto:${message.email}`}
                              className="flex items-center gap-1 text-yellow-400 hover:text-yellow-300 transition-colors text-sm mt-1"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              <span className="truncate">{message.email}</span>
                            </a>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-gray-400 text-sm">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(message.createdAt)}</span>
                        </div>
                      </div>
                      <div className="mb-3">
                        <h4 className="text-gray-300 font-medium text-lg mb-2">{message.subject}</h4>
                        <div className="flex flex-wrap items-center gap-3">
                          <Badge
                            variant="outline"
                            className={`flex items-center gap-2 px-3 py-1.5 ${getStatusColor(message.status)}`}
                          >
                            {getStatusIcon(message.status)}
                            {message.status.charAt(0).toUpperCase() + message.status.slice(1)}
                          </Badge>
                          {message.status === "unread" && (
                            <span className="flex items-center gap-1 text-sm text-red-400">
                              <EyeOff className="w-4 h-4" />
                              Requires attention
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <StatusActionButtons message={message} />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => toggleMessageExpansion(message._id)}
                        className="h-10 w-10 hover:bg-gray-700/50"
                      >
                        {expandedMessage === message._id ? (
                          <ChevronUp className="w-5 h-5" />
                        ) : (
                          <ChevronDown className="w-5 h-5" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>

                {expandedMessage === message._id && (
                  <div className="px-4 md:px-6 pb-4 md:pb-6 border-t border-gray-700 pt-4">
                    <div className="bg-gray-800/30 rounded-xl p-4 md:p-6">
                      <div className="flex items-center gap-2 mb-3">
                        <MessageSquare className="w-5 h-5 text-yellow-400" />
                        <h4 className="font-semibold">Message Content</h4>
                      </div>
                      <p className="text-gray-300 whitespace-pre-wrap leading-relaxed bg-gray-800/30 p-4 rounded-lg">
                        {message.message}
                      </p>
                      <Separator className="my-4 bg-gray-700" />
                      <div className="flex flex-col sm:flex-row justify-between gap-4">
                        <div className="text-sm text-gray-400">
                          <div className="flex items-center gap-2 mb-1">
                            <Clock className="w-4 h-4" />
                            <span>Created: {formatDate(message.createdAt)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <RefreshCw className="w-4 h-4" />
                            <span>Updated: {formatDate(message.updatedAt)}</span>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-3">
                          <a
                            href={`mailto:${message.email}?subject=Re: ${encodeURIComponent(message.subject)}&body=${encodeURIComponent(`Dear ${message.name},\n\nThank you for your message regarding "${message.subject}".\n\n`)}`}
                            className="inline-flex items-center gap-2 rounded-full px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold transition-all text-sm"
                          >
                            <Reply className="w-4 h-4" />
                            Reply via Email
                          </a>
                          <Button
                            variant="outline"
                            onClick={() => openDeleteDialog(message._id, message.name)}
                            className="border-red-500/30 hover:border-red-400/50 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-full"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            ))
          )}
        </div>

        <div className="mt-8 pt-6 border-t border-gray-700">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm text-gray-400">
              Showing <span className="text-white font-semibold">{filteredMessages.length}</span> of{" "}
              <span className="text-white font-semibold">{messages.length}</span> messages
              {statusFilter && (
                <Badge variant="outline" className="ml-2 bg-gray-800/50 border-gray-600 text-gray-300">
                  Filtered by: {statusFilter}
                </Badge>
              )}
            </div>
            {filteredMessages.length > 0 && (
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 rounded-full"
                >
                  Back to Top
                </Button>
                <div className="text-sm text-gray-400">
                  Last updated: {new Date().toLocaleTimeString()}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-[#1b2e39] border-gray-700 text-white !rounded-xl">
          <AlertDialogHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-500/20">
                <Trash2 className="w-6 h-6 text-red-400" />
              </div>
              <AlertDialogTitle>Delete Message</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-gray-400">
              Are you sure you want to delete this message? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="bg-gray-800/50 rounded-lg p-4 mb-6">
            <p className="text-gray-300 mb-2">
              Message from: <span className="text-red-400 font-semibold">{selectedMessage.name}</span>
            </p>
            <p className="text-sm text-gray-400">This message will be permanently deleted from the database.</p>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white rounded-full">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border-red-500/20 rounded-full"
            >
              {isDeleting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Message
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default MessageAdminPanel;