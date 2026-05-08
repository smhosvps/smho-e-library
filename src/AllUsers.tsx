/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import {
  useUpdateUserStatusMutation,
  useApproveUserDeletionMutation,
  useRejectUserDeletionMutation,
  usePermanentlyDeleteUserMutation,
  useUpdateUserRoleNewMutation,
  useGetUsersNewQuery,
} from "./redux/features/user/userApi";
import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  AlertTriangle,
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Crown,
  Download,
  Eye,
  Filter,
  Globe,
  Hash,
  Mail,
  MoreVertical,
  Phone,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
  User,
  UserCheck,
  UserX,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

// ================== TypeScript Interfaces ==================
interface UserAvatar {
  public_id: string;
  url: string;
}

interface PurchasedBook {
  bookId: {
    _id: string;
    title: string;
    author: string;
    price: number;
    image: string;
  };
  purchaseDate: string;
  transactionId: string;
  price: number;
  format: string;
  _id: string;
}

interface User {
  avatar?: UserAvatar;
  _id: string;
  firstName: string;
  lastName: string;
  isVerified: boolean;
  register_source: string;
  register_device: string;
  email: string;
  deletionRequested: boolean;
  status: "active" | "suspended" | "pending-deletion" | "deleted";
  role: "user" | "admin" | "Super Admin" | "moderator";
  googleId?: string;
  provider?: string;
  favoriteBooks: Array<{ bookId: string; addedAt: string }>;
  purchasedBooks: PurchasedBook[];
  createdAt: string;
  updatedAt: string;
  __v: number;
  phoneNumber?: string;
  deletionRequestDate?: string;
  country?: string;
  dateOfBirth?: string;
  gender?: string;
}

