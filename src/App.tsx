import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import NotFoundScreen from "./screens/NotFoundScreen";
import HomePage from "./HomePage";
import IsNotLoginAuth from "./redux/features/auth/IsNotLoginAuth";
import AdminRoute from "./redux/features/auth/AdminRoutes";
import CompleteLibrary from "./CompleteLibrary";
import BookDetail from "./BookDetail";
import ContactUs from "./ContactUs";
import AboutPage from "./AboutPage";
import LoginPage from "./LoginPage";
import CreateAccountPage from "./CreateAccountPage";
import UserLibraryPage from "./UserLibraryPage";
import EbookReaderPage from "./EbookReaderPage";
import AdminDashboard from "./screens/admin/adminGreatVictor/AdminDashboard";
import CreateBookForm from "./screens/books/CreateBookForm";
import ManageBooksTable from "./screens/books/ManageBooksTable";
import BookDetailPage from "./screens/books/BookDetailPage";
import EditBookPage from "./screens/books/EditBookPage";
import { useDispatch } from "react-redux";
import { useGetUserQuery } from "./redux/api/apiSlice";
import { useEffect, useState } from "react";
import { setCredentials } from "./redux/features/auth/authSlice";
import { Loader } from "lucide-react";
import ForgotPassword from "./screens/ForgotPassword";
import ResetPassword from "./screens/ResetPassword";
import OtpVerification from "./screens/OtpVerification";
import AdminLayout from "./screens/screenlayouts/AdminLayout";
import UserProfilePage from "./screens/UserProfilePage";
import EditProfilePage from "./screens/EditProfilePage";
import NotificationPage from "./screens/NotificationPage";
import { CartProvider } from "./cart/CartContext";
import CheckoutPage from "./Checkout";
import MessageAdminPanel from "./MessageAdminPanel";
import AdminFAQPage from "./AdminFaqPage";
import ManageCurrencies from "./ManageCurrencies";
import UserWallet from "./screens/UserWallet";
import ScrollToTop from "./components/scrolltop/ScrollToTop";
// import CookieConsentBanner from "./components/cookies/CookieConsentBanner";
import ChooseCurrency from "./components/ChooseCurrency";
import CurrencyChange from "./CurrencyChange";
import AllPurchase from "./AllPurchase";
import AllUsers from "./AllUsers";
import PurchasedBookDetailPage from "./screens/PurchasedBookDetailPage";
import UsersAllFavouritePage from "./screens/UsersAllFavouritePage";
import ManageNewsletter from "./ManageNewsletter";
import UserLayout from "./screens/screenlayouts/UserLayout";
import PublicPrivacy from "./screens/admin/privacy/PublicPrivacy";
import InventoryPage from "./screens/admin/inventory/InventoryPage";
import DashboardStats from "./screens/admin/accounts/DashboardStats";
import EbookReaderPagePdf from "./EbookReaderPagePdf";
import EbookReaderPagePdfVoice from "./EbookReaderPageVoice";
import SliderManager from "./screens/admin/SliderManger";
import AuthorManager from "./screens/admin/accounts/AuthorPage";
import AuthorDetailPage from "./screens/AuthorDetailPage";
import PrivacyPolicy from "./screens/PrivacyPolicy";

