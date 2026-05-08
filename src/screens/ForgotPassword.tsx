/* eslint-disable @typescript-eslint/no-explicit-any */

import { useForgot_passwordMutation } from "@/redux/features/user/userApi";
import { AlertCircle, ArrowLeft, Church, Mail } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();
  const [forgot_password, { isLoading }] = useForgot_passwordMutation();
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [error, setError] = useState<string | null>(null); // Added error state
  const [success, setSuccess] = useState(false); // Added success state

  const validateInputs = () => {
    const newErrors: { [key: string]: string } = {};
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Email is invalid";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!validateInputs()) return;

    try {
      const result: any = await forgot_password({ email }).unwrap();
      if (result?.success) {
        setSuccess(true);
        // Navigate to reset password with email in state
        navigate("/reset-password", { state: { email } });
      } else {
        setError(result?.message || "Failed to send reset email");
      }
    } catch (err: any) {
      const errorMessage = err?.data?.message ||
        err?.error?.data?.message ||
        "Failed to send reset email. Please try again.";
      setError(errorMessage);
      setErrors({ form: errorMessage });
    }
  };

  const handleGoBack = () => {
    navigate(-1); // Go back to previous page
  };

  return (
    <div className="min-h-screen bg-[#172934] flex flex-col justify-center py-12 px-2 md:px-8">
      <div className="absolute top-6 left-6">
        <button
          onClick={handleGoBack}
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
              <Church className="w-8 h-8 text-gray-900" />
            </div>
            <div className="absolute -inset-1 bg-yellow-500/20 rounded-full blur-xl -z-10"></div>
          </div>
        </div>

        <h2 className="mt-6 text-center text-3xl font-bold text-white">
          Reset Your Password
        </h2>
        <p className="mt-2 text-center text-gray-400">
          Enter your email to receive a password reset link
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-[#13242e] backdrop-blur-sm border border-gray-700/50 rounded-2xl py-8 px-4 shadow-xl sm:px-10">
          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-[20px] flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <span className="text-red-400 text-sm">{error}</span>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
              <span className="text-green-400 text-sm">
                Reset link sent! Check your email and follow the instructions.
              </span>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-300 mb-2"
              >
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) {
                      setErrors(prev => ({ ...prev, email: "" }));
                    }
                    if (error) setError(null);
                  }}
                  disabled={isLoading}
                  className={`block w-full pl-10 pr-3 py-3 bg-white/5 border rounded-[6px] text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all ${errors.email
                      ? "border-red-500/50"
                      : "border-gray-600/50"
                    }`}
                  placeholder="your@email.com"
                />
              </div>
              {errors.email && (
                <p className="mt-2 text-sm text-red-400">{errors.email}</p>
              )}
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-full shadow-sm text-sm font-semibold text-gray-900 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-[1.02]"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-gray-900 border-t-transparent rounded-full animate-spin"></div>
                    Sending reset link...
                  </div>
                ) : (
                  "Send Reset Link"
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-400">
              Remembered your password?{" "}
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
              Don&apos;t have an account?{" "}
              <Link
                to="/create-account"
                className="font-medium text-yellow-400 hover:text-yellow-300 transition-colors"
              >
                Create one now
              </Link>
            </p>
          </div>
        </div>
        <div className="mt-6 text-center text-sm text-gray-500">
          <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-6">
            <Link
              to="/contact"
              className="text-yellow-400 hover:text-yellow-300 transition-colors"
            >
              Contact support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}