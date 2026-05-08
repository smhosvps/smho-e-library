'use client';

interface Ebook {
  id: string;
  title: string;
  author: string;
  category: string;
  price: number;
  image: string;
  description: string;
  pages: number;
  rating: number;
  reviews: number;
  format: string[];
  purchased?: boolean;
}

interface EbookModalProps {
  ebook: Ebook | null;
  isOpen: boolean;
  onClose: () => void;
  onPurchase: (id: string) => void;
}

export default function EbookModal({
  ebook,
  isOpen,
  onClose,
  onPurchase,
}: EbookModalProps) {
  if (!isOpen || !ebook) return null;

  const renderStars = (rating: number) => {
    return '⭐'.repeat(Math.floor(rating)) + (rating % 1 >= 0.5 ? '✨' : '');
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
        <div
          className="bg-card rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-border"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <div className="sticky top-0 bg-card border-b border-border flex justify-end p-4 z-10">
            <button
              onClick={onClose}
              className="text-foreground hover:text-primary transition-colors text-2xl font-bold"
              aria-label="Close modal"
            >
              ✕
            </button>
          </div>

          {/* Modal Content */}
          <div className="p-6 md:p-8 space-y-6">
            {/* Book Cover and Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Book Cover - Main Thumbnail */}
              <div className="md:col-span-1 flex flex-col items-center">
                <div className="w-full aspect-[3/4] rounded-xl mb-4 border-2 border-primary shadow-lg overflow-hidden">
                  <img
                    src={ebook.image || "/placeholder.svg"}
                    alt={ebook.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-center">
                  <div className="text-sm font-semibold text-primary uppercase tracking-wider mb-1">
                    {ebook.category}
                  </div>
                  <div className="text-2xl font-bold text-foreground mb-2">
                    ${ebook.price.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Book Details */}
              <div className="md:col-span-2 space-y-4">
                <div>
                  <h2 className="text-3xl font-bold text-foreground mb-2">
                    {ebook.title}
                  </h2>
                  <p className="text-lg text-muted-foreground">
                    by <span className="font-semibold text-foreground">{ebook.author}</span>
                  </p>
                </div>

                {/* Rating */}
                <div className="flex items-center gap-3">
                  <div className="text-xl">{renderStars(ebook.rating)}</div>
                  <div className="text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground">{ebook.rating}</span> ({ebook.reviews.toLocaleString()} reviews)
                  </div>
                </div>

                {/* Description */}
                <div className="bg-muted/20 rounded-lg p-4 border border-muted">
                  <p className="text-foreground leading-relaxed">
                    {ebook.description}
                  </p>
                </div>

                {/* Book Details Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-secondary/20 rounded-lg p-4 border border-border">
                    <div className="text-sm text-muted-foreground mb-1">Pages</div>
                    <div className="text-2xl font-bold text-foreground">
                      {ebook.pages}
                    </div>
                  </div>
                  <div className="bg-secondary/20 rounded-lg p-4 border border-border">
                    <div className="text-sm text-muted-foreground mb-1">Format</div>
                    <div className="text-sm font-semibold text-foreground">
                      {ebook.format.join(', ')}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  {!ebook.purchased ? (
                    <>
                      <button
                        onClick={() => {
                          onPurchase(ebook.id);
                          onClose();
                        }}
                        className="flex-1 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity"
                      >
                        Buy Now - ${ebook.price.toFixed(2)}
                      </button>
                      <button
                        onClick={onClose}
                        className="px-6 py-3 border-2 border-primary text-primary rounded-lg font-semibold hover:bg-primary/10 transition-colors"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:opacity-90 transition-opacity"
                        disabled
                      >
                        Purchased
                      </button>
                      <button
                        className="flex-1 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity"
                      >
                        Download
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
