/* eslint-disable @typescript-eslint/no-explicit-any */

import { useReset_passwordMutation } from "@/redux/features/user/userApi";
import { AlertCircle, Eye, EyeOff, Lock, Mail, Shield } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function ResetPassword() {
  const [resetPassword, { isLoading }] = useReset_passwordMutation();
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [error, setError] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const storedEmail = location.state?.email;
  const [email, setEmail] = useState(storedEmail || "");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (storedEmail) {
      setEmail(storedEmail);
    } else {
      navigate("/forgot-password");
    }
  }, [storedEmail, navigate]);

  const validateInputs = () => {
    const newErrors: { [key: string]: string } = {};
    
    if (!otp.trim()) {
      newErrors.otp = "OTP is required";
    } else if (!/^\d{6}$/.test(otp)) {
      newErrors.otp = "OTP must be 6 digits";
    }
    
    if (!newPassword) {
      newErrors.newPassword = "Password is required";
    } else if (newPassword.length < 8) {
      newErrors.newPassword = "Password must be at least 8 characters";
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/.test(newPassword)) {
      newErrors.newPassword = "Include uppercase, lowercase, number & special character";
    }
    
    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setErrors({});
    
    if (!validateInputs()) return;
    
    try {
      const result: any = await resetPassword({ 
        email, 
        otp, 
        newPassword 
      }).unwrap();
      
      if (result?.success) {
        toast.success("Password reset successfully!");
        navigate("/login");
      }
    } catch (err: any) {
      const errorMessage = err?.data?.message || 
                          err?.error?.data?.message || 
                          "Failed to reset password. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  // Clear specific error when user types
  const clearError = (field: string) => {
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
    if (error) setError(null);
  };

  return (
    <div className="min-h-screen bg-[#172934] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md"> 
        <div className="flex justify-center">
          <div className="relative">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center shadow-lg shadow-yellow-500/25">
              <Shield className="w-8 h-8 text-gray-900" />
            </div>
            <div className="absolute -inset-1 bg-yellow-500/20 rounded-full blur-xl -z-10"></div>
          </div>
        </div>
        
        <h2 className="mt-6 text-center text-3xl font-bold text-white">
          Reset Your Password
        </h2>
        <p className="mt-2 text-center text-gray-400">
          Enter the OTP and your new password
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-[#13242e] backdrop-blur-sm border border-gray-700/50 rounded-2xl py-8 px-4 shadow-xl sm:px-10">
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <span className="text-red-400 text-sm">{error}</span>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Email Display (Read-only) */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  id="email"
                  type="email"
                  value={email}
                  readOnly
                  className="block w-full pl-10 pr-3 py-3 bg-white/10 border border-gray-600/50 rounded-lg text-gray-300 cursor-not-allowed"
                />
              </div>
            </div>

            {/* OTP Input */}
            <div>
              <label htmlFor="otp" className="block text-sm font-medium text-gray-300 mb-2">
                OTP Code
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Shield className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  pattern="\d*"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                    clearError('otp');
                  }}
                  disabled={isLoading}
                  className={`block w-full pl-10 pr-3 py-3 bg-white/5 border rounded-[6px] text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all ${
                    errors.otp 
                      ? "border-red-500/50" 
                      : "border-gray-600/50"
                  }`}
                  placeholder="000000"
                />
              </div>
              {errors.otp && (
                <p className="mt-2 text-sm text-red-400">{errors.otp}</p>
              )}
              <p className="mt-1 text-xs text-gray-400">
                Enter the 6-digit code sent to your email
              </p>
            </div>

            {/* New Password */}
            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium text-gray-300 mb-2">
                New Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  id="newPassword"
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    clearError('newPassword');
                    // Clear confirm password error if it matches
                    if (e.target.value === confirmPassword && errors.confirmPassword) {
                      setErrors(prev => ({ ...prev, confirmPassword: "" }));
                    }
                  }}
                  disabled={isLoading}
                  className={`block w-full pl-10 pr-12 py-3 bg-white/5 border rounded-[6px] text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all ${
                    errors.newPassword 
                      ? "border-red-500/50" 
                      : "border-gray-600/50"
                  }`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  disabled={isLoading}
                >
                  {showNewPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-500 hover:text-gray-400 transition-colors" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-500 hover:text-gray-400 transition-colors" />
                  )}
                </button>
              </div>
              {errors.newPassword && (
                <p className="mt-2 text-sm text-red-400">{errors.newPassword}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-2">
                Confirm New Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    clearError('confirmPassword');
                  }}
                  disabled={isLoading}
                  className={`block w-full pl-10 pr-12 py-3 bg-white/5 border rounded-[6px] text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all ${
                    errors.confirmPassword 
                      ? "border-red-500/50" 
                      : "border-gray-600/50"
                  }`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  disabled={isLoading}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-500 hover:text-gray-400 transition-colors" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-500 hover:text-gray-400 transition-colors" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-2 text-sm text-red-400">{errors.confirmPassword}</p>
              )}
            </div>

            {/* Password Requirements */}
            <div className="p-4 bg-gray-900/30 border border-gray-700/50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-300 mb-2">Password Requirements:</h4>
              <ul className="text-xs text-gray-400 space-y-1">
                <li className={`flex items-center ${newPassword.length >= 8 ? 'text-green-400' : ''}`}>
                  <div className={`w-1.5 h-1.5 rounded-full mr-2 ${newPassword.length >= 8 ? 'bg-green-400' : 'bg-gray-600'}`} />
                  At least 8 characters
                </li>
                <li className={`flex items-center ${/[A-Z]/.test(newPassword) ? 'text-green-400' : ''}`}>
                  <div className={`w-1.5 h-1.5 rounded-full mr-2 ${/[A-Z]/.test(newPassword) ? 'bg-green-400' : 'bg-gray-600'}`} />
                  One uppercase letter
                </li>
                <li className={`flex items-center ${/[a-z]/.test(newPassword) ? 'text-green-400' : ''}`}>
                  <div className={`w-1.5 h-1.5 rounded-full mr-2 ${/[a-z]/.test(newPassword) ? 'bg-green-400' : 'bg-gray-600'}`} />
                  One lowercase letter
                </li>
                <li className={`flex items-center ${/\d/.test(newPassword) ? 'text-green-400' : ''}`}>
                  <div className={`w-1.5 h-1.5 rounded-full mr-2 ${/\d/.test(newPassword) ? 'bg-green-400' : 'bg-gray-600'}`} />
                  One number
                </li>
                <li className={`flex items-center ${/[@$!%*?&]/.test(newPassword) ? 'text-green-400' : ''}`}>
                  <div className={`w-1.5 h-1.5 rounded-full mr-2 ${/[@$!%*?&]/.test(newPassword) ? 'bg-green-400' : 'bg-gray-600'}`} />
                  One special character (@$!%*?&)
                </li>
              </ul>
            </div>

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-full shadow-sm text-sm font-semibold text-gray-900 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-[1.02]"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-gray-900 border-t-transparent rounded-full animate-spin"></div>
                    Resetting Password...
                  </div>
                ) : (
                  'Reset Password'
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-400">
              Remember your password?{" "}
              <Link
                to="/login"
                className="font-medium text-yellow-400 hover:text-yellow-300 transition-colors"
              >
                Back to Login
              </Link>
            </p>
          </div>

          <div className="mt-4 text-center">
            <p className="text-sm text-gray-400">
              Need a new OTP?{" "}
              <Link
                to="/forgot-password"
                className="font-medium text-yellow-400 hover:text-yellow-300 transition-colors"
              >
                Resend OTP
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}