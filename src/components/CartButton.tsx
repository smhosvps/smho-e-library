import { useCart } from '@/cart/CartContext';
import { ShoppingCart } from 'lucide-react';


export default function CartButton({ onClick }: { onClick: () => void }) {
  const { getCartCount } = useCart();

  return (
    <button
      onClick={onClick}
      className="relative p-4 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-gray-900 rounded-full shadow-2xl shadow-yellow-500/30 transition-all duration-300 transform hover:scale-110"
    >
      <ShoppingCart className="w-6 h-6" />
      {getCartCount() > 0 && (
        <span className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold border-2 border-gray-900">
          {getCartCount()}
        </span>
      )}
    </button>
  );
}