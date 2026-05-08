import { CheckCircle, XCircle, X } from 'lucide-react';
import { useState, useEffect } from 'react';

interface NotificationProps {
  message: string;
  type: 'success' | 'error' | 'info';
  onClose: () => void;
  duration?: number;
}

export default function Notification({ message, type, onClose, duration = 3000 }: NotificationProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300); // Wait for fade out animation
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const bgColor = {
    success: 'bg-green-500/20 border-green-500/30',
    error: 'bg-red-500/20 border-red-500/30',
    info: 'bg-blue-500/20 border-blue-500/30'
  }[type];

  const iconColor = {
    success: 'text-green-400',
    error: 'text-red-400',
    info: 'text-blue-400'
  }[type];

  const Icon = {
    success: CheckCircle,
    error: XCircle,
    info: CheckCircle
  }[type];

  return (
    <div className={`fixed top-6 right-6 z-50 transform transition-all duration-300 ${
      isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
    }`}>
      <div className={`${bgColor} border rounded-xl p-4 min-w-[300px] max-w-md backdrop-blur-sm shadow-2xl`}>
        <div className="flex items-start gap-3">
          <Icon className={`w-6 h-6 flex-shrink-0 mt-0.5 ${iconColor}`} />
          <div className="flex-1">
            <p className="text-white font-medium">{message}</p>
          </div>
          <button
            onClick={() => {
              setIsVisible(false);
              setTimeout(onClose, 300);
            }}
            className="text-gray-400 hover:text-gray-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {/* Progress bar */}
        <div className="mt-3 h-1 bg-gray-700/50 rounded-full overflow-hidden">
          <div 
            className={`h-full ${
              type === 'success' ? 'bg-green-400' : 
              type === 'error' ? 'bg-red-400' : 
              'bg-blue-400'
            } transition-all duration-${duration}`}
            style={{ 
              width: isVisible ? '100%' : '0%',
              transition: `width ${duration}ms linear`
            }}
          />
        </div>
      </div>
    </div>
  );
}