function App() {
  const dispatch = useDispatch();
  // const [showCookieBanner, setShowCookieBanner] = useState(false);
  const [showCurrencyBanner, setShowCurrencyBanner] = useState(false);
  const { data: user, isLoading } = useGetUserQuery();

  useEffect(() => {
    if (user) {
      dispatch(
        setCredentials({ user, token: localStorage.getItem("token") || "" })
      );
    }
  }, [user, dispatch]);

  // Cookie consent handling
  // useEffect(() => {
  //   const cookiesAccepted = localStorage.getItem("akibacookiesAccepted");
  //   if (!cookiesAccepted) {
  //     setShowCookieBanner(true);
  //   }
  // }, []);

  useEffect(() => {
    const currencyChoice = localStorage.getItem("acceptedCurrency");
    if (!currencyChoice) {
      setShowCurrencyBanner(true);
    }
  }, []);

  // const handleAcceptCookies = () => {
  //   localStorage.setItem("akibacookiesAccepted", "true");
  //   setShowCookieBanner(false);
  // };

  const handleAcceptCurrency = () => {
    localStorage.setItem("acceptedCurrency", "true");
    setShowCurrencyBanner(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#1b2e39]">
        <div className="flex-1 flex items-center justify-center">
          <Loader className="animate-spin text-[#ca8a03]" size={48} />
        </div>
      </div>
    );
  }

  return (
    <>
      <CartProvider>
        <BrowserRouter>
          <ScrollToTop />

          {/* {showCookieBanner && (
            <CookieConsentBanner
              onAccept={handleAcceptCookies}
              // onPreferences={() => (window.location.href = "/privacy")}
            />
          )} */}

          {showCurrencyBanner && (
            <ChooseCurrency onAccept={handleAcceptCurrency} />
          )}
          {/* <Header /> */}
          <Routes>
            {/* non auth pages  */}
            <Route path="/" element={<HomePage />} />
            <Route path="/all-books" element={<CompleteLibrary />} />
            <Route path="/book/:name" element={<BookDetail />} />
             <Route path="/about-the-author/:id" element={<AuthorDetailPage/>} />
            <Route path="/contact" element={<ContactUs />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />

            {/* Authenticated pages*/}

            {/* user */}

            <Route element={<AdminRoute allowedRoles={["user", "admin"]} />}>
              <Route path="/reader-page/:id" element={<EbookReaderPage />} />
              <Route path="/pdf-reader/:id" element={<EbookReaderPagePdf />} />
              <Route path="/audiobook/:id" element={<EbookReaderPagePdfVoice />} /> 
            </Route>

            <Route element={<AdminRoute allowedRoles={["user"]} />}>
              <Route path="/my-dashboard" element={<UserLayout />}>
                <Route index element={<UserLibraryPage />} />
                <Route path="profile" element={<UserProfilePage />} />
                <Route path="edit-profile" element={<EditProfilePage />} />
                <Route path="notifications" element={<NotificationPage />} />
                <Route path="my-wallet" element={<UserWallet />} />
                <Route path="favorites" element={<UsersAllFavouritePage />} />
                <Route path="currency" element={<CurrencyChange />} />
                <Route
                  path="purchased-books/:bookId"
                  element={<PurchasedBookDetailPage />} 
                />
              </Route>
            </Route>

            {/* admin page */}
            <Route element={<AdminRoute allowedRoles={["admin"]} />}>
              <Route path="/dashboard" element={<AdminLayout />}>
                <Route index element={<DashboardStats />} />
                <Route path="manage-book" element={<ManageBooksTable />} />
                <Route path="manage-messages" element={<MessageAdminPanel />} />
                <Route path="manage-faqs" element={<AdminFAQPage />} />
                <Route path="manage-order" element={<AllPurchase />} />
                <Route path="manage-users" element={<AllUsers />} />
                <Route path="manage-piracy" element={<PublicPrivacy />} />
                <Route path="slider-manager" element={<SliderManager />} />
                <Route path="author-manager" element={<AuthorManager />} />
                <Route
                  path="manage-newsletter"
                  element={<ManageNewsletter />}
                />
                <Route
                  path="manage-currencies"
                  element={<ManageCurrencies />}
                />
                <Route path="admin-page" element={<AdminDashboard />} />
                <Route path="add-book" element={<CreateBookForm />} />
                <Route path="ebooks/:id" element={<BookDetailPage />} />
                <Route path="ebooks/edit/:id" element={<EditBookPage />} />
                <Route path="profile" element={<UserProfilePage />} />
                <Route path="physical-inventory" element={<InventoryPage />} />
                <Route path="edit-profile" element={<EditProfilePage />} />
              </Route>
            </Route>

            {/* authentication */}

            <Route path="*" element={<NotFoundScreen />} />
            <Route element={<IsNotLoginAuth />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/create-account" element={<CreateAccountPage />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
               <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/otp-verification" element={<OtpVerification />} />
            </Route>

            {/* <Route path="/dashboard" element={<AllGloryReignViewingCenters />} />
          <Route path="/glory-reign/viewing-centers/:id" element={<DetailPageGloryReignCenter />} /> */}
          </Routes>
          {/* <Footer/> */}
          {/* <FloatingContact /> */}
        </BrowserRouter>
        <ToastContainer
          position="top-center"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="dark"
        />
      </CartProvider>
    </>
  );
}

export default App;
