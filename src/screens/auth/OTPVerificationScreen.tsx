
import { useState, useRef, KeyboardEvent, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useActivationMutation,
  useResendOtpMutation,
} from "@/redux/features/user/userApi";
import { toast } from "react-toastify";

export default function OTPVerificationScreen() {
  const [activation, { isLoading: isActivationLoading }] =
    useActivationMutation();
  const [resendOtp, { isLoading: isResendLoading }] = useResendOtpMutation();
  const [otp, setOtp] = useState(["", "", "", "", ""]);
  const location = useLocation();
  const navigate = useNavigate();
  const storedEmail = location.state?.email;
  const [email, setEmail] = useState(storedEmail);
  const [countdown, setCountdown] = useState(60);
  const [error, setError] = useState("");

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
  }, [navigate]);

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

      if (value !== "" && index < 5) {
        inputRefs[index + 1].current?.focus();
      }
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && otp[index] === "" && index > 0) {
      inputRefs[index - 1].current?.focus();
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
        toast.success("Account verified successfully!");
        navigate("/sign-in");
      }
    } catch (err: any) {
      setError(err?.data?.message);
      toast.error("Verification failed. Please try again.");
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0) return;
    try {
      await resendOtp({ email }).unwrap();
      setCountdown(60);
      toast.success("OTP resent successfully!");
    } catch (err) {
      setError("Failed to resend OTP. Please try again.");
      toast.error("Failed to resend OTP. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Left side - Illustration */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-blue-600 to-indigo-800 p-12 flex-col justify-center items-center text-white">
        <div className="max-w-md">
          <h2 className="text-3xl font-bold mb-6">Verify Your Account</h2>
          <p className="text-blue-100 mb-8">
            Enter the verification code sent to your email to secure your
            account and complete the registration process.
          </p>
          <div className="bg-white/10 p-6 rounded-xl backdrop-blur-sm">
            <div className="flex justify-center mb-6">
              <div className="h-16 w-16 bg-white/20 rounded-full flex items-center justify-center">
                <div className="h-8 w-8 bg-white/40 rounded-lg"></div>
              </div>
            </div>
            <div className="flex space-x-2 mb-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="flex-1 h-2 bg-white/20 rounded-full"
                ></div>
              ))}
            </div>
            <div className="flex justify-center">
              <div className="h-10 w-32 bg-white/30 rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - OTP Verification Form */}
      <div className="flex-1 flex flex-col justify-center py-12 px-6 lg:px-12">
        <div className="mx-auto w-full max-w-md">
          {/* Go Back Button */}
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-blue-600 hover:text-blue-700 mb-6 text-sm font-medium"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Go Back
          </button>

          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              OTP Verification
            </h1>
            <p className="mt-2 text-gray-600">
              Enter the 5-digit code sent to your email
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-6 bg-white rounded-xl p-8 shadow-sm border border-gray-200"
          >
            {/* OTP Inputs */}
            <div className="space-y-2">
              <label
                htmlFor="otp-input"
                className="text-sm font-medium text-gray-700"
              >
                Verification Code
              </label>
              <div className="flex justify-between gap-2">
                {otp.map((digit, index) => (
                  <Input
                    key={index}
                    ref={inputRefs[index]}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className="w-12 h-12 text-center text-lg font-semibold focus:ring-blue-500"
                    aria-label={`Digit ${index + 1}`}
                  />
                ))}
              </div>
              {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
            </div>

            <Button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 font-medium rounded-lg transition duration-200"
              disabled={isActivationLoading}
            >
              {isActivationLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                "Verify Account"
              )}
            </Button>
          </form>

          <div className="text-center mt-6">
            <p className="text-sm text-gray-600">
              Didn't receive the code?{" "}
              <button
                onClick={handleResendOtp}
                disabled={countdown > 0 || isResendLoading}
                className="text-blue-600 hover:text-blue-700 font-medium disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                {isResendLoading ? (
                  <>
                    <Loader2 className="inline mr-1 h-4 w-4 animate-spin" />
                    Resending...
                  </>
                ) : countdown > 0 ? (
                  `Resend in ${countdown}s`
                ) : (
                  "Resend OTP"
                )}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
