/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import { Mail, Lock, Eye, EyeOff, AlertCircle, Church } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useLoginMutation, useGoogleLoginMutation } from './redux/api/apiSlice';
import { useDispatch } from 'react-redux';
import { setCredentials } from './redux/features/auth/authSlice';
import { GoogleLogin, GoogleOAuthProvider, CredentialResponse } from '@react-oauth/google';

// Security configurations
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION = 5 * 60 * 1000; // 5 minutes
const PASSWORD_MIN_LENGTH = 8;

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [login, {  isLoading, }] = useLoginMutation<any>();
  const [googleLogin] = useGoogleLoginMutation<any>();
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
      } else if (errorMessage.includes("login with")) {
        setError(`${errorMessage}. Please use the social login button.`);
      } else {
        setError(errorMessage);
      }

      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  };

  const handleGoogleLoginSuccess = async (credentialResponse: CredentialResponse) => {
    setError(null);
    
    try {
      const { credential } = credentialResponse;
      
      if (!credential) {
        setError("Google login failed. Please try again.");
        return;
      }

      const userData = await googleLogin({ token: credential }).unwrap();
      dispatch(setCredentials(userData));
      navigate("/dashboard");
    } catch (err: any) {
      const errorMessage = err?.data?.message || "Google login failed";
      setError(errorMessage);
      console.error("Google login error:", err);
    }
  };

  const handleGoogleLoginFailure = () => {
    setError("Google login failed. Please try again.");
  };

  return (
    <GoogleOAuthProvider clientId={'800040654689-mk7dvbuujltqc8kgqgv0uptbd2kk22e9.apps.googleusercontent.com'}>
      <div className="min-h-screen bg-[#172934] flex flex-col justify-center py-12 px-2 lg:px-8">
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
            Welcome Back
          </h2>
          <p className="mt-2 text-center text-gray-400">
            Sign in to access your faith-based resources
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-[#13242e] backdrop-blur-sm border border-gray-700/50 rounded-2xl py-8 px-4 shadow-xl sm:px-10">
            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <span className="text-red-400 text-sm">{error}</span>
              </div>
            )}

            <form className="space-y-6" onSubmit={handleSubmit}>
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
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading || lockout}
                    className="block w-full pl-10 pr-3 py-3 bg-white/5 border border-gray-600/50 rounded-[6px] text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all"
                    placeholder="your@email.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-500" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading || lockout}
                    className="block w-full pl-10 pr-12 py-3 bg-white/5 border border-gray-600/50 rounded-[6px] text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading || lockout}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-500 hover:text-gray-400 transition-colors" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-500 hover:text-gray-400 transition-colors" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 bg-white/5 border border-gray-600 rounded focus:ring-yellow-500 text-yellow-500"
                    disabled={isLoading || lockout}
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-400">
                    Remember me
                  </label>
                </div>

                <div className="text-sm">
                  <Link 
                    to="/forgot-password" 
                    className="font-medium text-yellow-400 hover:text-yellow-300 transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isLoading || lockout}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-full shadow-sm text-sm font-semibold text-gray-900 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-[1.02]"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-gray-900 border-t-transparent rounded-full animate-spin"></div>
                      Signing in...
                    </div>
                  ) : (
                    'Sign in'
                  )}
                </button>
              </div>
            </form>

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-700/50"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-gray-800/50 text-gray-400">Or continue with</span>
                </div>
              </div>

              <div className="mt-6">
                <div className="w-full flex justify-center">
                  <GoogleLogin
                    onSuccess={handleGoogleLoginSuccess}
                    onError={handleGoogleLoginFailure}
                    type="standard"
                    theme="filled_black"
                    size="large"
                    text="continue_with"
                    shape="rectangular"
                    logo_alignment="left"
                    width="100%"
                    ux_mode="popup"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-400">
                Don&apos;t have an account?{' '}
                <Link to="/create-account" className="font-medium text-yellow-400 hover:text-yellow-300 transition-colors">
                  Create one now
                </Link>
              </p>
            </div>
          </div>

          <div className="mt-6 text-center text-sm text-gray-400">
            <p>
              By signing in, you agree to our{' '}
              <Link to="/privacy" className="text-yellow-400 hover:text-yellow-300 transition-colors">
                Privacy Policy
              </Link>
            </p>
          </div>
        </div>
      </div>
    </GoogleOAuthProvider>
  );
}