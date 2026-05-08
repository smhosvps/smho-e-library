/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState } from "react";
import {
  Eye,
  Download,
  FileText,
  CreditCard,
  CheckCircle,
  Search,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Printer,
  Mail,
  Share2,
  Tag,
  Package,
  User,
  Hash,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import { useGetUserQuery } from "./redux/api/apiSlice";
import {
  useDeletePurchaseMutation,
  useGetUserOrdersQuery,
} from "./redux/features/purchaseEbookApi/purchaseApi";
import { Link } from "react-router-dom";
import { format } from "date-fns";

// Import shadcn components
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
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
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// TypeScript interfaces (unchanged)
interface OrderItem {
  book: string;
  title: string;
  author: string;
  price: number;
  image: string;
  _id: string;
}

interface BillingAddress {
  name: string;
  email: string;
  phone: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
}

interface PaymentGatewayResponse {
  reference: string;
  trans: string;
  status: string;
  message: string;
  transaction: string;
  trxref: string;
  redirecturl: string;
}

interface Order {
  _id: string;
  user: string;
  items: OrderItem[];
  billingAddress: BillingAddress;
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: "free" | "paystack" | "flutterwave" | "wallet";
  paymentStatus: "completed" | "pending" | "failed";
  paymentReference: string;
  currency: string;
  status: "completed" | "pending" | "cancelled";
  exchangeRate: string;
  orderNumber: string;
  notes: string;
  displayCurrency: string;
  paymentCurrency: string;
  taxRate: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  completedAt?: string;
  paymentGatewayResponse?: PaymentGatewayResponse;
  transactionId?: string;
}

interface OrdersResponse {
  success: boolean;
  data: Order[];
}

// Helper functions (unchanged)
const formatCurrency = (amount: number, currency: string = "NGN"): string => {
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch (error) {
    if (currency === "NGN") return `₦${amount.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (currency === "USD") return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (currency === "EUR") return `€${amount.toLocaleString("en-EU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (currency === "GBP") return `£${amount.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    return `${currency} ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
};

const getCurrencySymbol = (currency: string): string => {
  switch (currency) {
    case "NGN": return "₦";
    case "USD": return "$";
    case "EUR": return "€";
    case "GBP": return "£";
    case "KES": return "KSh";
    case "GHS": return "GH₵";
    case "ZAR": return "R";
    default: return currency;
  }
};

const formatDate = (dateString: string): string => {
  try {
    return format(new Date(dateString), "MMM dd, yyyy HH:mm");
  } catch {
    return dateString;
  }
};

const calculateTotalByCurrency = (orders: Order[], targetCurrency: string = "NGN") => {
  return orders.filter(order => order.paymentCurrency === targetCurrency).reduce((sum, order) => sum + order.total, 0);
};

const calculateSubtotalByCurrency = (orders: Order[], targetCurrency: string = "NGN") => {
  return orders.filter(order => order.paymentCurrency === targetCurrency).reduce((sum, order) => sum + order.subtotal, 0);
};

const calculateTaxByCurrency = (orders: Order[], targetCurrency: string = "NGN") => {
  return orders.filter(order => order.paymentCurrency === targetCurrency).reduce((sum, order) => sum + order.tax, 0);
};

// Status badge (updated colors)
const StatusBadge: React.FC<{ status: string; paymentStatus?: string }> = ({ status, paymentStatus }) => {
  if (paymentStatus === "completed" && status === "completed") {
    return <Badge className="bg-green-500/10 text-green-400 border-green-500/20">Completed</Badge>;
  }
  if (status === "pending" || paymentStatus === "pending") {
    return <Badge className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20">Pending</Badge>;
  }
  if (status === "cancelled" || paymentStatus === "failed") {
    return <Badge className="bg-red-500/10 text-red-400 border-red-500/20">Cancelled</Badge>;
  }
  return <Badge variant="outline" className="border-gray-600 text-gray-300">{status}</Badge>;
};

// Payment method badge
const PaymentMethodBadge: React.FC<{ method: string }> = ({ method }) => {
  const getMethodInfo = () => {
    switch (method) {
      case "paystack": return { bg: "bg-blue-500/10", text: "text-blue-400", label: "Paystack" };
      case "flutterwave": return { bg: "bg-purple-500/10", text: "text-purple-400", label: "Flutterwave" };
      case "wallet": return { bg: "bg-orange-500/10", text: "text-orange-400", label: "Wallet" };
      case "free": return { bg: "bg-green-500/10", text: "text-green-400", label: "Free" };
      default: return { bg: "bg-gray-500/10", text: "text-gray-400", label: method };
    }
  };
  const info = getMethodInfo();
  return (
    <Badge className={`${info.bg} ${info.text} border ${info.bg.replace("/10", "/20")}`}>
      <CreditCard className="w-3 h-3 mr-1" />
      {info.label}
    </Badge>
  );
};

// Order Detail Modal (updated colors)
const OrderDetailModal: React.FC<{ order: Order | null; open: boolean; onClose: () => void }> = ({ order, open, onClose }) => {
  if (!order) return null;
  const currency = order.paymentCurrency || order.currency || "NGN";
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto bg-[#1b2e39] border-gray-700 text-white !rounded-xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <FileText className="w-6 h-6 text-yellow-400" />
            Order Details
          </DialogTitle>
          <DialogDescription className="text-gray-400">Order #{order.orderNumber}</DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          {/* Order Summary */}
          <Card className="bg-[#13242e] border-gray-700 rounded-xl">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2"><Package className="w-5 h-5 text-yellow-400" /> Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2"><Label className="text-gray-400">Order Number:</Label><span className="font-mono text-white">{order.orderNumber}</span></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2"><Label className="text-gray-400">Date:</Label><span className="text-white">{formatDate(order.createdAt)}</span></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2"><Label className="text-gray-400">Status:</Label><StatusBadge status={order.status} paymentStatus={order.paymentStatus} /></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2"><Label className="text-gray-400">Payment Method:</Label><PaymentMethodBadge method={order.paymentMethod} /></div>
                {order.paymentReference && <div className="grid grid-cols-1 md:grid-cols-2 gap-2"><Label className="text-gray-400">Payment Reference:</Label><span className="font-mono text-sm text-white">{order.paymentReference}</span></div>}
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2"><Label className="text-gray-400">Subtotal:</Label><span className="text-white">{formatCurrency(order.subtotal, currency)}</span></div>
                {order.tax > 0 && <div className="grid grid-cols-1 md:grid-cols-2 gap-2"><Label className="text-gray-400">Tax ({Number(order.taxRate) * 100}%):</Label><span className="text-white">{formatCurrency(order.tax, currency)}</span></div>}
                <Separator className="bg-gray-700" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2"><Label className="text-gray-400 font-medium">Total:</Label><span className="text-white font-bold text-lg">{formatCurrency(order.total, currency)}</span></div>
                {order.exchangeRate && order.exchangeRate !== "1" && <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm"><Label className="text-gray-400">Exchange Rate:</Label><span className="text-yellow-400">1 USD = {order.exchangeRate} {currency}</span></div>}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm"><Label className="text-gray-400">Payment Currency:</Label><span className="text-yellow-400 font-medium">{currency}</span></div>
              </div>
            </CardContent>
          </Card>
          {/* Billing Information */}
          <Card className="bg-[#13242e] border-gray-700">
            <CardHeader><CardTitle className="text-lg flex items-center gap-2"><User className="w-5 h-5 text-yellow-400" /> Billing Information</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div><Label className="text-gray-400">Name</Label><p className="text-white">{order.billingAddress.name}</p></div>
                <div><Label className="text-gray-400">Email</Label><p className="text-white">{order.billingAddress.email}</p></div>
                <div><Label className="text-gray-400">Phone</Label><p className="text-white">{order.billingAddress.phone}</p></div>
              </div>
            </CardContent>
          </Card>
          {/* Purchased Items */}
          <Card className="bg-[#13242e] border-gray-700">
            <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Tag className="w-5 h-5 text-yellow-400" /> Purchased Items ({order.items.length})</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div key={item._id} className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-gray-800/30 rounded-lg">
                    <img src={item.image} alt={item.title} className="w-16 h-16 rounded-lg object-cover" />
                    <div className="flex-1"><h4 className="font-medium text-white">{item.title}</h4><p className="text-gray-400 text-sm">by {item.author}</p></div>
                    <Link to={`/book/${item.book}`} className="px-3 py-1.5 bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20 rounded-lg text-sm font-medium flex items-center gap-1">View Book <ExternalLink className="w-3 h-3" /></Link>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          {/* Payment Details */}
          {order.paymentGatewayResponse && (
            <Card className="bg-[#13242e] border-gray-700">
              <CardHeader><CardTitle className="text-lg flex items-center gap-2"><CreditCard className="w-5 h-5 text-yellow-400" /> Payment Details</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div><Label className="text-gray-400">Transaction ID:</Label><span className="text-white font-mono">{order.transactionId}</span></div>
                  <div><Label className="text-gray-400">Gateway Response:</Label><span className={`font-medium ${order.paymentGatewayResponse.status === "success" ? "text-green-400" : "text-red-400"}`}>{order.paymentGatewayResponse.message}</span></div>
                  {order.completedAt && <div><Label className="text-gray-400">Completed At:</Label><span className="text-white">{formatDate(order.completedAt)}</span></div>}
                </div>
              </CardContent>
            </Card>
          )}
          {order.notes && (
            <Card className="bg-[#13242e] border-gray-700">
              <CardHeader><CardTitle className="text-lg flex items-center gap-2"><FileText className="w-5 h-5 text-yellow-400" /> Order Notes</CardTitle></CardHeader>
              <CardContent><p className="text-gray-300">{order.notes}</p></CardContent>
            </Card>
          )}
        </div>
        <DialogFooter className="flex flex-wrap gap-2 pt-6 border-t border-gray-700/50">
          <Button onClick={() => window.print()} variant="outline" className="border-gray-700 text-gray-400 hover:bg-gray-800 rounded-full"><Printer className="w-4 h-4 mr-2" />Print Receipt</Button>
          <Button variant="outline" className="border-gray-700 text-gray-400 hover:bg-gray-800 rounded-full"><Download className="w-4 h-4 mr-2" />Download PDF</Button>
          <Button variant="outline" className="border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 rounded-full"><Mail className="w-4 h-4 mr-2" />Email Receipt</Button>
          <Button variant="outline" className="border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 rounded-full"><Share2 className="w-4 h-4 mr-2" />Share</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Delete confirmation modal (updated colors)
const DeleteConfirmationModal: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isDeleting: boolean;
  orderNumber?: string;
}> = ({ open, onOpenChange, onConfirm, isDeleting, orderNumber }) => {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-[#1b2e39] border-gray-700 text-white">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-red-400" /> Delete Order Confirmation</AlertDialogTitle>
          <AlertDialogDescription className="text-gray-400">
            Are you sure you want to delete order <span className="font-semibold text-yellow-400">#{orderNumber}</span>? This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="border-gray-700 text-gray-400 hover:bg-gray-800 rounded-full">Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} disabled={isDeleting} className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-full">
            {isDeleting ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div> : <Trash2 className="w-4 h-4 mr-2" />}
            Delete Order
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

// Main Component
export default function AllPurchase() {
  const { data: apiResponse, isLoading: userLoading } = useGetUserQuery();
  const userId = apiResponse?.user?._id;
  const [deletePurchase, { isLoading: isDeleting }] = useDeletePurchaseMutation();
  const { data: ordersResponse, isLoading: ordersLoading, refetch } = useGetUserOrdersQuery(userId, { skip: !userId });
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<Order | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("date-desc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const isLoading = userLoading || ordersLoading;
  const ordersData: OrdersResponse | undefined = ordersResponse as OrdersResponse;
  const orders = ordersData?.data || [];

  const handleDeleteOrder = async () => {
    if (!orderToDelete) return;
    try {
      await deletePurchase(orderToDelete._id).unwrap();
      setOrderToDelete(null);
      refetch();
    } catch (error) {
      console.error("Failed to delete order:", error);
    }
  };

  const uniquePaymentCurrencies = Array.from(new Set(orders.map(order => order.paymentCurrency || "NGN")));
  const currencyStats = uniquePaymentCurrencies.map(currency => ({
    currency,
    totalSpent: calculateTotalByCurrency(orders, currency),
    subtotal: calculateSubtotalByCurrency(orders, currency),
    tax: calculateTaxByCurrency(orders, currency),
    orderCount: orders.filter(order => order.paymentCurrency === currency).length,
  }));
  const totalOrders = orders.length;
  const totalSpentAllCurrencies = currencyStats.reduce((sum, stat) => sum + stat.totalSpent, 0);
  const completedOrders = orders.filter(order => order.status === "completed").length;
  const averageOrderValue = totalOrders > 0 ? totalSpentAllCurrencies / totalOrders : 0;

  const filteredOrders = orders
    .filter(order => {
      const matchesSearch = order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.billingAddress.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.billingAddress.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.items.some(item => item.title.toLowerCase().includes(searchTerm.toLowerCase()) || item.author.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesStatus = statusFilter === "all" || order.status === statusFilter;
      const matchesPaymentMethod = paymentMethodFilter === "all" || order.paymentMethod === paymentMethodFilter;
      return matchesSearch && matchesStatus && matchesPaymentMethod;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "date-asc": return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case "total-desc": return b.total - a.total;
        case "total-asc": return a.total - b.total;
        default: return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedOrders = filteredOrders.slice(startIndex, startIndex + itemsPerPage);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1b2e39] py-8 px-4 lg:px-6">
      <div className="">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">My Purchases</h1>
          <p className="text-gray-400">View and manage all your ebook purchases</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Orders" value={totalOrders} icon={<Package className="w-6 h-6 text-yellow-400" />} />
          <StatCard title="Total Spent" value={formatCurrency(totalSpentAllCurrencies, "NGN")} icon={<CreditCard className="w-6 h-6 text-yellow-400" />} subtitle={currencyStats.map(stat => `${stat.currency}: ${formatCurrency(stat.totalSpent, stat.currency)}`).join(" • ")} />
          <StatCard title="Completed Orders" value={completedOrders} icon={<CheckCircle className="w-6 h-6 text-yellow-400" />} />
          <StatCard title="Average Order" value={formatCurrency(averageOrderValue, "NGN")} icon={<FileText className="w-6 h-6 text-yellow-400" />} subtitle={currencyStats.map(stat => `${stat.currency}: ${formatCurrency(stat.orderCount ? stat.totalSpent / stat.orderCount : 0, stat.currency)}`).filter(s => s.includes("0.00") ? false : true).join(" • ")} />
        </div>

        {/* Filters */}
        <Card className="bg-[#13242e] border-gray-700 mb-8 rounded-2xl">
          <CardContent className="pt-6">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                <Input placeholder="Search orders..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-10 bg-gray-800/50 border-gray-700 text-white placeholder-gray-500 rounded-full" />
              </div>
              <div className="flex flex-wrap gap-3">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[140px] bg-gray-800/50 border-gray-700 rounded-xl text-white"><SelectValue placeholder="All Status" /></SelectTrigger>
                  <SelectContent className="bg-[#13242e] border-gray-700 text-white"><SelectItem value="all">All Status</SelectItem><SelectItem value="completed">Completed</SelectItem><SelectItem value="pending">Pending</SelectItem><SelectItem value="cancelled">Cancelled</SelectItem></SelectContent>
                </Select>
                <Select value={paymentMethodFilter} onValueChange={setPaymentMethodFilter}>
                  <SelectTrigger className="w-[160px] bg-gray-800/50 border-gray-700 rounded-xl text-white"><SelectValue placeholder="All Methods" /></SelectTrigger>
                  <SelectContent className="bg-[#13242e] border-gray-700 text-white"><SelectItem value="all">All Methods</SelectItem><SelectItem value="paystack">Paystack</SelectItem><SelectItem value="flutterwave">Flutterwave</SelectItem><SelectItem value="wallet">Wallet</SelectItem><SelectItem value="free">Free</SelectItem></SelectContent>
                </Select>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[180px] bg-gray-800/50 border-gray-700 rounded-xl text-white"><SelectValue placeholder="Sort By" /></SelectTrigger>
                  <SelectContent className="bg-[#13242e] border-gray-700 text-white"><SelectItem value="date-desc">Newest First</SelectItem><SelectItem value="date-asc">Oldest First</SelectItem><SelectItem value="total-desc">Highest Amount</SelectItem><SelectItem value="total-asc">Lowest Amount</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Orders Table */}
        <Card className="bg-[#13242e] border-gray-700 overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-700">
              <thead className="bg-gray-800/50">
                <tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Order Details</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Items</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Amount</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Currency</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Date</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {paginatedOrders.length === 0 ? (
                  <tr><td colSpan={7} className="px-6 py-12 text-center text-gray-400">No orders found</td></tr>
                ) : (
                  paginatedOrders.map(order => {
                    const currency = order.paymentCurrency || order.currency || "NGN";
                    return (
                      <tr key={order._id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 mb-1"><Hash className="w-4 h-4 text-yellow-400" /><span className="font-mono text-sm text-yellow-400">{order.orderNumber}</span></div>
                          <div className="text-sm text-white">{order.billingAddress.name}</div>
                          <div className="text-xs text-gray-400">{order.billingAddress.email}</div>
                          <div className="mt-2"><PaymentMethodBadge method={order.paymentMethod} /></div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex -space-x-2">
                            {order.items.slice(0, 3).map(item => <img key={item._id} src={item.image} className="w-8 h-8 rounded-full border-2 border-[#13242e] object-cover" />)}
                            {order.items.length > 3 && <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs text-gray-300">+{order.items.length - 3}</div>}
                          </div>
                          <div className="mt-2 text-sm text-gray-400">{order.items.length} item{order.items.length !== 1 ? "s" : ""}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-lg font-bold text-white">{formatCurrency(order.total, currency)}</div>
                          {order.subtotal > 0 && <div className="text-sm text-gray-500">Subtotal: {formatCurrency(order.subtotal, currency)}</div>}
                          {order.tax > 0 && <div className="text-sm text-gray-500">Tax: {formatCurrency(order.tax, currency)}</div>}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2"><div className="w-6 h-6 rounded-full bg-yellow-500/10 flex items-center justify-center"><span className="text-xs font-bold text-yellow-400">{getCurrencySymbol(currency)}</span></div><span className="text-sm text-gray-300">{currency}</span></div>
                        </td>
                        <td className="px-6 py-4"><StatusBadge status={order.status} paymentStatus={order.paymentStatus} /></td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-300">{formatDate(order.createdAt)}</div>
                          {order.completedAt && <div className="text-xs text-gray-500">Completed: {formatDate(order.completedAt)}</div>}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <TooltipProvider><Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" onClick={() => setSelectedOrder(order)} className="rounded-full h-8 w-8 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10"><Eye className="w-4 h-4" /></Button></TooltipTrigger><TooltipContent>View details</TooltipContent></Tooltip></TooltipProvider>
                            <TooltipProvider><Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="rounded-full h-8 w-8 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10"><Download className="w-4 h-4" /></Button></TooltipTrigger><TooltipContent>Download invoice</TooltipContent></Tooltip></TooltipProvider>
                            <TooltipProvider><Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" onClick={() => setOrderToDelete(order)} disabled={order.status === "completed"} className="rounded-full h-8 w-8 text-gray-400 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-50"><Trash2 className="w-4 h-4" /></Button></TooltipTrigger><TooltipContent>{order.status === "completed" ? "Cannot delete completed orders" : "Delete order"}</TooltipContent></Tooltip></TooltipProvider>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-700">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="text-sm text-gray-400">Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredOrders.length)} of {filteredOrders.length} orders</div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="icon" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="rounded-full h-8 w-8 border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10"><ChevronLeft className="w-4 h-4" /></Button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum = totalPages <= 5 ? i + 1 : currentPage <= 3 ? i + 1 : currentPage >= totalPages - 2 ? totalPages - 4 + i : currentPage - 2 + i;
                    return <Button key={pageNum} variant={currentPage === pageNum ? "default" : "outline"} size="sm" onClick={() => setCurrentPage(pageNum)} className={currentPage === pageNum ? "bg-yellow-500 text-gray-900 hover:bg-yellow-600 rounded-full px-4" : "border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 rounded-full px-4"}>{pageNum}</Button>;
                  })}
                  <Button variant="outline" size="icon" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="rounded-full h-8 w-8 border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10"><ChevronRight className="w-4 h-4" /></Button>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
      <OrderDetailModal order={selectedOrder} open={!!selectedOrder} onClose={() => setSelectedOrder(null)} />
      <DeleteConfirmationModal open={!!orderToDelete} onOpenChange={open => !open && setOrderToDelete(null)} onConfirm={handleDeleteOrder} isDeleting={isDeleting} orderNumber={orderToDelete?.orderNumber} />
    </div>
  );
}

// Helper component for stat cards
const StatCard = ({ title, value, icon, subtitle }: { title: string; value: string | number; icon: React.ReactNode; subtitle?: string }) => (
  <Card className="bg-[#13242e] border-gray-700 rounded-xl">
    <CardContent className="pt-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-400 text-sm">{title}</p>
          <p className="text-3xl font-bold text-white mt-2">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-2 truncate max-w-[200px]" title={subtitle}>{subtitle}</p>}
        </div>
        <div className="p-3 bg-yellow-500/10 rounded-full">{icon}</div>
      </div>
    </CardContent>
  </Card>
);