/* eslint-disable @typescript-eslint/no-explicit-any */

import { useActivationMutation, useResendOtpMutation } from '@/redux/features/user/userApi';
import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from "react-toastify";
import { AlertCircle, Church, Shield, Loader2, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function OtpVerification() {
  const [activation, { isLoading: isActivationLoading }] = useActivationMutation();
  const [resendOtp, { isLoading: isResendLoading }] = useResendOtpMutation();
  const [otp, setOtp] = useState(["", "", "", "", ""]); // 5-digit OTP
  const location = useLocation();
  const navigate = useNavigate();
  const storedEmail = location.state?.email;
  const [email, setEmail] = useState(storedEmail);
  const [countdown, setCountdown] = useState(60);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState(false);

  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  useEffect(() => {
    if (!storedEmail) {
      navigate("/login");
    } else {
      setEmail(storedEmail);
    }
  }, [storedEmail, navigate]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prevCountdown) =>
        prevCountdown > 0 ? prevCountdown - 1 : 0
      );
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleChange = (index: number, value: string) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      setError("");

      if (value !== "" && index < 4) {
        inputRefs[index + 1].current?.focus();
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && otp[index] === "" && index > 0) {
      inputRefs[index - 1].current?.focus();
    }

    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs[index - 1].current?.focus();
    }

    if (e.key === "ArrowRight" && index < 4) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').slice(0, 5);
    if (/^\d{5}$/.test(pasteData)) {
      const newOtp = pasteData.split('');
      setOtp(newOtp);
      setError("");

      // Focus on the last input
      inputRefs[4].current?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpString = otp.join("");

    if (otpString.length !== 5) {
      setError("Please enter a valid 5-digit OTP");
      return;
    }

    setError("");

    try {
      const result = await activation({ otp: otpString, email }).unwrap();
      if (result?.success) {
        setSuccess(true);
        toast.success("Account verified successfully!");

        // Redirect to login after 2 seconds
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      }
    } catch (err: any) {
      const errorMessage = err?.data?.message ||
        err?.error?.data?.message ||
        "Verification failed. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0) return;

    try {
      await resendOtp({ email }).unwrap();
      setCountdown(60);
      setError("");
      toast.success("OTP resent successfully! Check your email.");
    } catch (err: any) {
      const errorMessage = err?.data?.message || "Failed to resend OTP. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleGoBack = () => {
    navigate(-1); // Go back to previous page
  };

  return (
    <div className="min-h-screen bg-[#172934] flex flex-col justify-center py-12 px-6 lg:px-8">
      {/* Back Navigation */}
      <div className="absolute top-6 left-6">
        <button
          onClick={handleGoBack}
          disabled={isActivationLoading || success}
          className="flex items-center gap-2 text-gray-400 hover:text-yellow-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-medium">Back</span>
        </button>
      </div>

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
          Verify Your Account
        </h2>
        <p className="mt-2 text-center text-gray-400">
          Enter the 5-digit code sent to your email
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-[#13242e] backdrop-blur-sm border border-gray-700/50 rounded-2xl py-8 px-4 shadow-xl sm:px-10">
          {/* Success Message */}
          {success && (
            <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center gap-3">
              <Shield className="w-5 h-5 text-green-400 flex-shrink-0" />
              <span className="text-green-400 text-sm">
                Account verified successfully! Redirecting to login...
              </span>
            </div>
          )}

          {/* Error Message */}
          {error && !success && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <span className="text-red-400 text-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Display */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                Verification Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Church className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  id="email"
                  type="email"
                  value={email}
                  readOnly
                  className="block w-full pl-10 pr-3 py-3 bg-white/10 border border-gray-600/50 rounded-[6px] text-gray-300 cursor-not-allowed"
                />
              </div>
              <p className="mt-2 text-sm text-gray-400">
                We've sent a verification code to this email address
              </p>
            </div>

            {/* OTP Inputs */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-4 text-center">
                Enter 5-digit verification code
              </label>
              <div className="flex justify-center gap-3">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={inputRefs[index]}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={index === 0 ? handlePaste : undefined}
                    disabled={isActivationLoading || success}
                    className={`w-14 h-14 text-center text-2xl font-bold rounded-[6px] bg-white/5 border focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all ${error ? 'border-red-500/50' : 'border-gray-600/50'
                      } ${success ? 'border-green-500/50 bg-green-500/10' : 'text-white'}`}
                    aria-label={`OTP digit ${index + 1}`}
                  />
                ))}
              </div>
              <p className="mt-3 text-center text-sm text-gray-400">
                Click on the first box and type the code, or paste it
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isActivationLoading || success}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-full shadow-sm text-sm font-semibold text-gray-900 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-[1.02]"
            >
              {isActivationLoading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Verifying...
                </div>
              ) : success ? (
                '✓ Verified Successfully'
              ) : (
                'Verify Account'
              )}
            </button>
          </form>

          {/* Resend OTP Section */}
          <div className="mt-6 pt-6 border-t border-gray-700/50">
            <div className="text-center">
              <p className="text-sm text-gray-400 mb-2">
                Didn't receive the code?
              </p>
              <button
                onClick={handleResendOtp}
                disabled={countdown > 0 || isResendLoading || success}
                className="text-yellow-400 hover:text-yellow-300 font-medium disabled:text-gray-500 disabled:cursor-not-allowed transition-colors"
              >
                {isResendLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Resending...
                  </span>
                ) : countdown > 0 ? (
                  `Resend OTP in ${countdown}s`
                ) : (
                  "Resend OTP"
                )}
              </button>

              <p className="mt-3 text-xs text-gray-500">
                Check your spam folder if you don't see the email
              </p>
            </div>
          </div>

          {/* Alternative Navigation Options */}
          <div className="mt-6 space-y-3">
            <div className="text-center">
              <p className="text-sm text-gray-400">
                Need to change email?{' '}
                <Link
                  to="/create-account"
                  className="font-medium text-yellow-400 hover:text-yellow-300 transition-colors"
                >
                  Create new account
                </Link>
              </p>
            </div>

            <div className="text-center">
              <p className="text-sm text-gray-400">
                Already verified?{' '}
                <Link
                  to="/login"
                  className="font-medium text-yellow-400 hover:text-yellow-300 transition-colors"
                >
                  Go to Login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}