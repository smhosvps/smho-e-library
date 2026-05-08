import { X, Clock, ShoppingCart, CheckCircle } from "lucide-react";

interface Chapter {
  id: string;
  title: string;
  description: string;
  content: string;
  duration: string;
  freePreview: boolean;
}

// Simplified Book interface for PreviewModal
interface PreviewBook {
  id: string;
  title: string;
  author: string;
  price: number;
  currency: string;
  image: string;
  free?: boolean;
}

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  chapter: Chapter | null;
  book: PreviewBook | null;
  onPurchase: (book: PreviewBook) => void;
  isInCart: boolean;
  onViewCart?: () => void;
}

export default function PreviewModal({
  isOpen,
  onClose,
  chapter,
  book,
  onPurchase,
  isInCart,
  onViewCart,
}: PreviewModalProps) {
  if (!isOpen || !chapter || !book) return null;


  const handlePrimaryAction = () => {
    if (isInCart && onViewCart) {
      onViewCart();
      onClose();
    } else {
      onPurchase(book);
      onClose();
    }
  };

  const getPrimaryButtonText = () => {
    if (isInCart) {
      return "Proceed to Cart";
    }
    return book.price === 0 ? "Get Free" : "Purchase Now";
  };

  const getPrimaryButtonIcon = () => {
    if (isInCart) {
      return <ShoppingCart className="w-5 h-5" />;
    }
    return book.price === 0 ? (
      <CheckCircle className="w-5 h-5" />
    ) : (
      <ShoppingCart className="w-5 h-5" />
    );
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#1b2e39]/20 backdrop-blur-sm z-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-y-0 right-0 w-full md:w-2/3 lg:w-1/2 xl:w-2/5 bg-[#13242e] md:border-l-[1px] md:border-yellow-400 z-50 shadow-2xl transform transition-transform duration-300 ease-in-out">
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-gray-700/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div>
                <h3 className="text-xl font-bold text-white">
                  Chapter Preview
                </h3>
                <p className="text-gray-400 text-sm">
                  Free preview of "{book.title}"
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-gray-400" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Book Info */}
            <div className="mb-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center overflow-hidden flex-shrink-0">
                  <img
                    src={book.image}
                    alt={book.title}
                    className="w-full h-full object-cover rounded-[6px]"
                  />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">{book.title}</h2>
                  <p className="text-gray-400 text-sm">by {book.author}</p>
                </div>
              </div>
            </div>

            {/* Chapter Info */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-white">
                    {chapter.title}
                  </h3>
                  <p className="text-gray-400 text-sm mt-1">Chapter Preview</p>
                </div>
                <span className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-500/10 text-yellow-400 rounded-full text-sm font-semibold">
                  <Clock className="w-4 h-4" />
                  {chapter.duration}
                </span>
              </div>

              <p className="text-gray-300 mb-6">{chapter.description}</p>

              <div className="bg-yellow-500/10 border border-yellow-400/20 rounded-xl p-4">
                <p className="text-yellow-400 text-sm font-medium">
                  💡 This is a free preview. Purchase the full book to access
                  all chapters and complete content.
                </p>
              </div>
            </div>

            {/* Chapter Content */}
            <div className="space-y-6">
              <div>
                <h4 className="text-lg font-semibold text-white mb-4">
                  Preview Content
                </h4>
                <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700/50">
                  {/* Fixed: Added proper styling for lists */}
                  <style>{`
                    .chapter-content {
                      color: #e5e7eb;
                      line-height: 1.6;
                      font-size: 1rem;
                    }
                    .chapter-content p {
                      margin-bottom: 1rem;
                    }
                    .chapter-content ol {
                      list-style-type: decimal !important;
                      list-style-position: outside !important;
                      padding-left: 1.5rem !important;
                      margin-top: 0.5rem !important;
                      margin-bottom: 0.5rem !important;
                    }
                    .chapter-content ul {
                      list-style-type: disc !important;
                      list-style-position: outside !important;
                      padding-left: 1.5rem !important;
                      margin-top: 0.5rem !important;
                      margin-bottom: 0.5rem !important;
                    }
                    .chapter-content li {
                      color: #e5e7eb !important;
                      margin-bottom: 0.25rem !important;
                      display: list-item !important;
                    }
                    .chapter-content h1, 
                    .chapter-content h2, 
                    .chapter-content h3, 
                    .chapter-content h4 {
                      color: white;
                      font-weight: bold;
                      margin-top: 1.5rem;
                      margin-bottom: 0.75rem;
                    }
                    .chapter-content h1 { font-size: 2rem; }
                    .chapter-content h2 { font-size: 1.5rem; }
                    .chapter-content h3 { font-size: 1.25rem; }
                    .chapter-content blockquote {
                      border-left: 4px solid #fbbf24;
                      padding-left: 1rem;
                      margin-left: 0;
                      margin-right: 0;
                      font-style: italic;
                      color: #d1d5db;
                    }
                    .chapter-content a {
                      color: #fbbf24;
                      text-decoration: underline;
                    }
                    .chapter-content strong {
                      color: white;
                    }
                    .chapter-content em {
                      font-style: italic;
                    }
                  `}</style>
                  <div
                    className="chapter-content prose prose-invert max-w-none"
                    dangerouslySetInnerHTML={{ __html: chapter.content }}
                  />
                </div>
              </div>

              {/* Call to Action */}
              <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-xl p-6 border border-gray-700/50">
                <h4 className="text-lg font-semibold text-white mb-3">
                  {isInCart
                    ? "Ready to complete your purchase?"
                    : "Ready to access the full book?"}
                </h4>
                <p className="text-gray-300 mb-4">
                  {isInCart
                    ? `"${book.title}" is already in your cart. Complete your purchase to get access to:`
                    : `This is just a preview of "${chapter.title}". Purchase "${book.title}" to get access to:`}
                </p>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-center gap-2 text-gray-300">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    Complete chapter: {chapter.title}
                  </li>
                  <li className="flex items-center gap-2 text-gray-300">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    All chapters in this book
                  </li>
                  <li className="flex items-center gap-2 text-gray-300">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    Lifetime access and updates
                  </li>
                  <li className="flex items-center gap-2 text-gray-300">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    Multiple format downloads (PDF, EPUB, etc.)
                  </li>
                  <li className="flex items-center gap-2 text-gray-300">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    High-quality, professionally edited content
                  </li>
                </ul>

                <div className="flex gap-3">
                  <button
                    onClick={onClose}
                    className="flex-1 py-3 border border-gray-600 text-gray-300 hover:bg-gray-800 rounded-full shadow-md transition-colors"
                  >
                    {isInCart ? "Continue Browsing" : "Continue Previewing"}
                  </button>
                  <button
                    onClick={handlePrimaryAction}
                    className={`flex-1 py-3 rounded-full shadow-md transition-all flex items-center justify-center gap-2 font-bold ${
                      isInCart
                        ? "bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-gray-900"
                        : book.price === 0
                        ? "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-400 hover:to-green-500 text-white"
                        : "bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-gray-900"
                    }`}
                  >
                    {getPrimaryButtonIcon()}
                    {getPrimaryButtonText()}
                  </button>
                </div>

                {isInCart && (
                  <p className="text-yellow-400 text-sm text-center mt-4">
                    ✅ This book is already in your cart. Click "Proceed to
                    Cart" to complete your purchase.
                  </p>
                )}

                {(book.price === 0 || book.free) && !isInCart && (
                  <p className="text-green-400 text-sm text-center mt-4">
                    🎉 This book is completely free! No payment required.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-gray-700/50">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-lg font-bold text-white">Lifetime</div>
                <div className="text-gray-400 text-sm">Access</div>
              </div>
              <div>
                <div className="text-lg font-bold text-white">Free</div>
                <div className="text-gray-400 text-sm">Updates</div>
              </div>
              <div>
                <div className="text-lg font-bold text-white">100%</div>
                <div className="text-gray-400 text-sm">Satisfaction</div>
              </div>
            </div>
            <p className="text-gray-400 text-xs text-center mt-4">
              Preview content is limited. Full access requires purchase.
            </p>
          </div>
        </div>
      </div>

      {/* Mobile Full Screen Styles */}
      <style>{`
        @media (max-width: 768px) {
          div.fixed.inset-y-0.right-0 {
            width: 100% !important;
            max-width: 100% !important;
          }
        }
        
        /* Global styles to ensure lists display properly */
        .chapter-content ol {
          list-style-type: decimal !important;
          padding-left: 2rem !important;
        }
        
        .chapter-content ul {
          list-style-type: disc !important;
          padding-left: 2rem !important;
        }
        
        .chapter-content li {
          display: list-item !important;
          margin-bottom: 0.5rem !important;
        }
      `}</style>
    </>
  );
}