// ================== Status Badge (Improved Styling) ==================
const StatusBadge: React.FC<{ status: User["status"] }> = ({ status }) => {
  switch (status) {
    case "active":
      return <Badge className="bg-green-500/10 text-green-400 border-green-500/20">Active</Badge>;
    case "suspended":
      return <Badge className="bg-red-500/10 text-red-400 border-red-500/20">Suspended</Badge>;
    case "pending-deletion":
      return <Badge className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20">Pending Deletion</Badge>;
    case "deleted":
      return <Badge className="bg-gray-500/10 text-gray-400 border-gray-500/20">Deleted</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

// ================== Role Badge ==================
const RoleBadge: React.FC<{ role: User["role"] }> = ({ role }) => {
  switch (role) {
    case "admin":
    case "Super Admin":
      return <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20">{role}</Badge>;
    case "moderator":
      return <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20">Moderator</Badge>;
    default:
      return <Badge variant="outline" className="border-gray-600 text-gray-300">User</Badge>;
  }
};

// ================== User Detail Modal (Unified Colors) ==================
const UserDetailModal: React.FC<{
  user: User | null;
  open: boolean;
  onClose: () => void;
  onUpdateStatus: (userId: string, status: string) => Promise<void>;
  onUpdateRole: (userId: string, role: string) => Promise<void>;
  onApproveDeletion: (userId: string) => Promise<void>;
  onRejectDeletion: (userId: string) => Promise<void>;
  isUpdating: boolean;
}> = ({
  user,
  open,
  onClose,
  onUpdateStatus,
  onUpdateRole,
  onApproveDeletion,
  onRejectDeletion,
  isUpdating,
}) => {
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");

  useEffect(() => {
    if (user) {
      setSelectedRole(user.role || "");
      setSelectedStatus(user.status || "");
    }
  }, [user]);

  if (!user) return null;

  const getInitials = () => `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
  const formatDate = (dateStr: string) => format(new Date(dateStr), "MMM dd, yyyy HH:mm");
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 2 }).format(amount);

  const totalSpent = user.purchasedBooks?.reduce((sum, book) => sum + (book.price || 0), 0) || 0;
  const purchaseCount = user.purchasedBooks?.length || 0;

  const handleStatusUpdate = async () => {
    if (selectedStatus !== user.status) await onUpdateStatus(user._id, selectedStatus);
  };
  const handleRoleUpdate = async () => {
    if (selectedRole !== user.role) await onUpdateRole(user._id, selectedRole);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto bg-[#1b2e39] border-gray-700 text-white">
        <DialogHeader>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border-2 border-yellow-400/30">
              <AvatarImage src={user.avatar?.url} />
              <AvatarFallback className="text-lg bg-[#13242e] text-yellow-400">{getInitials()}</AvatarFallback>
            </Avatar>
            <div>
              <DialogTitle className="text-2xl text-white">{user.firstName} {user.lastName}</DialogTitle>
              <DialogDescription className="flex items-center gap-2 mt-1 text-gray-400">
                <Mail className="w-4 h-4" /> {user.email}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-[#13242e] border-gray-700">
            <TabsTrigger value="profile" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-gray-900 rounded-[10px]">
              Profile
            </TabsTrigger>
            <TabsTrigger value="purchases" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-gray-900 rounded-[10px]">
              Purchases
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-gray-900 rounded-[10px]">
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-4">
            <Card className="bg-[#13242e] border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <User className="w-5 h-5 text-yellow-400" /> User Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-400">User ID</Label>
                    <div className="flex items-center gap-2">
                      <Hash className="w-4 h-4 text-yellow-400" />
                      <code className="text-sm bg-gray-900 px-2 py-1 rounded text-yellow-400 font-mono">{user._id}</code>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-400">Status</Label>
                    <StatusBadge status={user.status} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-400">Role</Label>
                    <RoleBadge role={user.role} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-400">Verification</Label>
                    <Badge className={user.isVerified ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-gray-500/10 text-gray-400 border-gray-500/20"}>
                      {user.isVerified ? "Verified" : "Not Verified"}
                    </Badge>
                  </div>
                </div>
                <Separator className="bg-gray-700" />
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-400 flex items-center gap-2"><Phone className="w-4 h-4" /> Phone Number</Label>
                    <p className="text-white">{user.phoneNumber || "Not provided"}</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-400 flex items-center gap-2"><Calendar className="w-4 h-4" /> Date of Birth</Label>
                    <p className="text-white">{user.dateOfBirth ? formatDate(user.dateOfBirth) : "Not provided"}</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-400 flex items-center gap-2"><Globe className="w-4 h-4" /> Country</Label>
                    <p className="text-white">{user.country || "Not provided"}</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-400">Gender</Label>
                    <p className="text-white">{user.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : "Not provided"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Purchases Tab */}
          <TabsContent value="purchases" className="space-y-4">
            <Card className="bg-[#13242e] border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center justify-between">
                  <span className="flex items-center gap-2"><ShoppingBag className="w-5 h-5 text-yellow-400" /> Purchase History</span>
                  <Badge className="border-yellow-400/30 text-yellow-400">Total Spent: {formatCurrency(totalSpent)}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {purchaseCount === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-gray-600" />
                    <p>No purchases yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-4 text-sm font-medium text-gray-500 pb-2 border-b border-gray-700">
                      <div>Book</div><div>Date</div><div>Price</div><div>Format</div>
                    </div>
                    {user.purchasedBooks.map((book) => (
                      <div key={book._id} className="grid grid-cols-4 items-center py-3 border-b border-gray-700 last:border-0">
                        <div className="text-sm text-yellow-400">{book.bookId?.title || "Book not found"}</div>
                        <div className="text-sm text-gray-300">{formatDate(book.purchaseDate)}</div>
                        <div className="font-medium text-yellow-400">{formatCurrency(book.price)}</div>
                        <div><Badge variant="outline" className="border-yellow-400/30 text-yellow-400">{book.format}</Badge></div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
            <Card className="bg-[#13242e] border-gray-700">
              <CardHeader><CardTitle className="text-white flex items-center gap-2"><BarChart3 className="w-5 h-5 text-yellow-400" /> Statistics</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 border border-gray-700 rounded-lg bg-gray-800/30">
                    <div className="text-2xl font-bold text-white">{purchaseCount}</div>
                    <div className="text-sm text-gray-400">Total Purchases</div>
                  </div>
                  <div className="text-center p-4 border border-gray-700 rounded-lg bg-gray-800/30">
                    <div className="text-2xl font-bold text-yellow-400">{formatCurrency(totalSpent)}</div>
                    <div className="text-sm text-gray-400">Total Spent</div>
                  </div>
                  <div className="text-center p-4 border border-gray-700 rounded-lg bg-gray-800/30">
                    <div className="text-2xl font-bold text-white">{user.favoriteBooks.length}</div>
                    <div className="text-sm text-gray-400">Favorites</div>
                  </div>
                  <div className="text-center p-4 border border-gray-700 rounded-lg bg-gray-800/30">
                    <div className="text-2xl font-bold text-yellow-400">{purchaseCount > 0 ? formatCurrency(totalSpent / purchaseCount) : formatCurrency(0)}</div>
                    <div className="text-sm text-gray-400">Average Purchase</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-4">
            <Card className="bg-[#13242e] border-gray-700">
              <CardHeader><CardTitle className="text-white flex items-center gap-2"><Settings className="w-5 h-5 text-yellow-400" /> Account Management</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-gray-400">Role Management</Label>
                  <div className="flex items-center gap-2">
                    <Select value={selectedRole} onValueChange={setSelectedRole}>
                      <SelectTrigger className="w-[180px] bg-gray-800/50 border-gray-700 text-white">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#13242e] border-gray-700 text-white">
                        <SelectItem value="user">User</SelectItem>
                        <SelectItem value="moderator">Moderator</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="Super Admin">Super Admin</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="outline" onClick={handleRoleUpdate} disabled={isUpdating || selectedRole === user.role}
                      className="border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10">
                      {isUpdating ? "Updating..." : "Update Role"}
                    </Button>
                  </div>
                </div>
                <Separator className="bg-gray-700" />
                <div className="space-y-2">
                  <Label className="text-gray-400">Status Management</Label>
                  <div className="flex items-center gap-2">
                    <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                      <SelectTrigger className="w-[180px] bg-gray-800/50 border-gray-700 text-white">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#13242e] border-gray-700 text-white">
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="suspended">Suspended</SelectItem>
                        <SelectItem value="pending-deletion">Pending Deletion</SelectItem>
                        <SelectItem value="deleted">Deleted</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="outline" onClick={handleStatusUpdate} disabled={isUpdating || selectedStatus === user.status}
                      className="border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10">
                      {isUpdating ? "Updating..." : "Update Status"}
                    </Button>
                  </div>
                </div>
                <Separator className="bg-gray-700" />
                <div className="space-y-2">
                  <Label className="text-red-400">Deletion Management</Label>
                  {user.deletionRequested || user.status === "pending-deletion" ? (
                    <div className="p-3 bg-red-900/20 border border-red-800/30 rounded">
                      <div className="flex items-center gap-2 text-red-400 mb-2"><AlertTriangle className="w-4 h-4" /><span className="font-medium">Deletion Pending</span></div>
                      <p className="text-sm text-red-400 mb-3">User has requested account deletion. You can approve or reject this request.</p>
                      <div className="flex gap-2">
                        <Button variant="destructive" size="sm" onClick={() => onApproveDeletion(user._id)} disabled={isUpdating}>Approve Deletion</Button>
                        <Button variant="outline" size="sm" onClick={() => onRejectDeletion(user._id)} disabled={isUpdating}
                          className="border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10">Reject Request</Button>
                      </div>
                    </div>
                  ) : (
                    <Button variant="outline" onClick={() => onUpdateStatus(user._id, "pending-deletion")} disabled={isUpdating}
                      className="w-full justify-start border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10">
                      <UserX className="w-4 h-4 mr-2" /> Mark for Deletion
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="border-gray-700 text-gray-400 hover:bg-gray-800 rounded-full">Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// ================== Main Component ==================
export default function AllUsers() {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const { data: usersResponse, isLoading, error, refetch } = useGetUsersNewQuery({
    page: currentPage,
    limit: itemsPerPage,
    status: statusFilter !== "all" ? statusFilter : undefined,
    role: roleFilter !== "all" ? roleFilter : undefined,
    search: searchTerm || undefined,
  });

  const [updateUserStatus, { isLoading: isUpdatingStatus }] = useUpdateUserStatusMutation();
  const [updateUserRole, { isLoading: isUpdatingRole }] = useUpdateUserRoleNewMutation();
  const [approveUserDeletion, { isLoading: isApprovingDeletion }] = useApproveUserDeletionMutation();
  const [rejectUserDeletion, { isLoading: isRejectingDeletion }] = useRejectUserDeletionMutation();
  const [permanentlyDeleteUser, { isLoading: isDeleting }] = usePermanentlyDeleteUserMutation();

  const isUpdating = isUpdatingStatus || isUpdatingRole || isApprovingDeletion || isRejectingDeletion || isDeleting;

  const users = usersResponse?.data || [];
  const pagination = usersResponse?.pagination || { total: 0, page: 1, limit: itemsPerPage, totalPages: 1 };
  const totalUsers = pagination.total || 0;
  const activeUsers = users.filter((u: any) => u.status === "active").length;
  const adminUsers = users.filter((u: any) => u.role === "admin" || u.role === "Super Admin").length;
  const pendingDeletion = users.filter((u: any) => u.deletionRequested || u.status === "pending-deletion").length;

  const handleUpdateStatus = async (userId: string, status: string) => {
    try {
      await updateUserStatus({ userId, status }).unwrap();
      toast.success(`User status updated to ${status}`);
      refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to update status");
    }
  };
  const handleUpdateRole = async (userId: string, role: string) => {
    try {
      await updateUserRole({ userId, role }).unwrap();
      toast.success(`User role updated to ${role}`);
      refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to update role");
    }
  };
  const handleApproveDeletion = async (userId: string) => {
    try {
      await approveUserDeletion(userId).unwrap();
      toast.success("User deletion approved");
      setSelectedUser(null);
      refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to approve deletion");
    }
  };
  const handleRejectDeletion = async (userId: string) => {
    try {
      await rejectUserDeletion(userId).unwrap();
      toast.success("User deletion request rejected");
      refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to reject deletion");
    }
  };
  const handlePermanentDelete = async () => {
    if (!userToDelete) return;
    try {
      await permanentlyDeleteUser(userToDelete._id).unwrap();
      toast.success("User permanently deleted");
      setUserToDelete(null);
      refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete user");
    }
  };
  const handleExport = () => toast.info("Export functionality coming soon");

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorCard onRetry={refetch} />;

  return (
    <div className="min-h-screen pb-20 py-6 bg-[#1b2e39] px-4 lg:px-6">
      <div className="">
        {/* Header */}
        <h1 className="text-2xl md:text-3xl font-bold text-yellow-400">All Users</h1>
        <div className="mb-8"><p className="text-gray-400">Manage and monitor all user accounts</p></div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Users" value={totalUsers} icon={<User className="w-6 h-6 text-yellow-400" />} />
          <StatCard title="Active Users" value={activeUsers} icon={<UserCheck className="w-6 h-6 text-yellow-400" />} valueClassName="text-green-400" />
          <StatCard title="Admin Users" value={adminUsers} icon={<Crown className="w-6 h-6 text-yellow-400" />} valueClassName="text-yellow-400" />
          <StatCard title="Pending Deletion" value={pendingDeletion} icon={<AlertTriangle className="w-6 h-6 text-yellow-400" />} valueClassName="text-red-400" />
        </div>

        {/* Filters */}
        <Card className="bg-[#13242e] border-gray-700 mb-8 rounded-[10px]">
          <CardContent className="pt-6">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input placeholder="Search users by name, email, or phone..."
                    className="pl-10 bg-gray-800/50 border-gray-700 text-white placeholder-gray-500 rounded-[10px]"
                    value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[140px] bg-gray-800/50 border-gray-700 text-white rounded-[10px]">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#13242e] border-gray-700 text-white">
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                    <SelectItem value="pending-deletion">Pending Deletion</SelectItem>
                    <SelectItem value="deleted">Deleted</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className="w-[140px] bg-gray-800/50 border-gray-700 text-white rounded-[10px]">
                    <SelectValue placeholder="All Roles" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#13242e] border-gray-700 text-white">
                    <SelectItem value="all">All Roles</SelectItem>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="moderator">Moderator</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="Super Admin">Super Admin</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" className="border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 rounded-[10px]" >
                  <Filter className="w-4 h-4 mr-2" /> More Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card className="bg-[#13242e] border-gray-700 rounded-[10px]">
          <CardHeader>
            <CardTitle className="text-white flex items-center justify-between">
              <span>Users List</span>
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={() => refetch()} disabled={isLoading}
                  className="border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 rounded-full">
                  <RefreshCw className="w-4 h-4 mr-2" /> Refresh
                </Button>
                <Button variant="outline" onClick={handleExport}
                  className="border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 rounded-full">
                  <Download className="w-4 h-4 mr-2" /> Export
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-gray-700 hover:bg-transparent">
                  <TableHead className="text-gray-400">User</TableHead>
                  <TableHead className="text-gray-400">Status</TableHead>
                  <TableHead className="text-gray-400">Role</TableHead>
                  <TableHead className="text-gray-400">Purchases</TableHead>
                  <TableHead className="text-gray-400">Registration</TableHead>
                  <TableHead className="text-gray-400">Last Active</TableHead>
                  <TableHead className="text-right text-gray-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="text-center py-8 text-gray-400">No users found</TableCell></TableRow>
                ) : (
                  users.map((user: any) => (
                    <TableRow key={user._id} className="border-gray-700 hover:bg-white/5 transition-colors">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="border-2 border-yellow-400/30">
                            <AvatarImage src={user.avatar?.url} />
                            <AvatarFallback className="bg-gray-800 text-yellow-400">
                              {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium text-white">{user.firstName} {user.lastName}</div>
                            <div className="text-sm text-gray-400">{user.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell><StatusBadge status={user.status} /></TableCell>
                      <TableCell><RoleBadge role={user.role} /></TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <ShoppingBag className="w-4 h-4 text-yellow-400" />
                          <span className="text-white">{user.purchasedBooks?.length || 0}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-white">{format(new Date(user.createdAt), "MMM dd, yyyy")}</div>
                        <Badge variant="outline" className="border-yellow-400/30 text-yellow-400 text-xs">{user.register_source}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-white">{format(new Date(user.updatedAt), "MMM dd, yyyy")}</div>
                        <div className="text-xs text-gray-500">{format(new Date(user.updatedAt), "HH:mm")}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-[#13242e] border-gray-700 text-white">
                            <DropdownMenuLabel className="text-gray-400">Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => setSelectedUser(user)} className="text-gray-300 hover:bg-white/5 focus:text-yellow-400">
                              <Eye className="w-4 h-4 mr-2" /> View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setSelectedUser(user)} className="text-gray-300 hover:bg-white/5 focus:text-yellow-400">
                              <Settings className="w-4 h-4 mr-2" /> Manage Account
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-gray-700" />
                            <DropdownMenuItem onClick={() => setUserToDelete(user)} className="text-red-400 hover:bg-red-400/10 focus:text-red-400">
                              <Trash2 className="w-4 h-4 mr-2" /> Delete Permanently
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 border-t border-gray-700 pt-4">
                <div className="text-sm text-gray-400">
                  Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, totalUsers)} of {totalUsers} users
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="icon" onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1 || isLoading}
                    className="border-gray-700 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10">
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    let pageNum;
                    if (pagination.totalPages <= 5) pageNum = i + 1;
                    else if (currentPage <= 3) pageNum = i + 1;
                    else if (currentPage >= pagination.totalPages - 2) pageNum = pagination.totalPages - 4 + i;
                    else pageNum = currentPage - 2 + i;
                    return (
                      <Button key={pageNum} variant={currentPage === pageNum ? "default" : "outline"} size="sm"
                        onClick={() => setCurrentPage(pageNum)} disabled={isLoading}
                        className={currentPage === pageNum
                          ? "bg-yellow-400 text-gray-900 font-medium hover:bg-yellow-500"
                          : "border-gray-700 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10"}>
                        {pageNum}
                      </Button>
                    );
                  })}
                  <Button variant="outline" size="icon" onClick={() => setCurrentPage(p => Math.min(pagination.totalPages, p + 1))}
                    disabled={currentPage === pagination.totalPages || isLoading}
                    className="border-gray-700 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10">
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modals */}
      <UserDetailModal user={selectedUser} open={!!selectedUser} onClose={() => setSelectedUser(null)}
        onUpdateStatus={handleUpdateStatus} onUpdateRole={handleUpdateRole}
        onApproveDeletion={handleApproveDeletion} onRejectDeletion={handleRejectDeletion} isUpdating={isUpdating} />

      <AlertDialog open={!!userToDelete} onOpenChange={(open) => !open && setUserToDelete(null)}>
        <AlertDialogContent className="bg-[#1b2e39] border-gray-700 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-red-400" /> Permanently Delete User Account</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Are you sure you want to permanently delete the account of <span className="font-semibold text-yellow-400">{userToDelete?.firstName} {userToDelete?.lastName}</span>?
              This action <span className="text-red-400 font-bold">cannot be undone</span>. All user data will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting} className="border-gray-700 text-gray-400 hover:bg-gray-800">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handlePermanentDelete} disabled={isDeleting} className="bg-red-600 hover:bg-red-700 text-white">
              {isDeleting ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div> : null}
              Delete Permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// Helper Components
const LoadingSpinner = () => (
  <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
    <div className="text-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto"></div><p className="text-gray-400 mt-4">Loading users...</p></div>
  </div>
);

const ErrorCard = ({ onRetry }: { onRetry: () => void }) => (
  <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
    <Card className="w-96 bg-[#13242e] border-gray-700">
      <CardContent className="pt-6 text-center">
        <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">Error Loading Users</h3>
        <p className="text-gray-400 mb-4">Unable to load user data. Please try again.</p>
        <Button onClick={onRetry} className="bg-yellow-500 text-gray-900 hover:bg-yellow-600">Retry</Button>
      </CardContent>
    </Card>
  </div>
);

const StatCard = ({ title, value, icon, valueClassName = "text-white" }: { title: string; value: number; icon: React.ReactNode; valueClassName?: string }) => (
  <Card className="bg-[#13242e] border-gray-700 rounded-xl">
    <CardContent className="pt-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-400 text-sm">{title}</p>
          <p className={`text-3xl font-bold ${valueClassName}`}>{value}</p>
        </div>
        <div className="p-3 bg-yellow-500/10 rounded-full">{icon}</div>
      </div>
    </CardContent>
  </Card>
);