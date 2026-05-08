/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { 
  useCheckFavoriteQuery, 
  useAddFavoriteMutation, 
  useRemoveFavoriteMutation 
} from '@/redux/features/ebooksApi/ebookApi';

interface FavoriteButtonProps {
  bookId: string;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export default function FavoriteButton({ 
  bookId, 
  size = 'md', 
  showLabel = false,
  className = ""
}: FavoriteButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [localIsFavorite, setLocalIsFavorite] = useState(false);
  
  // Check if book is favorite
  const { 
    data: checkData, 
    isLoading: isChecking,
    refetch: refetchCheck 
  } = useCheckFavoriteQuery(bookId, {
    skip: !bookId,
  });
  
  // Use separate mutations for better control
  const [addFavorite] = useAddFavoriteMutation();
  const [removeFavorite] = useRemoveFavoriteMutation();
  
  // Update local state when API data changes
  useEffect(() => {
    if (checkData?.success) {
      setLocalIsFavorite(checkData.isFavorite);
    }
  }, [checkData]);

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click when clicking favorite button
    
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please login to add favorites', {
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
    
    setIsLoading(true);
    setIsAnimating(true);
    
    try {
      if (localIsFavorite) {
        // Remove from favorites
        await removeFavorite(bookId).unwrap();
        setLocalIsFavorite(false);
        
        toast.success('Book removed from favorites', {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          theme: "dark",
        });
      } else {
        // Add to favorites
        await addFavorite({ bookId }).unwrap();
        setLocalIsFavorite(true);
        
        toast.success('Book added to favorites', {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          theme: "dark",
        });
      }
      
      // Refetch the check status to ensure sync with server
      await refetchCheck();
      
    } catch (error: any) {
      console.error('Toggle favorite error:', error);
      
      // Revert local state on error
      setLocalIsFavorite(!localIsFavorite);
      
      // Handle specific error messages
      if (error?.status === 401) {
        toast.error('Please login to manage favorites', {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          theme: "dark",
        });
      } else {
        toast.error(error?.data?.message || 'Failed to update favorites', {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          theme: "dark",
        });
      }
    } finally {
      setIsLoading(false);
      // Remove animation after 600ms
      setTimeout(() => setIsAnimating(false), 600);
    }
  };
  
  const sizeClasses = {
    sm: 'p-1.5 text-sm h-8 w-8',
    md: 'p-2 h-10 w-10',
    lg: 'p-3 text-lg h-12 w-12',
  };
  
  const iconSize = size === 'lg' ? 24 : size === 'sm' ? 16 : 20;
  
  // Determine button styles based on favorite state
  const buttonStyles = localIsFavorite 
    ? 'text-red-500 hover:text-red-600 hover:bg-red-500/10 border border-red-500/20 bg-red-500/5' 
    : 'text-gray-400 hover:text-red-500 hover:bg-red-500/10 border border-gray-700/50';
  
  return (
    <Button
      variant="ghost"
      size="lg"
      onClick={handleToggleFavorite}
      disabled={isLoading || isChecking}
      className={`${sizeClasses[size]} ${buttonStyles} ${className} transition-all duration-300 rounded-full`}
      title={localIsFavorite ? 'Remove from favorites' : 'Add to favorites'}
    >
      <div className="relative flex items-center justify-center">
        {/* Heart icon with animation */}
        <Heart 
          size={iconSize}
          className={`transition-all duration-300 ${
            localIsFavorite ? 'fill-current' : 'fill-transparent'
          } ${isAnimating ? 'scale-125' : 'scale-100'}`}
        />
        
        {/* Pulse animation effect */}
        {isAnimating && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Heart 
              size={iconSize}
              className={`animate-ping absolute ${
                localIsFavorite ? 'text-red-400 fill-red-400' : 'text-gray-400 fill-gray-400'
              }`}
            />
          </div>
        )}
      </div>
      
      {showLabel && (
        <span className="ml-2 font-medium">
          {localIsFavorite ? 'Remove Favorite' : 'Add to Favorites'}
        </span>
      )}
      
      {/* Loading spinner */}
      {(isLoading || isChecking) && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-full">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
        </div>
      )}
    </Button>
  );
}