/* eslint-disable @typescript-nextline-disable */
import { useState, useCallback, useEffect, useMemo } from "react";
import {
  CreditCard,
  Lock,
  Shield,
  CheckCircle,
  ArrowLeft,
  FileText,
  X,
  Loader2,
  Globe,
  RefreshCw,
  Wallet,
  Gift,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "./cart/CartContext";
import { usePaystackPayment } from "react-paystack";
import { useFlutterwave } from "flutterwave-react-v3";
import { toast } from "react-toastify";
import { useGetUserQuery } from "./redux/api/apiSlice";
import paystacklogo from "./assets/paystack.png";
import flutterwaveLogo from "./assets/flutterwave.png";
import {
  useCheckGiftEligibilityMutation,
  useCheckUserBooksMutation,
  useCreateOrderMutation,
  useVerifyPaymentMutation,
} from "./redux/features/purchaseEbookApi/purchaseApi";
import { useGetCurrenciesQuery } from "./redux/features/currencyApi/currencyApi";
import {
  useGetWalletQuery,
  useDebitWalletMutation,
} from "./redux/features/walletApi/walletApi";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface BookCheckResult {
  bookId: string;
  status: "available" | "already_owned" | "invalid";
  canBuy: boolean;
  reason: string;
  purchaseDate?: Date;
  format?: string;
}

interface CurrencyData {
  _id: string;
  name: string;
  currency: string;
  value: number; // Exchange rate from USD to this currency
  __v: number;
}

// Supported currencies for each payment method
const PAYSTACK_SUPPORTED_CURRENCIES = ["NGN"];
const FLUTTERWAVE_SUPPORTED_CURRENCIES = [
  "USD",
  "NGN",
  "KES",
  "GHS",
  "ZAR",
  "EUR",
  "GBP",
];

// Generate unique payment reference
const generatePaymentReference = () => {
  return `ebook_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, clearCart, removeFromCart } = useCart();
  const [createOrder] = useCreateOrderMutation();
  const [verifyPayment] = useVerifyPaymentMutation();
  const [debitWallet] = useDebitWalletMutation();

  // Add these mutations
  const [checkUserBooks] = useCheckUserBooksMutation();
  const [checkGiftEligibility, { isLoading: isCheckingGift }] =
    useCheckGiftEligibilityMutation();

  const { data: userProfile } = useGetUserQuery();

  const {
    data: walletData,
    refetch: refetchWallet,
    isLoading: loadingWalletBalance,
  } = useGetWalletQuery(userProfile?.user?._id, {
    skip: !userProfile?.user?._id,
  });

  const { data: locationsData, refetch: refetchCurrencies } =
    useGetCurrenciesQuery({});

  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyData | null>(
    null
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [orderComplete, setOrderComplete] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<any>(null);
  const [paymentReference, setPaymentReference] = useState<string>("");
  const [showWalletConfirm, setShowWalletConfirm] = useState(false);
  const [processingGateway, setProcessingGateway] = useState<string | null>(
    null
  );

  // Add these new states
  const [showBookCheck, setShowBookCheck] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [giftRecipientEmail, setGiftRecipientEmail] = useState("");
  const [isGiftPurchase, setIsGiftPurchase] = useState(false);
  const [giftRecipient, setGiftRecipient] = useState<any>(null);
  const [bookCheckResults, setBookCheckResults] = useState<BookCheckResult[]>(
    []
  );

  const [existingBooks, setExistingBooks] = useState<string[]>([]);
  const [canProceed, setCanProceed] = useState(true);
  console.log(canProceed)
  // NEW: gift error state
  const [giftError, setGiftError] = useState<string>("");

  // Tax configuration
  const TAX_RATE = 0.075; // 7.5% tax rate (adjust as needed)

  // Load selected currency from localStorage
  useEffect(() => {
    if (locationsData?.length > 0) {
      const savedCurrency = localStorage.getItem("selectedCountry");
      if (savedCurrency) {
        try {
          const parsedCurrency = JSON.parse(savedCurrency);
          if (parsedCurrency && parsedCurrency.currency) {
            const matchedCurrency =
              locationsData.find(
                (loc: CurrencyData) => loc.currency === parsedCurrency.currency
              ) || parsedCurrency;
            setSelectedCurrency(matchedCurrency);
          } else {
            setSelectedCurrency(locationsData[0]);
          }
        } catch (e) {
          console.error("Error parsing saved currency:", e);
          setSelectedCurrency(locationsData[0]);
        }
      } else {
        setSelectedCurrency(locationsData[0]);
      }
    }
  }, [locationsData]);

  // Add this function to check if user is trying to gift themselves
  const isSelfGifting = (recipientEmail: string) => {
    const currentUserEmail = userProfile?.user?.email;
    return (
      currentUserEmail &&
      recipientEmail.toLowerCase() === currentUserEmail.toLowerCase()
    );
  };

  // Also update the checkBooksBeforeCheckout function to be more specific
  const checkBooksBeforeCheckout = async () => {
    if (!userProfile?.user?.email || cart.length === 0) return true;

    // Only check for regular purchases, not gift purchases
    if (isGiftPurchase) {
      return true; // Skip book check for gift purchases
    }

    try {
      const bookIds = cart.map((item) => item.id);
      const result = await checkUserBooks({
        email: userProfile.user.email,
        bookIds,
      }).unwrap();

      if (result.success) {
        setBookCheckResults(result.bookCheckResults);
        setExistingBooks(result.existingBooks);
        setCanProceed(result.canProceed);

        // Show modal only if there are existing books AND it's NOT a gift purchase
        if (result.existingBooks.length > 0 && !isGiftPurchase) {
          setShowBookCheck(true);
          return false; // Can't proceed immediately for regular purchases
        }
      }
      return true; // Can proceed
    } catch (error) {
      console.error("Book check failed:", error);
      return true; // Proceed anyway if check fails
    }
  };

  // Also update when canceling a gift purchase
  const handleCancelGift = () => {
    setIsGiftPurchase(false);
    setGiftRecipient(null);
    setGiftRecipientEmail("");
    setGiftError(""); // clear error

    // After canceling gift, check if user owns any books in cart
    if (userProfile?.user?.email && cart.length > 0) {
      setTimeout(() => {
        checkBooksBeforeCheckout();
      }, 100);
    }
  };

  // Handle currency change
  const handleCurrencyChange = (currencyCode: string) => {
    const newCurrency = locationsData?.find(
      (c: CurrencyData) => c.currency === currencyCode
    );
    if (newCurrency) {
      setSelectedCurrency(newCurrency);
      localStorage.setItem("selectedCountry", JSON.stringify(newCurrency));
    }
  };

  // Handle refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([refetchCurrencies(), refetchWallet()]);
    } catch (error) {
      console.error("Error refreshing:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Calculate conversion rate between currencies
  const calculateConversionRate = useCallback(
    (fromCurrency: string, toCurrency: string): number => {
      if (fromCurrency === toCurrency) return 1;

      const fromData = locationsData?.find(
        (c: CurrencyData) => c.currency === fromCurrency
      );
      const toData = locationsData?.find(
        (c: CurrencyData) => c.currency === toCurrency
      );

      if (!fromData || !toData) return 1;

      // Convert from source currency to USD, then to target currency
      if (fromData.value > 0 && toData.value > 0) {
        const usdValue = 1 / fromData.value;
        return usdValue * toData.value;
      }

      return 1;
    },
    [locationsData]
  );

  // Calculate price in selected currency
  const getConvertedPrice = useCallback(
    (price: number, originalCurrency: string): number => {
      if (!selectedCurrency || price === 0) return price;

      if (originalCurrency === selectedCurrency.currency) {
        return price;
      }

      const conversionRate = calculateConversionRate(
        originalCurrency,
        selectedCurrency.currency
      );
      return price * conversionRate;
    },
    [selectedCurrency, calculateConversionRate]
  );

  // Format currency display
  const formatCurrencyDisplay = useCallback(
    (price: number, currency: string): string => {
      if (price === 0) return "FREE";

      try {
        return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
          style: "currency",
          currency: currency,
          minimumFractionDigits: currency === "NGN" ? 0 : 2,
          maximumFractionDigits: currency === "NGN" ? 0 : 2,
        }).format(price);
      } catch (error) {
        console.error("Error formatting currency:", error);
        // Fallback formatting
        if (currency === "NGN") {
          return `₦${Math.round(price).toLocaleString()}`;
        } else {
          return `$${price.toFixed(2)}`;
        }
      }
    },
    []
  );

  // Get item currency with fallback
  const getItemCurrency = useCallback((item: any): string => {
    return item.originalCurrency || "USD";
  }, []);

  // Calculate cart totals with tax logic
  const cartCalculations = useMemo(() => {
    if (cart.length === 0) {
      return {
        subtotal: 0,
        taxableSubtotal: 0,
        tax: 0,
        total: 0,
        hasFreeItems: false,
        freeItemsCount: 0,
        hasPaidItems: false,
        paidItemsCount: 0,
        convertedSubtotal: 0,
        convertedTaxableSubtotal: 0,
        convertedTax: 0,
        convertedTotal: 0,
        selectedCurrencyCode: selectedCurrency?.currency || "USD",
        shouldApplyTax: false,
      };
    }

    // Separate free and paid items
    const freeItems = cart.filter((item) => item.price === 0);
    const paidItems = cart.filter((item) => item.price > 0);

    const hasFreeItems = freeItems.length > 0;
    const freeItemsCount = freeItems.length;
    const hasPaidItems = paidItems.length > 0;
    const paidItemsCount = paidItems.length;

    // Only apply tax if there are paid items
    const shouldApplyTax = hasPaidItems;

    // Calculate in original currencies
    const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
    const taxableSubtotal = paidItems.reduce(
      (sum, item) => sum + item.price,
      0
    );
    const tax = shouldApplyTax ? taxableSubtotal * TAX_RATE : 0;
    const total = subtotal + tax;

    // Calculate in selected currency
    const convertedSubtotal = cart.reduce((sum, item) => {
      return sum + getConvertedPrice(item.price, getItemCurrency(item));
    }, 0);

    const convertedTaxableSubtotal = paidItems.reduce((sum, item) => {
      return sum + getConvertedPrice(item.price, getItemCurrency(item));
    }, 0);

    const convertedTax = shouldApplyTax
      ? convertedTaxableSubtotal * TAX_RATE
      : 0;
    const convertedTotal = convertedSubtotal + convertedTax;

    return {
      subtotal,
      taxableSubtotal,
      tax,
      total,
      hasFreeItems,
      freeItemsCount,
      hasPaidItems,
      paidItemsCount,
      convertedSubtotal,
      convertedTaxableSubtotal,
      convertedTax,
      convertedTotal,
      selectedCurrencyCode: selectedCurrency?.currency || "USD",
      shouldApplyTax,
    };
  }, [cart, selectedCurrency, getConvertedPrice, getItemCurrency]);

  // Check if payment method is available for selected currency
  const isPaymentMethodAvailable = useCallback(
    (method: string) => {
      if (!selectedCurrency) return false;

      if (method === "paystack") {
        return PAYSTACK_SUPPORTED_CURRENCIES.includes(
          selectedCurrency.currency
        );
      }

      if (method === "flutterwave") {
        return FLUTTERWAVE_SUPPORTED_CURRENCIES.includes(
          selectedCurrency.currency
        );
      }

      if (method === "wallet") {
        // Wallet only available for NGN and USD
        return ["NGN", "USD"].includes(selectedCurrency.currency);
      }

      return false;
    },
    [selectedCurrency]
  );

  // Determine payment currency based on method
  const getPaymentCurrency = useCallback(
    (method: string) => {
      if (method === "paystack") return "NGN";
      if (method === "flutterwave") {
        // Flutterwave can handle multiple currencies
        return selectedCurrency?.currency || "USD";
      }
      if (method === "wallet") {
        return selectedCurrency?.currency || "NGN";
      }
      return selectedCurrency?.currency || "USD";
    },
    [selectedCurrency]
  );

  // Calculate amount for payment gateway
  const getPaymentAmount = useCallback(
    (totalAmount: number, method: string): number => {
      if (totalAmount === 0) return 0;

      if (method === "paystack") {
        // Paystack requires amount in kobo (cents)
        return Math.round(totalAmount * 100);
      }

      // Flutterwave and wallet use amount as is
      return totalAmount;
    },
    []
  );

  // Get display price for item
  const getDisplayPrice = useCallback(
    (item: any): string => {
      if (item.price === 0) return "FREE";
      const convertedPrice = getConvertedPrice(
        item.price,
        getItemCurrency(item)
      );
      return formatCurrencyDisplay(
        convertedPrice,
        selectedCurrency?.currency || getItemCurrency(item)
      );
    },
    [
      getConvertedPrice,
      formatCurrencyDisplay,
      selectedCurrency,
      getItemCurrency,
    ]
  );

  // Get original price display
  const getOriginalPriceDisplay = useCallback(
    (item: any): string => {
      if (item.price === 0) return "FREE";
      return formatCurrencyDisplay(item.price, getItemCurrency(item));
    },
    [formatCurrencyDisplay, getItemCurrency]
  );

  // Check if any items need conversion
  const hasCurrencyConversion = useMemo(() => {
    if (!selectedCurrency || cart.length === 0) return false;
    return cart.some((item) => {
      const itemCurrency = getItemCurrency(item);
      return itemCurrency !== selectedCurrency.currency && item.price > 0;
    });
  }, [cart, selectedCurrency, getItemCurrency]);

  // Get wallet balance in payment currency
  const getWalletBalanceInPaymentCurrency = useCallback(() => {
    if (!walletData?.balance || !selectedCurrency) return 0;

    const paymentCurrency = selectedCurrency.currency;

    // If payment currency is NGN, return NGN balance (or 0 if undefined)
    if (paymentCurrency === "NGN") {
      return walletData.balance.NGN || 0;
    }

    // If payment currency is USD and USD balance exists, return it
    if (paymentCurrency === "USD" && walletData.balance.USD != null) {
      return walletData.balance.USD;
    }

    // For other currencies, convert from NGN using exchange rate
    const ngnBalance = walletData.balance.NGN || 0;
    const exchangeRate = selectedCurrency.value || 1;

    return ngnBalance / exchangeRate; // Convert NGN to selected currency
  }, [walletData, selectedCurrency]);

  // Check if wallet has sufficient balance for payment
  const hasSufficientWalletBalance = useCallback(() => {
    if (!paymentMethod || paymentMethod !== "wallet") return false;

    const walletBalance = getWalletBalanceInPaymentCurrency();
    return (
      walletBalance > 0 && walletBalance >= cartCalculations.convertedTotal
    );
  }, [
    paymentMethod,
    getWalletBalanceInPaymentCurrency,
    cartCalculations.convertedTotal,
  ]);

  // Create complete order data
  // Updated createOrderData function with better gift handling
  const createOrderData = useCallback(
    (method: string, paymentData: any) => {
      const paymentCurrency = getPaymentCurrency(method);
      const displayCurrency = selectedCurrency?.currency || "USD";

      const orderUserId =
        isGiftPurchase && giftRecipient
          ? giftRecipient.id
          : userProfile?.user?._id;

      const orderData: any = {
        items: cart.map((item) => ({
          book: item.id,
          title: item.title,
          author: item.author,
          price: item.price,
          originalCurrency: getItemCurrency(item),
          convertedPrice: getConvertedPrice(item.price, getItemCurrency(item)),
          displayCurrency: displayCurrency,
          image: item.image,
        })),
        user: orderUserId,
        billingAddress: {
          name: userProfile?.user?.firstName || "",
          email: userProfile?.user?.email || "",
          phone: userProfile?.user?.phoneNumber || "",
        },
        paymentMethod: method,
        paymentCurrency: paymentCurrency,
        displayCurrency: displayCurrency,
        subtotal: cartCalculations.convertedSubtotal,
        tax: cartCalculations.convertedTax,
        total: cartCalculations.convertedTotal,
        notes: `Purchase of ${cart.length} ebooks`,
        exchangeRate: selectedCurrency?.value || 1,
        taxRate: TAX_RATE,
        paymentReference:
          paymentData.reference ||
          paymentData.tx_ref ||
          generatePaymentReference(),
        paymentData: paymentData,
        status: "paid",
      };

      // Add gift recipient if this is a gift purchase
      if (isGiftPurchase && giftRecipient) {
        orderData.giftRecipient = {
          userId: giftRecipient.id,
          email: giftRecipient.email,
          name: `${giftRecipient.firstName} ${giftRecipient.lastName}`,
        };
        orderData.notes = `Gift purchase for ${giftRecipient.firstName} ${giftRecipient.lastName}`;
        orderData.isGift = true;

        // Add buyer info to gift data
        orderData.giftData = {
          from: {
            userId: userProfile?.user?._id,
            name:
              userProfile?.user?.firstName + " " + userProfile?.user?.lastName,
            email: userProfile?.user?.email,
          },
          to: {
            userId: giftRecipient.id,
            name: `${giftRecipient.firstName} ${giftRecipient.lastName}`,
            email: giftRecipient.email,
          },
          giftDate: new Date().toISOString(),
        };
      }

      return orderData;
    },
    [
      cart,
      userProfile,
      selectedCurrency,
      cartCalculations,
      getItemCurrency,
      getConvertedPrice,
      getPaymentCurrency,
      isGiftPurchase,
      giftRecipient,
    ]
  );

  // Handle successful verification
  const handleVerificationSuccess = useCallback(
    async (verificationResult: any) => {
      setCompletedOrder(verificationResult.data);
      setOrderComplete(true);
      clearCart();

      // Save payment details to localStorage for future reference
      const paymentDetails = {
        currency:
          verificationResult.data.order?.paymentCurrency ||
          selectedCurrency?.currency,
        amount: verificationResult.data.order?.total,
        tax: verificationResult.data.order?.tax,
        method: verificationResult.data.order?.paymentMethod,
        date: new Date().toISOString(),
        orderId: verificationResult.data.order?._id,
      };

      localStorage.setItem(
        "lastPaymentDetails",
        JSON.stringify(paymentDetails)
      );

      toast.success("Payment successful! Books added to your library.");
    },
    [clearCart, selectedCurrency]
  );

  // Common payment success handler - Create order AFTER successful payment
  // Update verifyPayment call to include gift data
  const handlePaymentSuccess = useCallback(
    async (response: any, method: string) => {
      setIsProcessing(true);

      try {
        // Create order data with payment response
        const orderData = createOrderData(method, response);

        // Create order in backend with payment data
        const orderResult = await createOrder(orderData).unwrap();

        if (!orderResult.success) {
          throw new Error(orderResult.message || "Failed to create order");
        }

        const order = orderResult.data.order;

        const orderUserId =
          isGiftPurchase && giftRecipient
            ? giftRecipient.id
            : userProfile?.user?._id;

        // Prepare verification data
        const verificationData: any = {
          orderId: order._id,
          userId: orderUserId,
          transactionId:
            response.transaction || response.transaction_id || response.id,
          paymentReference:
            response.reference || response.tx_ref || order.orderNumber,
          paymentMethod: method,
          paymentData: response,
          paymentCurrency: getPaymentCurrency(method),
          displayCurrency: selectedCurrency?.currency || "USD",
          amount: cartCalculations.convertedTotal,
          tax: cartCalculations.convertedTax,
          exchangeRate: selectedCurrency?.value || 1,
        };

        // Add gift recipient data if this is a gift purchase
        if (isGiftPurchase && giftRecipient) {
          verificationData.giftRecipient = {
            userId: giftRecipient.id,
            email: giftRecipient.email,
            name: `${giftRecipient.firstName} ${giftRecipient.lastName}`,
          };
        }

        // Verify the payment with order data
        const verificationResult = await verifyPayment(
          verificationData
        ).unwrap();

        if (verificationResult.success) {
          handleVerificationSuccess(verificationResult);
        } else {
          toast.error(
            verificationResult.message || "Payment verification failed"
          );
          setIsProcessing(false);
        }
      } catch (error: any) {
        console.error("Payment processing failed:", error);
        toast.error(
          error?.data?.message ||
          "Payment processing failed. Please contact support."
        );
        setIsProcessing(false);
      }
    },
    [
      createOrderData,
      createOrder,
      verifyPayment,
      userProfile,
      getPaymentCurrency,
      selectedCurrency,
      cartCalculations,
      handleVerificationSuccess,
      isGiftPurchase,
      giftRecipient,
    ]
  );

  // Handle wallet payment - Create order after successful wallet debit
  const handleWalletPayment = useCallback(async () => {
    if (cart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    setIsProcessing(true);
    setProcessingGateway("wallet");

    try {
      // Generate payment reference
      const ref = generatePaymentReference();
      setPaymentReference(ref);

      // First, debit the wallet
      const debitResult = await debitWallet({
        userId: userProfile?.user?._id,
        amount: cartCalculations.convertedTotal,
        currency: getPaymentCurrency("wallet"),
        description: `Purchase of ${cart.length} ebooks`,
        reference: ref,
      }).unwrap();

      if (!debitResult.success) {
        throw new Error(debitResult.message || "Wallet debit failed");
      }

      // Create mock payment response for verification
      const mockResponse = {
        status: "successful",
        transaction: ref,
        reference: ref,
        amount: cartCalculations.convertedTotal,
        currency: getPaymentCurrency("wallet"),
        message: "Wallet payment successful",
        timestamp: new Date().toISOString(),
      };

      // Now create order with the successful payment data
      await handlePaymentSuccess(mockResponse, "wallet");
      setShowWalletConfirm(false);
    } catch (error: any) {
      console.error("Wallet payment failed:", error);
      toast.error(
        error?.data?.message || error.message || "Wallet payment failed"
      );
      setIsProcessing(false);
      setProcessingGateway(null);
    }
  }, [
    cart,
    userProfile,
    cartCalculations,
    getPaymentCurrency,
    debitWallet,
    handlePaymentSuccess,
  ]);

  // Prepare Paystack config
  const paystackConfig: any = useMemo(() => {
    const ref = paymentReference || generatePaymentReference();
    return {
      reference: ref,
      email: userProfile?.user?.email || "",
      amount: getPaymentAmount(cartCalculations.convertedTotal, "paystack"),
      publicKey:
        import.meta.env.VITE_PAYSTACK_PUBLIC_KEY ||
        "pk_test_e6cc577914dad17f263f0931a46d69479f303c26",
      currency: getPaymentCurrency("paystack"),
      metadata: {
        userId: userProfile?.user?._id,
        displayCurrency: selectedCurrency?.currency || "USD",
        tax: cartCalculations.convertedTax,
        exchangeRate: selectedCurrency?.value || 1,
        cartItems: cart.length,
      },
      channels: ["card", "bank", "ussd", "qr", "mobile_money"],
    };
  }, [
    paymentReference,
    userProfile,
    cartCalculations,
    getPaymentAmount,
    getPaymentCurrency,
    selectedCurrency,
    cart.length,
  ]);

  // Initialize Paystack payment hook at top level
  const initializePaystackPayment = usePaystackPayment(paystackConfig);

  // Prepare Flutterwave config
  const flutterwaveConfig = useMemo(() => {
    const ref = paymentReference || generatePaymentReference();
    return {
      public_key:
        import.meta.env.VITE_FLUTTERWAVE_PUBLIC_KEY ||
        "FLWPUBK_TEST-0d2a38115eb6dd09950ac389603d6f2f-X",
      tx_ref: ref,
      amount: cartCalculations.convertedTotal,
      currency: getPaymentCurrency("flutterwave"),
      payment_options: "card, banktransfer, ussd, mobilemoney",
      customer: {
        email: userProfile?.user?.email || "",
        phone_number: userProfile?.user?.phoneNumber || "",
        name: userProfile?.user?.firstName || "",
      },
      customizations: {
        title: "Great Victor Ebooks",
        description: `Purchase of ${cart.length} ebooks`,
        logo: "https://your-logo-url.com/logo.png",
      },
      meta: {
        userId: userProfile?.user?._id,
        displayCurrency: selectedCurrency?.currency || "USD",
        tax: cartCalculations.convertedTax,
        exchangeRate: selectedCurrency?.value || 1,
        cartItems: cart.length,
      },
    };
  }, [
    paymentReference,
    cartCalculations,
    getPaymentCurrency,
    userProfile,
    selectedCurrency,
    cart.length,
  ]);

  // Initialize Flutterwave hook at top level
  const handleFlutterwave = useFlutterwave(flutterwaveConfig);

  // FIXED: Handle Paystack payment - Show payment popup first
  const handlePaystackCheckout = useCallback(() => {
    if (cart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    if (!isPaymentMethodAvailable("paystack")) {
      toast.error("Paystack is not available for the selected currency");
      return;
    }

    setProcessingGateway("paystack");

    const ref = generatePaymentReference();
    setPaymentReference(ref);

    // Initialize payment popup
    initializePaystackPayment({
      onSuccess: (response: any) => {
        // Handle successful payment response
        handlePaymentSuccess(response, "paystack");
      },
      onClose: () => {
        setProcessingGateway(null);
        toast.info("Payment cancelled");
      },
    });
  }, [
    cart,
    isPaymentMethodAvailable,
    initializePaystackPayment,
    handlePaymentSuccess,
  ]);

  // FIXED: Handle Flutterwave payment - Show payment popup first
  const handleFlutterwaveCheckout = useCallback(() => {
    if (cart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    if (!isPaymentMethodAvailable("flutterwave")) {
      toast.error("Flutterwave is not available for the selected currency");
      return;
    }

    setProcessingGateway("flutterwave");

    const ref = generatePaymentReference();
    setPaymentReference(ref);

    // Trigger Flutterwave payment
    handleFlutterwave({
      callback: (response: any) => {
        if (response.status === "successful") {
          handlePaymentSuccess(response, "flutterwave");
        } else {
          toast.error("Payment was not successful");
          setProcessingGateway(null);
        }
      },
      onClose: () => {
        setProcessingGateway(null);
        toast.info("Payment cancelled");
      },
    });
  }, [
    cart,
    isPaymentMethodAvailable,
    handleFlutterwave,
    handlePaymentSuccess,
  ]);

  useEffect(() => {
    if (cart.length === 0 && !orderComplete) {
      toast.info("Your cart is empty. Redirecting to ebooks...");
      const timer = setTimeout(() => {
        navigate("/all-books");
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [cart, orderComplete, navigate]);

  // Handle free checkout - Direct order creation for free items
  const handleFreeCheckout = useCallback(async () => {
    if (cart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    setIsProcessing(true);

    try {
      // For free checkout, we can create order directly
      const orderData = createOrderData("free", { free: true });
      const orderResult = await createOrder(orderData).unwrap();

      if (!orderResult.success) {
        throw new Error(orderResult.message || "Failed to create order");
      }

      const verificationResult = await verifyPayment({
        orderId: orderResult.data.order._id,
        paymentMethod: "free",
        userId: userProfile?.user?._id,
        paymentData: { free: true },
        paymentCurrency: selectedCurrency?.currency || "USD",
        displayCurrency: selectedCurrency?.currency || "USD",
        amount: 0,
        tax: 0,
        exchangeRate: selectedCurrency?.value || 1,
      }).unwrap();

      if (verificationResult.success) {
        handleVerificationSuccess(verificationResult);
      } else {
        toast.error(verificationResult.message || "Verification failed");
      }
    } catch (error: any) {
      console.error("Free checkout failed:", error);
      toast.error(
        error?.data?.message || error.message || "Failed to complete checkout"
      );
    } finally {
      setIsProcessing(false);
    }
  }, [
    cart,
    createOrderData,
    createOrder,
    verifyPayment,
    userProfile,
    selectedCurrency,
    handleVerificationSuccess,
  ]);

  // Update the handleCheckout function to handle both cases
  const handleCheckout = async () => {
    if (!paymentMethod) {
      toast.error("Please select a payment method");
      return;
    }

    // For regular purchases (not gifting), check if user already owns books
    if (!isGiftPurchase) {
      const canProceed = await checkBooksBeforeCheckout();
      if (!canProceed) {
        return; // Show "Books Already Owned" modal for regular purchases
      }
    }

    // For gift purchases, skip the book check since buyer doesn't need to own the books
    // The gift recipient check already happened in handleGiftRecipientSearch

    if (cartCalculations.convertedTotal === 0) {
      handleFreeCheckout();
    } else if (paymentMethod === "paystack") {
      handlePaystackCheckout();
    } else if (paymentMethod === "flutterwave") {
      handleFlutterwaveCheckout();
    } else if (paymentMethod === "wallet") {
      setShowWalletConfirm(true);
    }
  };

  // Add function to remove existing books from cart
  // Update removeExistingBooksFromCart to handle both cases
  const removeExistingBooksFromCart = () => {
    existingBooks.forEach((bookId) => {
      removeFromCart(bookId);
    });

    if (isGiftPurchase) {
      toast.info(
        `Removed ${existingBooks.length} book(s) that recipient already owns`
      );
      // After removing, proceed with gift purchase
      setIsGiftPurchase(true);
      setShowBookCheck(false);
      setShowGiftModal(false);

      // Update giftRecipient to reflect removal
      if (giftRecipient) {
        setGiftRecipient({
          ...giftRecipient,
          existingBooks: [],
        });
      }
    } else {
      toast.info(`Removed ${existingBooks.length} book(s) you already own`);
      setShowBookCheck(false);
    }
  };

  // Add function to check gift eligibility
  // Updated handleGiftRecipientSearch function with self-gifting check and error display
  const handleGiftRecipientSearch = async () => {
    if (!giftRecipientEmail) {
      setGiftError("Please enter recipient email");
      return;
    }

    // Check if user is trying to gift themselves
    if (isSelfGifting(giftRecipientEmail)) {
      setGiftError("You can't gift books to yourself!");
      return;
    }

    setGiftError(""); // clear previous error
    try {
      const bookIds = cart.map((item) => item.id);
      const result = await checkGiftEligibility({
        email: giftRecipientEmail,
        bookIds,
      }).unwrap();

      if (result.success) {
        setGiftRecipient({
          ...result.user,
          existingBooks: result.existingBooks || [],
        });
        setGiftError("");

        // If recipient already owns some books, show info
        if (result.existingBooks.length > 0) {
          toast.info(
            `Recipient already owns ${result.existingBooks.length} book(s)`
          );

          const giftBookCheckResults: any = bookIds.map((bookId) => {
            const isOwned = result.existingBooks.includes(bookId);
            return {
              bookId,
              status: isOwned ? "already_owned" : "available",
              canBuy: !isOwned,
              reason: isOwned
                ? "Recipient already owns this book"
                : "Recipient does not own this book",
            };
          });

          setBookCheckResults(giftBookCheckResults);
          setExistingBooks(result.existingBooks);

          // Show modal but with gift context
          setIsGiftPurchase(true);
          setShowBookCheck(true);
          return; // Wait for user to confirm removal
        }

        // If recipient doesn't own any books, proceed with gift
        setIsGiftPurchase(true);
        setShowGiftModal(false);
        toast.success(
          `Gifting to ${result.user.firstName} ${result.user.lastName}`
        );
      } else {
        // Handle case where success is false but not an exception
        setGiftError(result.message || "Unable to check gift eligibility");
        setGiftRecipient(null);
      }
    } catch (error: any) {
      console.error("Gift check failed:", error);
      const errorMessage =
        error?.data?.message || error?.message || "Unable to check gift eligibility";
      setGiftError(errorMessage);
      setGiftRecipient(null);
    }
  };

  // Reset gift modal state when opening
  const handleOpenGiftModal = () => {
    setGiftRecipientEmail("");
    setGiftRecipient(null);
    setGiftError("");
    setShowGiftModal(true);
  };

  // Fix for displaying purchased books in success screen
  const purchasedBooks =
    completedOrder?.purchasedBooks || completedOrder?.library || [];

  if (orderComplete && completedOrder) {
    return (
      <div className="min-h-screen bg-[#1b2e39] py-20">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center">
            <CheckCircle className="w-24 h-24 text-green-400 mx-auto mb-6" />
            <h1 className="text-4xl font-bold text-white mb-4">
              Order Complete!
            </h1>
            <p className="text-gray-300 mb-8">
              Thank you for your purchase. Your ebooks are now available in your
              library.
            </p>

            <div className="bg-[#13242e] rounded-2xl p-8 max-w-lg mx-auto mb-8 border border-gray-700">
              <h3 className="text-xl font-bold text-white mb-4">
                Your Purchase Details
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-400">Order Number:</span>
                  <span className="text-white font-mono">
                    {completedOrder.order?.orderNumber}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Subtotal:</span>
                  <span className="text-white">
                    {formatCurrencyDisplay(
                      completedOrder.order?.subtotal || 0,
                      completedOrder.order?.displayCurrency || "USD"
                    )}
                  </span>
                </div>
                {completedOrder.order?.tax > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">
                      Tax (
                      {completedOrder.order?.taxRate
                        ? completedOrder.order.taxRate * 100
                        : TAX_RATE * 100}
                      %):
                    </span>
                    <span className="text-white">
                      {formatCurrencyDisplay(
                        completedOrder.order?.tax || 0,
                        completedOrder.order?.displayCurrency || "USD"
                      )}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-gray-700 pt-2">
                  <span className="text-gray-400 font-medium">Total Paid:</span>
                  <span className="text-white font-bold text-lg">
                    {formatCurrencyDisplay(
                      completedOrder.order?.total || 0,
                      completedOrder.order?.paymentCurrency || "USD"
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Payment Method:</span>
                  <span className="text-white capitalize">
                    {completedOrder.order?.paymentMethod}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Payment Currency:</span>
                  <span className="text-white">
                    {completedOrder.order?.paymentCurrency}
                  </span>
                </div>
                {completedOrder.order?.exchangeRate &&
                  completedOrder.order?.exchangeRate !== 1 && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Exchange Rate:</span>
                      <span className="text-white">
                        1 USD = {completedOrder.order.exchangeRate}{" "}
                        {completedOrder.order.paymentCurrency}
                      </span>
                    </div>
                  )}
                <div className="flex justify-between">
                  <span className="text-gray-400">Date:</span>
                  <span className="text-white">
                    {new Date(
                      completedOrder.order?.completedAt || new Date()
                    ).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-[#13242e] rounded-2xl p-8 max-w-lg mx-auto mb-8 border border-gray-700">
              <h3 className="text-xl font-bold text-white mb-4">
                Purchased Books
              </h3>
              <div className="space-y-4">
                {purchasedBooks.map((item: any, index: number) => (
                  <div
                    key={item.id || index}
                    className="flex items-center gap-4 p-4 bg-gray-800/30 rounded-lg"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-12 h-12 rounded object-cover"
                    />
                    <div className="flex-1 text-left">
                      <h4 className="font-medium text-white">{item.title}</h4>
                      <p className="text-gray-400 text-sm">{item.author}</p>
                    
                    </div>
                 
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/all-books">
                <button className="px-8 py-3 border-2 border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 rounded-full transition-colors">
                  Browse More Ebooks
                </button>
              </Link>
              <Link to="/my-dashboard">
                <button className="px-8 py-3 bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-full transition-all duration-300">
                  Go to My Library
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1b2e39] py-10 lg:py-20">
      {/* Book Check Modal (shadcn Dialog) */}
      <Dialog open={showBookCheck} onOpenChange={setShowBookCheck}>
        <DialogContent className="sm:max-w-lg bg-[#1b2e39] border-gray-700 text-white !rounded-xl">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-yellow-400" />
              {isGiftPurchase
                ? "Recipient Already Owns These Books"
                : "Books Already Owned"}
            </DialogTitle>
            <DialogDescription className="text-gray-300">
              {isGiftPurchase
                ? "The recipient already owns some of these books. These cannot be gifted."
                : "You already own some books in your cart. These cannot be purchased again."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 max-h-64 overflow-y-auto">
            {bookCheckResults
              .filter((result) => !result.canBuy)
              .map((result, index) => {
                const bookInCart = cart.find(
                  (item) => item.id === result.bookId
                );
                const bookTitle = bookInCart?.title || "Unknown Book";
                const bookAuthor = bookInCart?.author || "Unknown Author";
                const bookImage = bookInCart?.image;

                return (
                  <div
                    key={index}
                    className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg"
                  >
                    <div className="flex items-start gap-3">
                      {bookImage && (
                        <img
                          src={bookImage}
                          alt={bookTitle}
                          className="w-12 h-12 rounded object-cover flex-shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="font-medium text-white truncate">
                              {bookTitle}
                            </div>
                            <div className="text-gray-300 text-sm truncate">
                              by {bookAuthor}
                            </div>
                            <div className="text-red-300 text-sm mt-1">
                              {result.reason}
                            </div>
                            {result.purchaseDate && (
                              <div className="text-gray-400 text-xs mt-1">
                                Purchased:{" "}
                                {new Date(
                                  result.purchaseDate
                                ).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                          <div className="px-2 py-1 bg-red-500/20 text-red-400 text-xs rounded-full whitespace-nowrap ml-2">
                            Already Owned
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>

          <div className="bg-blue-900/20 rounded-lg p-4 border border-blue-700/30">
            <p className="text-blue-300 text-sm">
              {isGiftPurchase
                ? "These books cannot be gifted since the recipient already owns them. They will be removed from your cart."
                : "You cannot purchase books you already own. These books will be removed from your cart."}
            </p>
            <p className="text-blue-300 text-xs mt-1">
              {bookCheckResults.filter((result) => !result.canBuy).length}{" "}
              book(s) will be removed.
            </p>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowBookCheck(false)}
              className="border-gray-700 text-gray-300 hover:bg-gray-800 rounded-full"
            >
              Cancel
            </Button>
            <Button
              onClick={removeExistingBooksFromCart}
              className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full"
            >
              Remove and Continue
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Gift Purchase Modal (shadcn Dialog) - Updated with error display */}
      <Dialog open={showGiftModal} onOpenChange={setShowGiftModal}>
        <DialogContent className="sm:max-w-lg bg-[#1b2e39] border-gray-700 text-white  md:!rounded-[10px]">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Gift className="w-5 h-5 text-green-400" />
              Gift This Purchase
            </DialogTitle>
            <DialogDescription className="text-gray-300">
              Enter the email of the person you want to gift these books to.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Recipient Email
              </label>
              <input
                type="email"
                value={giftRecipientEmail}
                onChange={(e) => {
                  setGiftRecipientEmail(e.target.value);
                  setGiftError(""); // clear error on typing
                }}
                placeholder="friend@example.com"
                className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              />
              <p className="text-gray-400 text-xs mt-1">
                We'll check if the recipient already owns any of these books.
              </p>
              {giftError && (
                <div className="mt-2 p-2 bg-red-500/20 border border-red-500/30 rounded text-red-300 text-sm">
                  {giftError}
                </div>
              )}
            </div>

            {giftRecipient && !giftError && (
              <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center">
                    <span className="text-green-400 font-bold">
                      {giftRecipient.firstName?.[0]}
                      {giftRecipient.lastName?.[0]}
                    </span>
                  </div>
                  <div>
                    <div className="font-medium text-white">
                      {giftRecipient.firstName} {giftRecipient.lastName}
                    </div>
                    <div className="text-green-300 text-sm">
                      {giftRecipient.email}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowGiftModal(false);
                setGiftRecipient(null);
                setGiftError("");
              }}
              className="border-gray-700 text-gray-300 hover:bg-gray-800 rounded-full"
            >
              Cancel
            </Button>
            <Button
              onClick={handleGiftRecipientSearch}
              disabled={isCheckingGift || !giftRecipientEmail}
              className="bg-green-600 hover:bg-green-700 text-white rounded-full"
            >
              {isCheckingGift ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Checking...
                </>
              ) : giftRecipient ? (
                "Confirm Recipient"
              ) : (
                "Check Recipient"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="max-w-6xl mx-auto px-4">
        <Link
          to="/"
          className="inline-flex items-center text-yellow-400 hover:text-yellow-300 mb-8"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Ebooks
        </Link>

        {cart.length === 0 && !orderComplete && (
          <div className="max-w-6xl mx-auto px-4 mb-8">
            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-yellow-400">
                    <Gift className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-medium text-white">
                      Your cart is empty
                    </div>
                    <div className="text-yellow-300 text-sm">
                      Redirecting to ebooks in a moment...
                    </div>
                  </div>
                </div>
                <div className="text-yellow-400">
                  <Loader2 className="w-5 h-5 animate-spin" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Currency Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Checkout</h1>
            <p className="text-gray-400">Complete your purchase securely</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-yellow-400" />
              <span className="text-sm text-gray-300">Display prices in:</span>
            </div>
            <Select
              value={selectedCurrency?.currency}
              onValueChange={handleCurrencyChange}
            >
              <SelectTrigger className="w-48 bg-gray-800/50 border-gray-700 rounded-full text-white text-sm h-9">
                <SelectValue>
                  {selectedCurrency ? (
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        {selectedCurrency.currency}
                      </span>
                      <span className="text-xs text-gray-400">
                        ({selectedCurrency.name})
                      </span>
                    </div>
                  ) : (
                    "Select Currency"
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="bg-[#13242e] border-gray-700 text-white rounded-xl">
                {locationsData?.map((currency: CurrencyData) => (
                  <SelectItem
                    key={currency._id}
                    value={currency.currency}
                    className="text-sm"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span>
                        {currency.currency} - {currency.name}
                      </span>
                      <span className="text-xs text-yellow-400">
                        1 USD = {currency.value.toFixed(2)}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <button
              onClick={handleRefresh}
              className="p-1.5 hover:bg-white/10 rounded-full transition-colors"
              title="Refresh currencies"
              disabled={isRefreshing}
            >
              <RefreshCw
                className={`w-4 h-4 text-gray-400 ${isRefreshing ? "animate-spin" : ""
                  }`}
              />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Summary */}
          <div className="lg:col-span-2 space-y-8">
            {/* Payment Method */}
            <div className="bg-[#13242e] rounded-2xl p-6 border border-gray-700">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <CreditCard className="w-6 h-6 text-yellow-400" />
                Payment Method
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {/* Paystack Button */}
                {isPaymentMethodAvailable("paystack") && (
                  <button
                    onClick={() => setPaymentMethod("paystack")}
                    className={`p-4 rounded-xl border-2 transition-all ${paymentMethod === "paystack"
                        ? "border-yellow-400 bg-yellow-400/10"
                        : "border-gray-700 hover:border-gray-600"
                      }`}
                    disabled={isProcessing}
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={paystacklogo}
                        alt="Paystack"
                        className="w-6 h-6"
                      />
                      <div className="text-left">
                        <div className="font-medium text-white">Paystack</div>
                        <div className="text-gray-400 text-sm">
                          Card, Bank Transfer
                        </div>
                      </div>
                    </div>
                    {processingGateway === "paystack" && (
                      <div className="text-xs text-yellow-400 mt-2">
                        Initializing payment...
                      </div>
                    )}
                  </button>
                )}

                {/* Flutterwave Button */}
                {isPaymentMethodAvailable("flutterwave") && (
                  <button
                    onClick={() => setPaymentMethod("flutterwave")}
                    className={`p-4 rounded-xl border-2 transition-all ${paymentMethod === "flutterwave"
                        ? "border-yellow-400 bg-yellow-400/10"
                        : "border-gray-700 hover:border-gray-600"
                      }`}
                    disabled={isProcessing}
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={flutterwaveLogo}
                        alt="Flutterwave"
                        className="w-6 h-6"
                      />
                      <div className="text-left">
                        <div className="font-medium text-white">
                          Flutterwave
                        </div>
                        <div className="text-gray-400 text-sm">
                          Card, Mobile Money
                        </div>
                      </div>
                    </div>
                    {processingGateway === "flutterwave" && (
                      <div className="text-xs text-yellow-400 mt-2">
                        Initializing payment...
                      </div>
                    )}
                  </button>
                )}

                {/* Wallet Button */}
                {isPaymentMethodAvailable("wallet") && (
                  <button
                    onClick={() => setPaymentMethod("wallet")}
                    className={`p-4 rounded-xl border-2 transition-all ${paymentMethod === "wallet"
                        ? "border-yellow-400 bg-yellow-400/10"
                        : "border-gray-700 hover:border-gray-600"
                      }`}
                    disabled={loadingWalletBalance || isProcessing}
                  >
                    <div className="flex items-center gap-3">
                      <Wallet className="w-6 h-6 text-blue-400" />
                      <div className="text-left">
                        <div className="font-medium text-white">Wallet</div>
                        <div className="text-gray-400 text-sm">
                          Balance:{" "}
                          {loadingWalletBalance
                            ? "Loading..."
                            : formatCurrencyDisplay(
                              getWalletBalanceInPaymentCurrency(),
                              selectedCurrency?.currency || "USD"
                            )}
                        </div>
                      </div>
                    </div>
                  </button>
                )}

                {/* Show message if no payment methods are available */}
                {!isPaymentMethodAvailable("paystack") &&
                  !isPaymentMethodAvailable("flutterwave") &&
                  !isPaymentMethodAvailable("wallet") && (
                    <div className="md:col-span-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="text-red-400">
                          <CreditCard className="w-6 h-6" />
                        </div>
                        <div className="text-left">
                          <div className="font-medium text-white">
                            No Payment Methods Available
                          </div>
                          <div className="text-red-300 text-sm">
                            No payment methods are available for{" "}
                            {selectedCurrency?.currency} currency. Please select
                            a different currency.
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
              </div>

              {/* Tax Information */}
              {cartCalculations.hasPaidItems &&
                cartCalculations.shouldApplyTax && (
                  <div className="bg-amber-900/20 rounded-xl p-4 mb-4 border border-amber-700/30">
                    <div className="text-sm">
                      <div className="text-amber-400 mb-1 flex items-center gap-2">
                        <span className="font-medium">Tax Applied</span>
                      </div>
                      <div className="text-amber-300">
                        A {TAX_RATE * 100}% tax is applied to paid items. Free
                        items are tax-exempt.
                      </div>
                    </div>
                  </div>
                )}

              {/* Currency Info */}
              {hasCurrencyConversion && selectedCurrency && (
                <div className="bg-gray-800/30 rounded-xl p-4 mb-4 border border-gray-700/30">
                  <div className="text-sm">
                    <div className="text-gray-400 mb-2">
                      Currency Conversion
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">
                        Prices converted to:
                      </span>
                      <span className="font-medium text-white">
                        {selectedCurrency.currency}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Selected Payment Method Info */}
              {paymentMethod && cartCalculations.convertedTotal > 0 && (
                <div className="bg-blue-900/20 rounded-xl p-4 border border-blue-700/30">
                  <div className="text-sm">
                    <div className="text-blue-400 mb-1 flex items-center gap-2">
                      <span className="font-medium">
                        Selected: {paymentMethod.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-blue-300">
                      {paymentMethod === "paystack" &&
                        "You will be redirected to Paystack payment page"}
                      {paymentMethod === "flutterwave" &&
                        "You will be redirected to Flutterwave payment page"}
                      {paymentMethod === "wallet" &&
                        `You will pay from your wallet balance`}
                      {paymentMethod === "wallet" &&
                        !hasSufficientWalletBalance() && (
                          <span className="text-red-400 ml-2">
                            (Insufficient balance)
                          </span>
                        )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Security */}
            <div className="bg-[#13242e] rounded-2xl p-6 border border-gray-700">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Lock className="w-6 h-6 text-green-400" />
                Secure Checkout
              </h3>
              <p className="text-gray-400 mb-4">
                Your payment is processed securely. We never store your card
                details. All transactions are encrypted and PCI DSS compliant.
              </p>
              <div className="flex items-center gap-4 text-sm text-gray-400">
                <Shield className="w-4 h-4" />
                <span>PCI DSS Level 1 Certified</span>
                <Lock className="w-4 h-4" />
                <span>256-bit SSL Encryption</span>
              </div>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="space-y-6">
            <div className="bg-[#13242e] rounded-2xl p-6 border border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white">Order Summary</h3>
                <div className="flex flex-col items-end">
                  <span className="px-3 py-1 bg-yellow-500/10 text-yellow-400 rounded-full text-sm mb-1">
                    {cart.length} {cart.length === 1 ? "book" : "books"}
                  </span>
                  {cartCalculations.hasFreeItems &&
                    cartCalculations.hasPaidItems && (
                      <span className="text-xs text-gray-400">
                        ({cartCalculations.freeItemsCount} free +{" "}
                        {cartCalculations.paidItemsCount} paid)
                      </span>
                    )}
                </div>
              </div>

              <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
                {cart.map((item) => {
                  const displayPrice = getDisplayPrice(item);
                  const originalPrice = getOriginalPriceDisplay(item);
                  const itemCurrency = getItemCurrency(item);
                  const needsConversion =
                    selectedCurrency &&
                    itemCurrency !== selectedCurrency.currency &&
                    item.price > 0;

                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-10 h-10 rounded object-cover"
                        />
                        <div className="flex-1">
                          <h4 className="font-medium text-white text-sm line-clamp-1">
                            {item.title}
                          </h4>
                          <p className="text-gray-400 text-xs">{item.author}</p>
                          {needsConversion && item.price > 0 && (
                            <p className="text-gray-500 text-xs mt-1">
                              {originalPrice} originally
                            </p>
                          )}
                          {item.price === 0 && (
                            <span className="inline-flex items-center px-2 py-0.5 bg-green-500/20 text-green-400 text-xs rounded-full mt-1">
                              <Gift className="w-3 h-3 mr-1" />
                              Free
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div
                          className={`font-bold ${item.price === 0 ? "text-green-400" : "text-white"
                            }`}
                        >
                          {displayPrice}
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-red-400 hover:text-red-300 text-xs flex items-center gap-1 mt-1 rounded-full px-2 py-1 hover:bg-red-500/10"
                          title="Remove item"
                        >
                          <X className="w-3 h-3" />
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-3 pt-6 border-t border-gray-700">
                <div className="flex justify-between text-gray-300">
                  <span>Subtotal</span>
                  <span>
                    {formatCurrencyDisplay(
                      cartCalculations.convertedSubtotal,
                      cartCalculations.selectedCurrencyCode
                    )}
                  </span>
                </div>

                {/* Tax Calculation */}
                {cartCalculations.shouldApplyTax &&
                  cartCalculations.convertedTax > 0 && (
                    <div className="flex justify-between text-gray-300">
                      <span>Tax ({TAX_RATE * 100}%)</span>
                      <span>
                        {formatCurrencyDisplay(
                          cartCalculations.convertedTax,
                          cartCalculations.selectedCurrencyCode
                        )}
                        <span className="text-xs text-gray-500 ml-2">
                          (on{" "}
                          {formatCurrencyDisplay(
                            cartCalculations.convertedTaxableSubtotal,
                            cartCalculations.selectedCurrencyCode
                          )}
                          )
                        </span>
                      </span>
                    </div>
                  )}

                {cartCalculations.hasFreeItems && (
                  <div className="flex justify-between text-gray-300">
                    <span>Free Items</span>
                    <span className="text-green-400">
                      {cartCalculations.freeItemsCount} item
                      {cartCalculations.freeItemsCount !== 1 ? "s" : ""}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-2xl font-bold text-white pt-3 border-t border-gray-700">
                  <span>Total</span>
                  <span>
                    {formatCurrencyDisplay(
                      cartCalculations.convertedTotal,
                      cartCalculations.selectedCurrencyCode
                    )}
                  </span>
                </div>

                {hasCurrencyConversion && (
                  <div className="text-sm text-gray-400 mt-2">
                    Converted to {selectedCurrency?.currency}
                  </div>
                )}

                {paymentMethod && cartCalculations.convertedTotal > 0 && (
                  <div className="text-sm text-gray-400">
                    Payment in: {getPaymentCurrency(paymentMethod)}
                  </div>
                )}

                {cartCalculations.hasPaidItems &&
                  cartCalculations.shouldApplyTax && (
                    <div className="text-xs text-gray-500 pt-2 border-t border-gray-700/30">
                      Tax applied only to paid items. Free items are tax-exempt.
                    </div>
                  )}
              </div>
            </div>

            {/* Gift Section */}
            <div className="bg-[#13242e] rounded-2xl p-6 border border-gray-700">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Gift className="w-5 h-5 text-green-400" />
                {isGiftPurchase
                  ? "Gifting This Purchase"
                  : "Gift This Purchase"}
              </h3>

              {isGiftPurchase && giftRecipient ? (
                <div className="mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                  <div className="flex flex-col items-center justify-between">
                    <div>
                      <div className="font-medium text-white">
                        Gifting to: {giftRecipient.firstName}{" "}
                        {giftRecipient.lastName}
                      </div>
                      <div className="text-green-300 text-sm">
                        {giftRecipient.email}
                      </div>
                      {existingBooks.length > 0 && (
                        <div className="text-amber-300 text-xs mt-1">
                          ⚠️ You own {existingBooks.length} book(s) in cart, but
                          that's OK when gifting
                        </div>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleCancelGift}
                      className="text-red-400 hover:text-red-300 rounded-full"
                    >
                      Cancel Gift
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  onClick={handleOpenGiftModal}
                  variant="outline"
                  className="w-full border-green-500 text-green-400 hover:bg-green-500/10 hover:text-green-300 rounded-full"
                >
                  <Gift className="w-4 h-4 mr-2" />
                  Gift to Someone Else
                </Button>
              )}

              <p className="text-gray-400 text-sm mt-3">
                {isGiftPurchase
                  ? "Books will be added to the recipient's library instead of yours."
                  : "Perfect for birthdays, holidays, or any special occasion."}
              </p>

              {isGiftPurchase && existingBooks.length > 0 && (
                <div className="mt-2 p-2 bg-blue-500/10 border border-blue-500/20 rounded">
                  <p className="text-blue-300 text-xs">
                    📚 Since you're gifting, it's OK that you already own some
                    of these books.
                  </p>
                </div>
              )}
            </div>

            {/* Purchase Agreement */}
            <div className="bg-[#13242e] rounded-2xl p-6 border border-gray-700">
              <div className="flex items-start gap-3 mb-4">
                <FileText className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-1" />
                <p className="text-gray-400 text-sm">
                  By completing your purchase, you agree to our Terms of Service
                  and confirm that you've read our Privacy Policy. All sales are
                  final.
                </p>
              </div>

              <div className="space-y-3">
                {cart.length > 0 && (
                  <button
                    onClick={clearCart}
                    disabled={isProcessing}
                    className="w-full px-4 py-3 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-full shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    Clear All Items
                  </button>
                )}

                <button
                  onClick={handleCheckout}
                  disabled={
                    isProcessing ||
                    cart.length === 0 ||
                    !paymentMethod ||
                    (paymentMethod === "wallet" &&
                      !hasSufficientWalletBalance())
                  }
                  className={`w-full py-4 rounded-full font-bold text-lg transition-all duration-300 flex items-center justify-center gap-2 ${isProcessing ||
                      cart.length === 0 ||
                      !paymentMethod ||
                      (paymentMethod === "wallet" &&
                        !hasSufficientWalletBalance())
                      ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                      : "bg-yellow-500 hover:bg-yellow-600 text-gray-900 transform hover:scale-[1.02] shadow-lg"
                    }`}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processing...
                    </>
                  ) : processingGateway ? (
                    `Initializing ${processingGateway}...`
                  ) : cartCalculations.convertedTotal === 0 ? (
                    "Get Free Books"
                  ) : (
                    `Pay ${formatCurrencyDisplay(
                      cartCalculations.convertedTotal,
                      getPaymentCurrency(paymentMethod || "")
                    )}`
                  )}
                </button>

                {paymentMethod === "wallet" &&
                  !hasSufficientWalletBalance() &&
                  cartCalculations.convertedTotal > 0 && (
                    <div className="text-center text-red-400 text-sm mt-2">
                      Insufficient wallet balance. Please add funds or choose
                      another payment method.
                    </div>
                  )}
              </div>

              <div className="mt-6 pt-6 border-t border-gray-700/30">
                <p className="text-gray-400 text-xs text-center">
                  📚 Each ebook can only be purchased once. You'll get lifetime
                  access.
                </p>
                {hasCurrencyConversion && (
                  <p className="text-gray-400 text-xs text-center mt-2">
                    💱 Prices are converted from original currency
                  </p>
                )}
                {cartCalculations.hasPaidItems &&
                  cartCalculations.shouldApplyTax && (
                    <p className="text-gray-400 text-xs text-center mt-2">
                      📋 {TAX_RATE * 100}% tax applied to paid items only
                    </p>
                  )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Wallet Confirmation Dialog */}
      <Dialog open={showWalletConfirm} onOpenChange={setShowWalletConfirm}>
        <DialogContent className="sm:max-w-md bg-[#1b2e39] border-gray-700 text-white">
          <DialogHeader>
            <DialogTitle className="text-white">Confirm Wallet Payment</DialogTitle>
            <DialogDescription className="text-gray-300">
              You are about to pay{" "}
              {formatCurrencyDisplay(
                cartCalculations.convertedTotal,
                getPaymentCurrency("wallet")
              )}
              from your wallet balance of{" "}
              {formatCurrencyDisplay(
                getWalletBalanceInPaymentCurrency(),
                selectedCurrency?.currency || "USD"
              )}
              .
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="flex items-center justify-between">
              <div className="text-gray-300">Amount:</div>
              <div className="font-bold text-white text-lg">
                {formatCurrencyDisplay(
                  cartCalculations.convertedTotal,
                  getPaymentCurrency("wallet")
                )}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="text-gray-300">Current Balance:</div>
              <div className="text-white">
                {formatCurrencyDisplay(
                  getWalletBalanceInPaymentCurrency(),
                  selectedCurrency?.currency || "USD"
                )}
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-gray-700 pt-2">
              <div className="text-gray-300">Remaining Balance:</div>
              <div className="text-green-400">
                {formatCurrencyDisplay(
                  getWalletBalanceInPaymentCurrency() -
                  cartCalculations.convertedTotal,
                  selectedCurrency?.currency || "USD"
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowWalletConfirm(false)}
              disabled={isProcessing}
              className="border-gray-700 text-gray-300 hover:bg-gray-800 rounded-full"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleWalletPayment}
              disabled={isProcessing}
              className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                "Confirm Payment"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}