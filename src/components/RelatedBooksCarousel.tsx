/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  ChevronRight, 
  BookOpen,
} from 'lucide-react';
import { useCart } from '@/cart/CartContext';

interface RelatedBook {
  _id: string;
  name: string;
  author: string;
  price: number;
  currency: string;
  image?: {
    url: string;
    public_id?: string;
  };
  rating?: number;
  description?: string;
  category?: string;
  free?: boolean;
}

interface RelatedBooksCarouselProps {
  books: RelatedBook[];
  isLoading: boolean;
  selectedCurrency: any;
  getDisplayPrice: (price: number, currency: string) => string;
  needsConversion: boolean;
  formatCurrencyDisplay: (price: number, currency: string) => string;
  bookCurrency?: string;
  onAddToCart: (book: RelatedBook) => void;
  onRemoveFromCart: (id: string, title: string) => void;
}

const RelatedBooksCarousel = ({ 
  books, 
  isLoading, 
  getDisplayPrice,
  onAddToCart,
  onRemoveFromCart
}: RelatedBooksCarouselProps) => {
  const navigate = useNavigate();
  const { isInCart } = useCart();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(5);
  const carouselRef = useRef<HTMLDivElement>(null);

  // Update items per view based on screen size - 1 mobile, 3 tablet, 5 desktop
  useEffect(() => {
    const updateItemsPerView = () => {
      if (window.innerWidth < 640) {
        setItemsPerView(1); // Mobile: 1 card
      } else if (window.innerWidth < 1024) {
        setItemsPerView(3); // Tablet: 3 cards
      } else {
        setItemsPerView(5); // Desktop: 5 cards
      }
    };

    updateItemsPerView();
    window.addEventListener('resize', updateItemsPerView);
    return () => window.removeEventListener('resize', updateItemsPerView);
  }, []);

  // Reset current index when books change or items per view changes
  useEffect(() => {
    setCurrentIndex(0);
  }, [books.length, itemsPerView]);

  const maxIndex = Math.max(0, books.length - itemsPerView);
  const showNavigation = books.length > itemsPerView;

  const nextSlide = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleBookClick = (bookName: string) => {
    const slug = bookName.toLowerCase().replace(/\s+/g, '-');
    navigate(`/book/${slug}`);
  };

  const handleAddToCart = (book: RelatedBook, e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(book);
  };

  const handleRemoveFromCart = (book: RelatedBook, e: React.MouseEvent) => {
    e.stopPropagation();
    onRemoveFromCart(book._id, book.name);
  };

  // Get button text based on price
  const getButtonText = (book: RelatedBook) => {
    if (book.price === 0 || book.free) {
      return "Get Free";
    }
    return "Add to Cart";
  };

  const formatBookPrice = (book: RelatedBook) => {
    if (book.price === 0) return 'FREE';
    const convertedPrice = getDisplayPrice(book.price, book.currency);
    return convertedPrice;
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="bg-gradient-to-br from-gray-800/30 to-gray-900/30 rounded-xl border border-gray-700/50 p-4 animate-pulse">
            <div className="w-full h-40 sm:h-48 bg-gray-700/50 rounded-lg mb-4"></div>
            <div className="h-5 bg-gray-700/50 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-700/50 rounded w-1/2 mb-4"></div>
            <div className="h-8 bg-gray-700/50 rounded w-full"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!books || books.length === 0) {
    return (
      <div className="text-center py-12 bg-[#13242e] rounded-2xl border border-gray-700/50">
        <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-400">
          Check back later for related book suggestions.
        </p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Navigation Buttons - Hidden on mobile */}
      {showNavigation && (
        <>
          <button
            onClick={prevSlide}
            disabled={currentIndex === 0}
            className={`hidden sm:flex absolute -left-6 lg:-left-8 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-gray-800/90 border border-gray-700/50 text-white hover:bg-gray-700 transition-colors ${
              currentIndex === 0 ? 'opacity-50 cursor-not-allowed' : 'opacity-100'
            }`}
            aria-label="Previous books"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={nextSlide}
            disabled={currentIndex >= maxIndex}
            className={`hidden sm:flex absolute -right-6 lg:-right-8 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-gray-800/90 border border-gray-700/50 text-white hover:bg-gray-700 transition-colors ${
              currentIndex >= maxIndex ? 'opacity-50 cursor-not-allowed' : 'opacity-100'
            }`}
            aria-label="Next books"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Mobile Navigation Buttons (simple prev/next) */}
      {showNavigation && (
        <div className="flex sm:hidden justify-between mb-4">
          <button
            onClick={prevSlide}
            disabled={currentIndex === 0}
            className={`p-2 rounded-full bg-gray-800/90 border border-gray-700/50 text-white ${
              currentIndex === 0 ? 'opacity-50 cursor-not-allowed' : 'opacity-100'
            }`}
            aria-label="Previous books"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-gray-400 text-sm">
            {currentIndex + 1} / {maxIndex + 1}
          </span>
          <button
            onClick={nextSlide}
            disabled={currentIndex >= maxIndex}
            className={`p-2 rounded-full bg-gray-800/90 border border-gray-700/50 text-white ${
              currentIndex >= maxIndex ? 'opacity-50 cursor-not-allowed' : 'opacity-100'
            }`}
            aria-label="Next books"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Carousel Container */}
      <div 
        ref={carouselRef}
        className="overflow-hidden"
      >
        <div 
          className="flex transition-transform duration-300 ease-in-out gap-4 md:gap-6"
          style={{
            transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)`
          }}
        >
          {books.map((book) => {
            const inCart = isInCart(book._id);
            const buttonText = getButtonText(book);
            
            return (
              <div
                key={book._id}
                onClick={() => handleBookClick(book.name)}
                className="flex-shrink-0 w-[calc(100%/1)] sm:w-[calc(100%/3)] lg:w-[calc(100%/5)] group bg-gradient-to-br from-gray-800/30 to-gray-900/30 rounded-xl border border-gray-700/50 hover:border-yellow-400/50 transition-all duration-300 hover:shadow-xl hover:shadow-yellow-500/5 cursor-pointer"
                style={{
                  width: `calc(100% / ${itemsPerView})`,
                }}
              >
                <div className="p-3 sm:p-4">
                  {/* Book Image */}
                  <div className="relative mb-3 sm:mb-4 overflow-hidden rounded-lg">
                    <img
                      src={book.image?.url || 'https://via.placeholder.com/300x400?text=No+Image'}
                      alt={book.name}
                      className="w-full object-contain h-36 sm:h-40 lg:h-48 transform group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    {book.price === 0 && (
                      <span className="absolute top-2 left-2 px-2 py-1 bg-green-500/90 text-white text-xs font-bold rounded">
                        FREE
                      </span>
                    )}
      
                  </div>

                  {/* Book Info */}
                  <h3 className="font-bold text-sm sm:text-base text-white mb-1 line-clamp-1 group-hover:text-yellow-400 transition-colors">
                    {book.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-400 mb-2 line-clamp-1">
                    {book.author}
                  </p>
                  <p className="text-xs text-gray-500 mb-3 line-clamp-2 hidden sm:block">
                    {book.description?.substring(0, 60)}...
                  </p>

                  {/* Price and Action */}
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm sm:text-base lg:text-lg font-bold text-yellow-400">
                        {formatBookPrice(book)}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {inCart ? (
                        <button
                          onClick={(e) => handleRemoveFromCart(book, e)}
                          className="px-2.5 py-1.5 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-400 hover:to-red-500 text-white font-semibold rounded-[5px] shadow-md transition-all duration-300 transform hover:scale-105 flex items-center gap-1.5 text-xs sm:text-sm"
                        >
                          <span className="">Remove</span>
                        </button>
                      ) : (
                        <button
                          onClick={(e) => handleAddToCart(book, e)}
                          className="px-2.5 py-1.5 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-gray-900 font-semibold rounded-[5px] shadow-md transition-all duration-300 transform hover:scale-105 flex items-center gap-1.5 text-xs sm:text-sm"
                        >
                          {book.price === 0 ? (
                               <span className="">{buttonText}</span>
                          ) : (
                              <span className="">{buttonText}</span>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dots Indicator */}
      {showNavigation && (
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: maxIndex + 1 }).map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`h-2 rounded-full transition-all ${
                index === currentIndex
                  ? 'w-6 bg-yellow-400'
                  : 'w-2 bg-gray-600 hover:bg-gray-500'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default RelatedBooksCarousel;