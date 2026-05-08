import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";

export default function CookieConsentBanner({
  onAccept,
  // onPreferences
}: {
  onAccept: () => void;
  // onPreferences: () => void;
}) {
  return (
    <AnimatePresence>
      {/* Overlay that covers the entire screen */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
      />
      
      {/* Centered Cookie Consent Banner */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: "spring", stiffness: 100, damping: 15 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full mx-auto">
          <div className="px-6 py-8 sm:px-8 sm:py-10">
            {/* Header */}
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Cookie Preferences
              </h2>
              <p className="text-gray-600 text-lg">
                We care about your privacy
              </p>
            </div>

            {/* Content */}
            <div className="mb-8">
              <p className="text-gray-700 text-base mb-4 text-center">
                We use cookies to enhance your experience on{" "}
                <span className="font-semibold">akibatravels.com</span>. 
                By continuing to visit our site, you agree to our use of{" "}
                <Link to="/cookies" className="text-[#0662f1] hover:underline font-medium">
                  cookies
                </Link>.
              </p>
              
              <div className="bg-gray-50 rounded-lg p-4 mt-4">
                <h3 className="font-semibold text-gray-900 mb-3 text-center">
                  We use the following types of cookies:
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-700">
                  <div className="flex items-center">
                    <span className="w-2 h-2 bg-[#0662f1] rounded-full mr-3"></span>
                    <span>Strictly necessary cookies</span>
                  </div>
                  <div className="flex items-center">
                    <span className="w-2 h-2 bg-[#0662f1] rounded-full mr-3"></span>
                    <span>Performance cookies</span>
                  </div>
                  <div className="flex items-center">
                    <span className="w-2 h-2 bg-[#0662f1] rounded-full mr-3"></span>
                    <span>Functional cookies</span>
                  </div>
                  <div className="flex items-center">
                    <span className="w-2 h-2 bg-[#0662f1] rounded-full mr-3"></span>
                    <span>Marketing cookies</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={onAccept}
                className="px-8 py-3 bg-[#0662f1] hover:bg-[#065ae2] text-white rounded-full text-base font-medium transition-colors flex-1 sm:flex-none"
              >
                Accept All Cookies
              </button>
            </div>

            {/* Additional info */}
            <p className="text-xs text-gray-500 text-center mt-6">
              You can change your preferences at any time in your account settings.
            </p>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}