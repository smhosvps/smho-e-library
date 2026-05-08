import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function NotFoundScreen() {
  const [floatingBooks, setFloatingBooks] = useState<
    { x: number; y: number; size: number; delay: number }[]
  >([]);

  useEffect(() => {
    // Generate floating books (as little squares with a spine effect)
    const books = Array.from({ length: 25 }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 30 + 20,
      delay: Math.random() * 10,
    }));
    setFloatingBooks(books);
  }, []);

  return (
    <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center relative overflow-hidden px-4">
      {/* Background subtle pattern */}
  

      {/* Floating books animation */}
      {floatingBooks.map((book, idx) => (
        <motion.div
          key={idx}
          className="absolute rounded bg-yellow-400/10 border border-yellow-400/20 backdrop-blur-sm flex items-center justify-center"
          style={{
            left: `${book.x}%`,
            top: `${book.y}%`,
            width: `${book.size}px`,
            height: `${book.size * 1.4}px`,
            transform: `rotate(${Math.random() * 30 - 15}deg)`,
          }}
          animate={{
            y: [0, -20, 0],
            x: [0, Math.random() * 10 - 5, 0],
            opacity: [0.2, 0.6, 0.2],
          }}
          transition={{
            duration: 8,
            delay: book.delay,
            repeat: Infinity,
            repeatType: 'loop',
            ease: 'easeInOut',
          }}
        >
          <div className="w-1 h-4 bg-yellow-400/30 rounded-full absolute left-1 top-1/2 transform -translate-y-1/2"></div>
        </motion.div>
      ))}

      {/* Main content */}
      <div className="relative z-10 text-center max-w-2xl">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="w-32 h-32 bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 rounded-full flex items-center justify-center">
                <svg
                  className="w-16 h-16 text-yellow-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
                  />
                </svg>
              </div>
              {/* Bookmark ribbon */}
              <div className="absolute -top-2 -right-2 w-10 h-12 bg-yellow-500 rounded-tl-lg rounded-br-lg transform rotate-12 shadow-lg">
                <div className="absolute bottom-0 left-0 w-full h-2 bg-yellow-600 rounded-br-lg"></div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.h1
          className="text-6xl md:text-8xl font-bold text-yellow-400 mb-4"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          404
        </motion.h1>

        <motion.h2
          className="text-2xl md:text-3xl font-semibold text-white mb-4"
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          Page Not Found
        </motion.h2>

        <motion.p
          className="text-gray-300 text-lg mb-8 max-w-md mx-auto"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          Oops! The page you're looking for has been moved or doesn't exist.
          It seems you've taken a wrong turn in our digital library.
        </motion.p>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-bold rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg shadow-yellow-500/25"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            Return to Homepage
          </Link>
        </motion.div>

        {/* Suggestions */}
        <motion.div
          className="mt-12 text-gray-400 text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
        >
          <p>You might want to check out:</p>
          <div className="flex flex-wrap justify-center gap-4 mt-3">
            <Link
              to="/all-books"
              className="text-yellow-400 hover:text-yellow-300 transition-colors underline decoration-dotted underline-offset-4"
            >
              📚 Browse Ebooks
            </Link>
            <Link
              to="/contact"
              className="text-yellow-400 hover:text-yellow-300 transition-colors underline decoration-dotted underline-offset-4"
            >
              ✉️ Contact Support
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Decorative bottom wave (matching library theme) */}
      <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-none">
        <svg
          className="relative block w-full h-16 md:h-24"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
        >
          <path
            d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z"
            fill="#13242e"
            fillOpacity="0.8"
          />
          <path
            d="M0,0V15.81C13,21.25,27.93,25.67,44.24,28.45c69.76,11.6,136.47,7.22,206.42-5.49C325.77,6.19,430.95,36.13,506.48,53.93c77.74,17.62,147.53,18.86,214.53,0A1403.5,1403.5,0,0,0,842.83,18.83c63-13.83,126-18.14,189.19-17.19C1085.39,2.54,1145.6,9.74,1200,19.34V0Z"
            fill="#13242e"
            fillOpacity="0.5"
          />
        </svg>
      </div>

      <style>{`
        @keyframes float {
          0% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(2deg); }
          100% { transform: translateY(0px) rotate(0deg); }
        }
        .floating-book {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}