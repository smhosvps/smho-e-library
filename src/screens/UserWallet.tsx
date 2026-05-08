/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from "react";
import { useFlutterwave } from "flutterwave-react-v3";
import { usePaystackPayment } from "react-paystack";
import { useGetUserQuery } from "@/redux/api/apiSlice";
import { Button } from "@/components/ui/button";
import {
  History,
  ArrowUpRight,
  Loader2,
  Eye,
  EyeOff,
  Plus,
  ArrowDownLeft,
  ChevronDown,
  ChevronUp,
  Info,
  Wallet,
  CreditCard,
  DollarSign,
  TrendingUp,
  Shield,
  CheckCircle,
  RefreshCw,
} from "lucide-react";
import {
  useFundWalletMutation,
  useGetWalletQuery,
  useGetNairaBalanceQuery,
  useGetDollarBalanceQuery,
  useGetNairaTransactionsQuery,
  useGetDollarTransactionsQuery,
} from "@/redux/features/walletApi/walletApi";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import paystacklogo from "../assets/paystack.png";
import flutterwaveLogo from "../assets/flutterwave.png";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Define types
interface Transaction {
  _id: string;
  amount: number;
  currency: string;
  type: string;
  date: string;
  reference?: string;
  status?: string;
}

// Transaction Item Component (updated)
function TransactionItem({ transaction }: { transaction: Transaction }) {
  const isFund = transaction.type === "fund";
  const isCredit = isFund;

  return (
    <div className="flex items-center justify-between py-3 hover:bg-white/5 rounded-lg transition-colors duration-300 group px-2">
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <div
          className={`p-2 rounded-full flex-shrink-0 ${isCredit ? "bg-green-500/10" : "bg-red-500/10"
            }`}
        >
          {isCredit ? (
            <ArrowDownLeft className="h-4 w-4 text-green-400" />
          ) : (
            <ArrowUpRight className="h-4 w-4 text-red-400" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-white text-sm truncate">
            {isFund ? "Wallet Funding" : "Debit"}
          </p>
          <p className="text-xs text-gray-400">
            {new Date(transaction.date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
          {transaction.reference && (
            <p className="text-xs text-gray-500 mt-1 truncate">
              Ref: {transaction.reference}
            </p>
          )}
        </div>
      </div>
      <div className="text-right flex-shrink-0 ml-2">
        <p
          className={`font-bold text-sm ${isCredit ? "text-green-400" : "text-red-400"
            }`}
        >
          {isCredit ? "+" : "-"} {transaction.currency === "NGN" ? "₦" : "$"}
          {transaction.amount.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </p>
        <p className="text-xs text-gray-400 capitalize mt-1">
          {transaction.status || "Completed"}
        </p>
      </div>
    </div>
  );
}

// Payment Method Button Component (updated)
function PaymentMethodButton({
  logo,
  isSelected,
  onClick,
  isLoading,
  disabled = false,
  name,
}: {
  logo: string;
  isSelected: boolean;
  onClick: () => void;
  isLoading: boolean;
  disabled?: boolean;
  name: string;
}) {
  return (
    <button
      type="button"
      className={`relative p-4 rounded-xl border-2 transition-all duration-300 group ${isSelected
          ? "border-yellow-400 bg-yellow-400/10 shadow-lg shadow-yellow-500/20"
          : "border-gray-700 hover:border-yellow-400/50 bg-gray-800/50"
        } ${disabled ? "opacity-50 cursor-not-allowed" : "hover:scale-[1.02]"}`}
      onClick={onClick}
      disabled={isLoading || disabled}
    >
      <div className="flex flex-col items-center justify-center space-y-2">
        {isLoading ? (
          <Loader2 className="h-8 w-8 animate-spin text-yellow-400" />
        ) : (
          <>
            <div className="p-2 bg-gray-800 rounded-lg">
              <img
                src={logo}
                alt={name}
                className="h-8 w-auto object-contain filter brightness-0 invert"
              />
            </div>
            <span
              className={`font-medium text-sm ${isSelected ? "text-yellow-400" : "text-gray-300"
                }`}
            >
              {name}
            </span>
          </>
        )}
      </div>
      {isSelected && (
        <div className="absolute -top-1 -right-1 bg-yellow-400 text-gray-900 rounded-full p-1">
          <CheckCircle className="h-3 w-3" />
        </div>
      )}
    </button>
  );
}

// Main Wallet Component
export default function UserWallet() {
  const { data: userData, isLoading: loadingUser } = useGetUserQuery();
  const userId = userData?.user?._id;

  // State management
  const [amount, setAmount] = useState<number>(0);
  const [currency, setCurrency] = useState<"NGN" | "USD">("NGN");
  const [message, setMessage] = useState<string | null>(null);

  console.log(message)
  const [isError, setIsError] = useState<boolean>(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showBalance, setShowBalance] = useState<boolean>(() => {
    const savedPreference = localStorage.getItem("showBalancePreference");
    return savedPreference === "false" ? false : true;
  });
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<
    string | null
  >(null);
  const [expandedSection, setExpandedSection] = useState<any>("fund");
  const [isPaymentInProgress, setIsPaymentInProgress] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  // Wallet queries
  const {
    data: walletData,
    isLoading: isWalletLoading,
    error: walletError,
    refetch: refetchWallet,
  } = useGetWalletQuery<any>(userId, { skip: !userId });

  const {
    data: nairaBalanceData,
    isLoading: isNairaBalanceLoading,
    error: nairaBalanceError,
    refetch: refetchNairaBalance,
  } = useGetNairaBalanceQuery(userId, { skip: !userId });

  const {
    data: dollarBalanceData,
    isLoading: isDollarBalanceLoading,
    error: dollarBalanceError,
    refetch: refetchDollarBalance,
  } = useGetDollarBalanceQuery(userId, { skip: !userId });

  const {
    data: nairaTransactions,
    isLoading: isNairaTransactionsLoading,
    error: nairaTransactionsError,
  } = useGetNairaTransactionsQuery(userId, { skip: !userId });

  const {
    data: dollarTransactions,
    isLoading: isDollarTransactionsLoading,
    error: dollarTransactionsError,
  } = useGetDollarTransactionsQuery(userId, { skip: !userId });

  // Destructure data safely
  const nairaBalance =
    nairaBalanceData?.balance || walletData?.balance?.NGN || 0;
  const dollarBalance =
    dollarBalanceData?.balance || walletData?.balance?.USD || 0;

  // Calculate stats
  const totalTransactions = [
    ...(nairaTransactions?.transactions || []),
    ...(dollarTransactions?.transactions || []),
  ].length;

  const totalFunding = [
    ...(nairaTransactions?.transactions || []).filter(
      (tx: any) => tx.type === "fund"
    ),
    ...(dollarTransactions?.transactions || []).filter(
      (tx: any) => tx.type === "fund"
    ),
  ].reduce((sum, tx) => sum + tx.amount, 0);

  // Wallet funding mutation
  const [
    fundWallet,
    { isLoading: isFunding, error: fundError, isSuccess: isFundSuccess },
  ] = useFundWalletMutation<any>();

  // Handle API errors
  useEffect(() => {
    const errors = [
      { error: fundError, prefix: "Fund" },
      { error: walletError, prefix: "Wallet" },
      { error: nairaBalanceError, prefix: "Naira Balance" },
      { error: dollarBalanceError, prefix: "Dollar Balance" },
      { error: nairaTransactionsError, prefix: "Naira Transactions" },
      { error: dollarTransactionsError, prefix: "Dollar Transactions" },
    ];

    for (const { error, prefix } of errors) {
      if (error) {
        const errorMessage =
          "data" in error
            ? (error.data as any)?.message || "An unknown error occurred."
            : (error as any)?.error || "An unknown error occurred.";
        setMessage(`${prefix} Error: ${errorMessage}`);
        setIsError(true);
        break;
      }
    }
  }, [
    fundError,
    walletError,
    nairaBalanceError,
    dollarBalanceError,
    nairaTransactionsError,
    dollarTransactionsError,
  ]);

  // Handle successful funding
  useEffect(() => {
    if (isFundSuccess && !isError) {
      setMessage("Wallet funded successfully!");
      setIsError(false);
      refetchWallet();
      refetchNairaBalance();
      refetchDollarBalance();
    }
  }, [
    isFundSuccess,
    isError,
    refetchWallet,
    refetchNairaBalance,
    refetchDollarBalance,
  ]);

  // Generate transaction reference
  const generateTxRef = useCallback(
    () => `TX-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
    []
  );

  // Handle successful payment
  const handleSuccessfulPayment = async (
    paymentReference: string,
    paymentMethod: string
  ) => {
    try {
      await fundWallet({
        userId,
        amount: Number(amount),
        currency: currency,
        tx_ref: paymentReference,
        paymentMethod: paymentMethod,
      }).unwrap();
      setAmount(0);
      setSelectedPaymentMethod(null);
      setIsPaymentInProgress(false);
      refetchWallet();
      refetchNairaBalance();
      refetchDollarBalance();
      toast.success("🎉 Wallet funded successfully!", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: "dark",
      });
    } catch (err: any) {
      console.error("Error funding wallet after payment success:", err);
      setMessage(
        `Error funding wallet after payment: ${err.data?.message || err.error || "Unknown error"
        }`
      );
      setIsError(true);
      setIsPaymentInProgress(false);
      toast.error("Failed to fund wallet. Please try again.", {
        position: "top-right",
        autoClose: 4000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: "dark",
      });
    }
  };

  // Generate configs for payment providers
  const getFlutterwaveConfig = useCallback(() => {
    const email = userData?.user?.email || "";
    const phone = userData?.user?.phone || "08012345678";
    const name = userData?.user?.name || "Customer Name";

    return {
      public_key: "FLWPUBK-9fa7206a42d24725cab14f6fb1bc64b7-X",
      tx_ref: generateTxRef(),
      amount: Number(amount),
      currency: currency,
      payment_options: currency === "NGN" ? "card,ussd,banktransfer" : "card",
      customer: {
        email: email,
        phone_number: phone,
        name: name,
      },
      customizations: {
        title: "Fund Your Wallet",
        description: `Funding your wallet with Flutterwave (${currency})`,
        logo: "https://your-logo-url.com/logo.png",
      },
    };
  }, [amount, currency, userData, generateTxRef]);

  const getPaystackConfig = useCallback(() => {
    const email = userData?.user?.email || "";

    return {
      reference: generateTxRef(),
      email: email,
      amount: Number(amount) * 100, // Paystack expects amount in kobo
      publicKey: "pk_test_e6cc577914dad17f263f0931a46d69479f303c26",
      currency: "NGN",
      channels: ["card", "bank", "ussd", "qr", "mobile_money", "bank_transfer"],
    };
  }, [amount, userData, generateTxRef]);

  // Initialize payment hooks
  const flutterwaveConfig = getFlutterwaveConfig();
  const paystackConfig = getPaystackConfig();

  // Always initialize hooks but don't use them if config is invalid
  const handleFlutterwavePayment = useFlutterwave(flutterwaveConfig);
  const initializePaystackPayment = usePaystackPayment(paystackConfig);

  // Handle Flutterwave payment
  const handleFlutterwavePaymentClick = () => {
    if (amount <= 0 || !amount) {
      toast.error("Please enter a valid amount", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: "dark",
      });
      return;
    }

    if (!userData?.user?.email) {
      toast.error("User information not available. Please try again.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: "dark",
      });
      return;
    }

    setSelectedPaymentMethod("flutterwave");
    setIsPaymentInProgress(true);

    if (typeof handleFlutterwavePayment !== "function") {
      toast.error(
        "Payment initialization failed. Please refresh and try again.",
        {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          theme: "dark",
        }
      );
      setIsPaymentInProgress(false);
      return;
    }

    try {
      handleFlutterwavePayment({
        callback: (response: any) => {
          if (response.status === "successful") {
            handleSuccessfulPayment(response.transaction_id, "flutterwave");
          } else {
            setMessage("Payment was not successful. Please try again.");
            setIsError(true);
            setIsPaymentInProgress(false);
            toast.error("Payment failed. Please try again.", {
              position: "top-right",
              autoClose: 4000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
              theme: "dark",
            });
          }
        },
        onClose: () => {
          setSelectedPaymentMethod(null);
          setIsPaymentInProgress(false);
          toast.info("Payment cancelled", {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            theme: "dark",
          });
        },
      });
    } catch (error) {
      console.error("Flutterwave payment error:", error);
      setMessage("Error initializing payment. Please try again.");
      setIsError(true);
      setIsPaymentInProgress(false);
      toast.error("Payment initialization failed", {
        position: "top-right",
        autoClose: 4000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: "dark",
      });
    }
  };

  // Handle Paystack payment
  const handlePaystackPaymentClick = () => {
    if (amount <= 0 || !amount) {
      toast.error("Please enter a valid amount", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: "dark",
      });
      return;
    }

    if (!userData?.user?.email) {
      toast.error("User information not available. Please try again.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: "dark",
      });
      return;
    }

    setSelectedPaymentMethod("paystack");
    setIsPaymentInProgress(true);

    if (typeof initializePaystackPayment !== "function") {
      toast.error(
        "Payment initialization failed. Please refresh and try again.",
        {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          theme: "dark",
        }
      );
      setIsPaymentInProgress(false);
      return;
    }

    try {
      initializePaystackPayment({
        onSuccess: (response: any) => {
          handleSuccessfulPayment(response.reference, "paystack");
        },
        onClose: () => {
          setSelectedPaymentMethod(null);
          setIsPaymentInProgress(false);
          toast.info("Payment cancelled", {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            theme: "dark",
          });
        },
      });
    } catch (error) {
      console.error("Paystack payment error:", error);
      setMessage("Error initializing payment. Please try again.");
      setIsError(true);
      setIsPaymentInProgress(false);
      toast.error("Payment initialization failed", {
        position: "top-right",
        autoClose: 4000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: "dark",
      });
    }
  };

  const overallLoading =
    loadingUser ||
    isWalletLoading ||
    isNairaBalanceLoading ||
    isDollarBalanceLoading ||
    isNairaTransactionsLoading ||
    isDollarTransactionsLoading ||
    isFunding;

  // Function to toggle balance visibility
  const toggleBalanceVisibility = () => {
    setShowBalance((prev) => {
      const newState = !prev;
      localStorage.setItem("showBalancePreference", String(newState));
      return newState;
    });
  };

  // Combine and sort all transactions
  const allTransactions = [
    ...(nairaTransactions?.transactions || []).map((tx: any) => ({
      ...tx,
      currency: "NGN",
    })),
    ...(dollarTransactions?.transactions || []).map((tx: any) => ({
      ...tx,
      currency: "USD",
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Pagination logic
  const totalPages = Math.ceil(allTransactions.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentTransactions = allTransactions.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const paginate = (pageNumber: number) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  // Refresh all data
  const handleRefresh = () => {
    refetchWallet();
    refetchNairaBalance();
    refetchDollarBalance();
    toast.info("Refreshing wallet data...", {
      position: "top-right",
      autoClose: 2000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      theme: "dark",
    });
  };

  return (
    <div className="min-h-screen bg-[#1b2e39] text-white">
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />

      <div className="px-0 sm:px-6 lg:px-8 py-6 md:py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl sm:text-4xl font-bold text-yellow-400 mb-2">
                Digital Wallet
              </h1>
              <p className="text-gray-400 text-sm sm:text-base">
                Securely manage your funds and transactions
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Button
                onClick={handleRefresh}
                variant="outline"
                className="border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 rounded-full"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>

              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 rounded-full"
                  >
                    <Info className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">Wallet Info</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-[#1b2e39] border-gray-700 text-white max-w-md !rounded-xl">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold">
                      Wallet Policy & Information
                    </DialogTitle>
                    <DialogDescription className="text-gray-400">
                      Important details about how your wallet works
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="p-4 bg-[#13242e] rounded-xl border border-gray-700">
                      <p className="text-gray-300 mb-3">
                        Your wallet is a secure, personal fund management tool
                        designed to help you save and manage your funds
                        securely.
                      </p>
                      <div className="p-3 bg-red-900/20 border border-red-800/30 rounded-lg">
                        <p className="text-red-300 text-sm font-medium">
                          ⚠️ <span className="font-bold">Important:</span> Due
                          to strict anti-money laundering (AML) policies, funds
                          deposited into your wallet are non-withdrawable. The
                          sole purpose of your wallet is to pay for services on
                          this platform.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Shield className="w-4 h-4" />
                      <span>Secured with bank-level encryption</span>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard
              title="Total Balance"
              value={`₦${showBalance ? nairaBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "••••••••"}`}
              icon={<Wallet className="w-5 h-5 text-blue-400" />}
            />
            <StatCard
              title="USD Balance"
              value={`$${showBalance ? dollarBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "••••••••"}`}
              icon={<DollarSign className="w-5 h-5 text-green-400" />}
            />
            <StatCard
              title="Total Funding"
              value={`₦${totalFunding.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              icon={<TrendingUp className="w-5 h-5 text-purple-400" />}
            />
            <StatCard
              title="Transactions"
              value={totalTransactions}
              icon={<History className="w-5 h-5 text-yellow-400" />}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Balance Card */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="bg-[#13242e] border-gray-700 rounded-xl">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-white mb-1">
                      Total Balance
                    </h2>
                    <p className="text-gray-400 text-sm">
                      Available funds across all currencies
                    </p>
                  </div>
                  <button
                    onClick={toggleBalanceVisibility}
                    className="p-2 rounded-full hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
                    title={showBalance ? "Hide balance" : "Show balance"}
                  >
                    {showBalance ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex items-end gap-2 mb-1">
                      <p className="text-3xl font-bold text-white">
                        {showBalance
                          ? `₦${nairaBalance.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}`
                          : "₦••••••••"}
                      </p>
                      <span className="text-gray-400 mb-1">NGN</span>
                    </div>
                    <p className="text-gray-400 text-sm">
                      ≈{" "}
                      {showBalance
                        ? `$${dollarBalance.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}`
                        : "$••••••••"}{" "}
                      USD
                    </p>
                  </div>

                  <div className="pt-4 border-t border-gray-700">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-xs text-gray-400">Account Status</p>
                        <p className="font-semibold text-green-400">Active</p>
                      </div>
                      <Badge className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20">
                        {userData?.user?.role?.toUpperCase() || "USER"}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="bg-[#13242e] border-gray-700 rounded-xl">
              <CardContent className="p-6">
                <h3 className="font-bold text-white mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <Button
                    className="w-full justify-center rounded-full bg-yellow-500 hover:bg-yellow-600 text-gray-900"
                    onClick={() => setExpandedSection("fund")}
                  >
                    <Plus className="mr-3 h-5 w-5" />
                    Fund Wallet
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-center rounded-full border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10"
                    onClick={() => setExpandedSection("transactions")}
                  >
                    <History className="mr-3 h-5 w-5" />
                    View Transactions
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Security Info */}
            <Card className="bg-[#13242e] border-gray-700 rounded-xl">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-green-500/10 rounded-lg">
                    <Shield className="w-5 h-5 text-green-400" />
                  </div>
                  <h3 className="font-bold text-white">Security Features</h3>
                </div>
                <ul className="space-y-2 text-sm text-gray-400">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span>Bank-level encryption</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span>2FA ready</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span>Real-time monitoring</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span>PCI DSS compliant</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Fund Wallet Card */}
            <Card className="bg-[#13242e] border-gray-700 overflow-hidden rounded-xl">
              <div
                className="flex justify-between items-center cursor-pointer p-6 border-b border-gray-700"
                onClick={() => setExpandedSection(expandedSection === "fund" ? "" : "fund")}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-yellow-500/10 rounded-full">
                    <CreditCard className="w-5 h-5 text-yellow-400" />
                  </div>
                  <h2 className="text-xl font-bold text-white">Fund Wallet</h2>
                </div>
                {expandedSection === "fund" ? (
                  <ChevronUp className="text-gray-400" />
                ) : (
                  <ChevronDown className="text-gray-400" />
                )}
              </div>

              {expandedSection === "fund" && (
                <div className="p-6 pt-4">
                  <form
                    onSubmit={(e) => e.preventDefault()}
                    className="space-y-6"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-gray-300 mb-2 block">Currency</Label>
                        <Select
                          value={currency}
                          onValueChange={(value: "NGN" | "USD") =>
                            setCurrency(value)
                          }
                        >
                          <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white rounded-lg">
                            <SelectValue placeholder="Select currency" />
                          </SelectTrigger>
                          <SelectContent className="bg-[#13242e] border-gray-700 text-white">
                            <SelectItem value="NGN">NGN (Naira)</SelectItem>
                            <SelectItem value="USD">USD (Dollar)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-gray-300 mb-2 block">Amount</Label>
                        <Input
                          type="number"
                          value={amount === 0 ? "" : amount}
                          onChange={(e) =>
                            setAmount(parseFloat(e.target.value) || 0)
                          }
                          placeholder="Enter amount"
                          min="0.01"
                          step="0.01"
                          className="bg-gray-800/50 border-gray-700 text-white placeholder-gray-500 rounded-lg"
                          required
                        />
                      </div>
                    </div>

                    {/* {message && (
                      <div
                        className={`p-4 rounded-xl border text-sm ${isError
                            ? "bg-red-500/10 border-red-500/20 text-red-400"
                            : "bg-green-500/10 border-green-500/20 text-green-400"
                          }`}
                      >
                        {message}
                      </div>
                    )} */}

                    <div>
                      <Label className="text-gray-300 mb-3 block">Payment Method</Label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {currency === "NGN" ? (
                          <>
                            <PaymentMethodButton
                              logo={paystacklogo}
                              isSelected={selectedPaymentMethod === "paystack"}
                              onClick={handlePaystackPaymentClick}
                              isLoading={
                                isPaymentInProgress &&
                                selectedPaymentMethod === "paystack"
                              }
                              disabled={amount <= 0}
                              name="Paystack"
                            />
                            <PaymentMethodButton
                              logo={flutterwaveLogo}
                              isSelected={selectedPaymentMethod === "flutterwave"}
                              onClick={handleFlutterwavePaymentClick}
                              isLoading={
                                isPaymentInProgress &&
                                selectedPaymentMethod === "flutterwave"
                              }
                              disabled={amount <= 0}
                              name="Flutterwave"
                            />
                          </>
                        ) : (
                          <PaymentMethodButton
                            logo={flutterwaveLogo}
                            isSelected={selectedPaymentMethod === "flutterwave"}
                            onClick={handleFlutterwavePaymentClick}
                            isLoading={
                              isPaymentInProgress &&
                              selectedPaymentMethod === "flutterwave"
                            }
                            disabled={amount <= 0}
                            name="Flutterwave USD"
                          />
                        )}
                      </div>
                    </div>

                    <div className="bg-blue-500/10 p-4 rounded-xl border border-blue-500/20 text-sm text-blue-400">
                      <p className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        {currency === "NGN"
                          ? "Your wallet will be credited instantly after successful payment."
                          : "USD payments are processed instantly via Flutterwave."}
                      </p>
                    </div>
                  </form>
                </div>
              )}
            </Card>

            {/* Transactions Card */}
            <Card className="bg-[#13242e] border-gray-700 overflow-hidden rounded-xl">
              <div
                className="flex justify-between items-center cursor-pointer p-6 border-b border-gray-700"
                onClick={() => setExpandedSection(expandedSection === "transactions" ? "" : "transactions")}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500/10 rounded-full">
                    <History className="w-5 h-5 text-purple-400" />
                  </div>
                  <h2 className="text-xl font-bold text-white">Recent Transactions</h2>
                </div>
                {expandedSection === "transactions" ? (
                  <ChevronUp className="text-gray-400" />
                ) : (
                  <ChevronDown className="text-gray-400" />
                )}
              </div>

              {expandedSection === "transactions" && (
                <div className="p-6 pt-4">
                  {overallLoading ? (
                    <div className="flex flex-col items-center justify-center h-48">
                      <Loader2 className="h-10 w-10 animate-spin text-yellow-400 mb-4" />
                      <p className="text-gray-400">Loading transactions...</p>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-2">
                        {currentTransactions.length > 0 ? (
                          currentTransactions.map((tx: any) => (
                            <TransactionItem key={tx._id} transaction={tx} />
                          ))
                        ) : (
                          <div className="text-center text-gray-400 py-12">
                            <div className="inline-flex p-4 bg-gray-800/50 rounded-full mb-4">
                              <History size={48} className="text-gray-600" />
                            </div>
                            <p className="text-lg font-medium text-white mb-2">
                              No transactions yet
                            </p>
                            <p className="text-sm text-gray-400">
                              Fund your wallet to see your transaction history here.
                            </p>
                          </div>
                        )}
                      </div>

                      {allTransactions.length > itemsPerPage && (
                        <div className="mt-6 pt-6 border-t border-gray-700">
                          <Pagination>
                            <PaginationContent className="flex flex-wrap gap-2 justify-center">
                              <PaginationItem>
                                <PaginationPrevious
                                  onClick={() => paginate(currentPage - 1)}
                                  className={`rounded-full bg-gray-800/50 border-gray-700 text-gray-400 hover:bg-yellow-500 hover:text-gray-900 ${currentPage === 1 ? "opacity-50 pointer-events-none" : ""
                                    }`}
                                />
                              </PaginationItem>
                              {Array.from({ length: totalPages }, (_, i) => (
                                <PaginationItem key={i}>
                                  <PaginationLink
                                    onClick={() => paginate(i + 1)}
                                    isActive={i + 1 === currentPage}
                                    className={`rounded-full ${i + 1 === currentPage
                                        ? "bg-yellow-500 text-gray-900 border-yellow-500"
                                        : "bg-gray-800/50 border-gray-700 text-gray-400 hover:bg-gray-700"
                                      }`}
                                  >
                                    {i + 1}
                                  </PaginationLink>
                                </PaginationItem>
                              ))}
                              <PaginationItem>
                                <PaginationNext
                                  onClick={() => paginate(currentPage + 1)}
                                  className={`rounded-full bg-gray-800/50 border-gray-700 text-gray-400 hover:bg-yellow-500 hover:text-gray-900 ${currentPage === totalPages ? "opacity-50 pointer-events-none" : ""
                                    }`}
                                />
                              </PaginationItem>
                            </PaginationContent>
                          </Pagination>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>

      {/* Backdrop for sidebar (if needed) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}

// Helper component for stat cards
const StatCard = ({ title, value, icon }: { title: string; value: string | number; icon: React.ReactNode }) => (
  <Card className="bg-[#13242e] border-gray-700 rounded-xl">
    <CardContent className="p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-400 text-sm">{title}</p>
          <p className="text-xl font-bold text-white mt-1">{value}</p>
        </div>
        <div className="p-2 bg-yellow-500/10 rounded-full">{icon}</div>
      </div>
    </CardContent>
  </Card>
);