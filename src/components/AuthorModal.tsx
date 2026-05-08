
import { X } from 'lucide-react';
import { useEffect } from 'react';

interface AuthorModalProps {
  isOpen: boolean;
  onClose: () => void;
  authorName: string;
  authorBio: string;
  book:string
}

const AuthorModal = ({ isOpen, onClose, authorName, authorBio, book }: AuthorModalProps) => {
  // Prevent scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-[#1b2e39]/25 backdrop-blur-sm "
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-[#132e39] rounded-2xl border w-full max-w-2xl max-h-[80vh] overflow-hidden shadow-2xl border-yellow-300">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700/50">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500/20 to-blue-600/20 flex items-center justify-center">
          <img src={book || "https://img.freepik.com/free-vector/businessman-character-avatar-isolated_24877-60111.jpg?semt=ais_user_personalization&w=740&q=80"} alt={authorName} className="w-full h-full object-cover rounded-full" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">About {authorName}</h3>
              <p className="text-sm text-gray-400">Author Biography</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 text-gray-400 hover:text-white" />
          </button>
        </div>
        
        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(80vh-120px)]">
          <div className="prose prose-invert max-w-none">
            <p className="text-gray-300 leading-relaxed whitespace-pre-line">
              {authorBio}
            </p>
          </div>
        </div>
        
        {/* Footer */}
        <div className="p-6 border-t border-gray-700/50 bg-gray-800/30">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 rounded-full transition-colors font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthorModal;