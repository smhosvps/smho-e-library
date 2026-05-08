import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLoginMutation } from "@/redux/api/apiSlice";
import { setCredentials } from "@/redux/features/auth/authSlice";
import { AlertCircle, Loader2, Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

// Security configurations
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION = 5 * 60 * 1000; // 5 minutes
const PASSWORD_MIN_LENGTH = 8;

export default function SignInScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [login, { isLoading, error: serverError }] = useLoginMutation<any>();
  console.log(serverError);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [lockout, setLockout] = useState(false);

  // Lockout timer
  useEffect(() => {
    if (lockout) {
      const timer = setTimeout(() => {
        setLockout(false);
        setAttempts(0);
      }, LOCKOUT_DURATION);
      return () => clearTimeout(timer);
    }
  }, [lockout]);

  // Input validation
  const validateInputs = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address");
      return false;
    }

    if (password.length < PASSWORD_MIN_LENGTH) {
      setError(`Password must be at least ${PASSWORD_MIN_LENGTH} characters`);
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (lockout) {
      setError("Too many failed attempts. Please try again later.");
      return;
    }

    if (!validateInputs()) return;

    try {
      const userData = await login({ email, password }).unwrap();
      dispatch(setCredentials(userData));
      setAttempts(0);
      navigate("/dashboard");
    } catch (err: any) {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);

      if (newAttempts >= MAX_ATTEMPTS) {
        setLockout(true);
        setError("Account temporarily locked due to multiple failed attempts");
        return;
      }

      const errorMessage = err?.data?.message || "Invalid email or password";

      if (errorMessage === "Account not verified") {
        navigate("/otp-verification", { state: { email } });
      } else {
        setError(errorMessage);
      }

      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Left side - Illustration */}
      <div className="hidden lg:flex flex-1 bg-blue-900 p-12 flex-col justify-center items-center text-white">
        <div className="max-w-md">
          <h2 className="text-3xl font-bold mb-6">Welcome Back</h2>
          <p className="text-blue-100 mb-8">
            Sign in to access your account and continue from where you left off.
          </p>
          <div className="bg-white/10 p-6 rounded-xl backdrop-blur-sm">
            <div className="flex space-x-4 mb-6">
              <div className="flex-1 bg-white/20 rounded-lg p-3">
                <div className="h-2 bg-white/40 rounded w-3/4 mb-2"></div>
                <div className="h-2 bg-white/40 rounded w-1/2"></div>
              </div>
              <div className="flex-1 bg-white/20 rounded-lg p-3">
                <div className="h-2 bg-white/40 rounded w-2/3 mb-2"></div>
                <div className="h-2 bg-white/40 rounded w-1/2"></div>
              </div>
            </div>
            <div className="bg-white/20 rounded-lg p-4 mb-4">
              <div className="h-2 bg-white/40 rounded w-5/6 mb-3"></div>
              <div className="h-2 bg-white/40 rounded w-full mb-3"></div>
              <div className="h-2 bg-white/40 rounded w-3/4"></div>
            </div>
            <div className="flex justify-center">
              <div className="h-10 w-32 bg-white/30 rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Sign In Form */}
      <div className="flex-1 flex flex-col justify-center py-12 px-6 lg:px-12">
        <div className="mx-auto w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Sign In</h1>
            Fill in your details to get started
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-6 bg-white rounded-xl p-8 shadow-sm border border-gray-200"
          >
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Email Input */}
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="text-sm font-medium text-gray-700"
              >
                Email
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading || lockout}
                className="w-full focus:ring-blue-500"
                placeholder="Enter your email"
              />
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-gray-700"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-sm text-blue-600 hover:underline focus:outline-none"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading || lockout}
                  className="w-full pr-10 focus:ring-blue-500"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading || lockout}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 font-medium rounded-lg transition duration-200"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing In...
                </>
              ) : lockout ? (
                "Account Locked"
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          <div className="mt-6 flex justify-between text-sm">
            <Link
              to="/forgot-password"
              className="text-blue-600 hover:text-blue-700 hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
