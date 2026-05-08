/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback } from "react";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  AlertCircle,
  Church,
  Check,
  Calendar,
  Globe,
  ArrowLeft,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useGoogleLoginMutation } from "./redux/api/apiSlice";
import { useDispatch } from "react-redux";
import { setCredentials } from "./redux/features/auth/authSlice";
import {
  GoogleLogin,
  GoogleOAuthProvider,
  CredentialResponse,
} from "@react-oauth/google";
import { useRegisterMutation } from "./redux/features/user/userApi";

// Import countries data
import countries from "./hooks/data/countries.json";

export default function CreateAccountPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    country: "",
    dateOfBirth: "",
    gender: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [error, setError] = useState<string | null>(null);
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [register, { isLoading: isRegisterLoading }] =
    useRegisterMutation<any>();
  const [googleLogin, { isLoading: isGoogleLoading }] =
    useGoogleLoginMutation<any>();

  // Calculate maximum birth date (14 years ago)
  const calculateMaxBirthDate = () => {
    const today = new Date();
    const maxBirthDate = new Date(
      today.getFullYear() - 14,
      today.getMonth(),
      today.getDate()
    );
    return maxBirthDate.toISOString().split("T")[0];
  };

  const calculateMinBirthDate = () => {
    const today = new Date();
    const minBirthDate = new Date(
      today.getFullYear() - 120,
      today.getMonth(),
      today.getDate()
    );
    return minBirthDate.toISOString().split("T")[0];
  };

  const validateInputs = useCallback(() => {
    const newErrors: { [key: string]: string } = {};

    // First name validation
    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required";
    } else if (formData.firstName.trim().length < 2) {
      newErrors.firstName = "First name must be at least 2 characters";
    }

    // Last name validation
    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required";
    } else if (formData.lastName.trim().length < 2) {
      newErrors.lastName = "Last name must be at least 2 characters";
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    } else if (
      !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/.test(
        formData.password
      )
    ) {
      newErrors.password =
        "Include uppercase, lowercase, number & special character";
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    // Country validation
    if (!formData.country.trim()) {
      newErrors.country = "Please select your country";
    }

    // Date of Birth validation
    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = "Date of birth is required";
    } else {
      const birthDate = new Date(formData.dateOfBirth);
      const today = new Date();

      // Calculate age correctly without reassigning const
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();

      if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birthDate.getDate())
      ) {
        age--; // Use let instead of const to allow reassignment
      }

      if (age < 14) {
        newErrors.dateOfBirth = "You must be at least 14 years old";
      } else if (age > 120) {
        newErrors.dateOfBirth = "Please enter a valid date of birth";
      }
    }

    // Gender validation
    if (!formData.gender) {
      newErrors.gender = "Please select your gender";
    }

    // Terms validation
    if (!acceptTerms) {
      newErrors.terms = "You must accept the Terms and Privacy Policy";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, acceptTerms]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear specific error when user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateInputs()) return;

    try {
      const result: any = await register({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(), // Make sure this is included
        email: formData.email.toLowerCase().trim(),
        password: formData.password,
        role: "user", // This is required and should always be "user" for registration
        address: "", // Provide empty string or actual value if you have address field
        country: formData.country,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        register_source: "web",
        register_device: navigator.userAgent || "unknown",
      }).unwrap();

      if (result?.success) {
        navigate("/otp-verification", {
          state: { email: formData.email },
          replace: true,
        });
      }
    } catch (err: any) {
      const errorMessage =
        err?.data?.message ||
        err?.error?.data?.message ||
        "Registration failed. Please try again.";

      if (
        errorMessage.includes("already exists") ||
        errorMessage.includes("duplicate")
      ) {
        setError(
          "An account with this email already exists. Please sign in instead."
        );
      } else {
        setError(errorMessage);
      }
    }
  };

  const handleGoogleLoginSuccess = async (
    credentialResponse: CredentialResponse
  ) => {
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

  const passwordStrength = () => {
    const password = formData.password;
    if (password.length === 0) return 0;

    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[@$!%*?&]/.test(password)) strength++;

    return Math.min(strength, 5); // Max 5 for rating
  };

  const getStrengthColor = () => {
    const strength = passwordStrength();
    if (strength <= 1) return "bg-red-500";
    if (strength <= 2) return "bg-orange-500";
    if (strength <= 3) return "bg-yellow-500";
    if (strength <= 4) return "bg-blue-500";
    return "bg-green-500";
  };

  const getStrengthText = () => {
    const strength = passwordStrength();
    if (strength === 0) return "Enter a password";
    if (strength === 1) return "Very Weak";
    if (strength === 2) return "Weak";
    if (strength === 3) return "Fair";
    if (strength === 4) return "Good";
    return "Strong";
  };

  const handleGoBack = () => {
    navigate(-1); // Go back to previous page
  };


  const isLoading = isRegisterLoading || isGoogleLoading;
  const maxBirthDate = calculateMaxBirthDate();
  const minBirthDate = calculateMinBirthDate();

  return (
    <GoogleOAuthProvider
      clientId={
        "800040654689-mk7dvbuujltqc8kgqgv0uptbd2kk22e9.apps.googleusercontent.com"
      }
    >
      <div className="min-h-screen bg-[#172934] flex flex-col justify-center py-12 px-2 lg:px-8">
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
            Create Your Account
          </h2>
          <p className="mt-2 text-center text-gray-400">
            Join our community of faith-based families
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
          <div className="bg-[#13242e] backdrop-blur-sm border border-gray-700/50 rounded-2xl py-8 px-4 shadow-xl sm:px-10">
            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                <span className="text-red-400 text-sm">{error}</span>
              </div>
            )}

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* First Name */}
                <div>
                  <label
                    htmlFor="firstName"
                    className="block text-sm font-medium text-gray-300 mb-2"
                  >
                    First Name *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-500" />
                    </div>
                    <input
                      id="firstName"
                      name="firstName"
                      type="text"
                      autoComplete="given-name"
                      required
                      value={formData.firstName}
                      onChange={handleChange}
                      disabled={isLoading}
                      className={`block w-full pl-10 pr-3 py-3 bg-white/5 border rounded-[6px] text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all ${errors.firstName
                          ? "border-red-500/50"
                          : "border-gray-600/50"
                        }`}
                      placeholder="John"
                    />
                  </div>
                  {errors.firstName && (
                    <p className="mt-2 text-sm text-red-400">
                      {errors.firstName}
                    </p>
                  )}
                </div>

                {/* Last Name */}
                <div>
                  <label
                    htmlFor="lastName"
                    className="block text-sm font-medium text-gray-300 mb-2"
                  >
                    Last Name *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-500" />
                    </div>
                    <input
                      id="lastName"
                      name="lastName"
                      type="text"
                      autoComplete="family-name"
                      required
                      value={formData.lastName}
                      onChange={handleChange}
                      disabled={isLoading}
                      className={`block w-full pl-10 pr-3 py-3 bg-white/5 border rounded-[6px] text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all ${errors.lastName
                          ? "border-red-500/50"
                          : "border-gray-600/50"
                        }`}
                      placeholder="Doe"
                    />
                  </div>
                  {errors.lastName && (
                    <p className="mt-2 text-sm text-red-400">
                      {errors.lastName}
                    </p>
                  )}
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Email Address *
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
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isLoading}
                    className={`block w-full pl-10 pr-3 py-3 bg-white/5 border rounded-[6px] text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all ${errors.email ? "border-red-500/50" : "border-gray-600/50"
                      }`}
                    placeholder="your@email.com"
                  />
                </div>
                {errors.email && (
                  <p className="mt-2 text-sm text-red-400">{errors.email}</p>
                )}
              </div>

              {/* Country */}
              <div>
                <label
                  htmlFor="country"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Country *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Globe className="h-5 w-5 text-gray-500" />
                  </div>
                  <select
                    id="country"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    disabled={isLoading}
                    className={`block w-full pl-10 pr-10 py-3 bg-gray-800 border rounded-[6px] text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all appearance-none ${errors.country
                        ? "border-red-500/50"
                        : "border-gray-600/50"
                      }`}
                  >
                    <option value="">Select your country</option>
                    {countries.map((country: any) => (
                      <option key={country.code} value={country.name}>
                        {country.name}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <svg
                      className="h-5 w-5 text-gray-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>
                {errors.country && (
                  <p className="mt-2 text-sm text-red-400">{errors.country}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Date of Birth */}
                <div>
                  <label
                    htmlFor="dateOfBirth"
                    className="block text-sm font-medium text-gray-300 mb-2"
                  >
                    Date of Birth *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar className="h-5 w-5 text-gray-500" />
                    </div>
                    <input
                      id="dateOfBirth"
                      name="dateOfBirth"
                      type="date"
                      autoComplete="bday"
                      required
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      disabled={isLoading}
                      max={maxBirthDate}
                      min={minBirthDate}
                      className={`block w-full pl-10 pr-3 py-3 bg-white/5 border rounded-[6px] text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all ${errors.dateOfBirth
                          ? "border-red-500/50"
                          : "border-gray-600/50"
                        }`}
                    />
                  </div>
                  {errors.dateOfBirth && (
                    <p className="mt-2 text-sm text-red-400">
                      {errors.dateOfBirth}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-gray-400">
                    You must be at least 14 years old
                  </p>
                </div>

                {/* Gender */}
                <div>
                  <label
                    htmlFor="gender"
                    className="block text-sm font-medium text-gray-300 mb-2"
                  >
                    Gender *
                  </label>
                  <select
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    disabled={isLoading}
                    className={`block w-full px-3 py-3 bg-gray-800 border rounded-[6px] text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all ${errors.gender ? "border-red-500/50" : "border-gray-600/50"
                      }`}
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                  {errors.gender && (
                    <p className="mt-2 text-sm text-red-400">{errors.gender}</p>
                  )}
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Password *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-500" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    disabled={isLoading}
                    className={`block w-full pl-10 pr-12 py-3 bg-white/5 border rounded-[6px] text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all ${errors.password
                        ? "border-red-500/50"
                        : "border-gray-600/50"
                      }`}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-500 hover:text-gray-400 transition-colors" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-500 hover:text-gray-400 transition-colors" />
                    )}
                  </button>
                </div>

                {/* Password Strength Indicator */}
                {formData.password && (
                  <div className="mt-3 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Password strength:</span>
                      <span
                        className={`font-medium ${passwordStrength() >= 5
                            ? "text-green-400"
                            : passwordStrength() >= 4
                              ? "text-blue-400"
                              : passwordStrength() >= 3
                                ? "text-yellow-400"
                                : passwordStrength() >= 2
                                  ? "text-orange-400"
                                  : "text-red-400"
                          }`}
                      >
                        {getStrengthText()}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${getStrengthColor()}`}
                        style={{ width: `${(passwordStrength() / 5) * 100}%` }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs text-gray-400">
                      <div className="flex items-center gap-1">
                        <Check
                          className={`w-3 h-3 ${formData.password.length >= 8
                              ? "text-green-400"
                              : "text-gray-600"
                            }`}
                        />
                        At least 8 characters
                      </div>
                      <div className="flex items-center gap-1">
                        <Check
                          className={`w-3 h-3 ${/[a-z]/.test(formData.password)
                              ? "text-green-400"
                              : "text-gray-600"
                            }`}
                        />
                        One lowercase letter
                      </div>
                      <div className="flex items-center gap-1">
                        <Check
                          className={`w-3 h-3 ${/[A-Z]/.test(formData.password)
                              ? "text-green-400"
                              : "text-gray-600"
                            }`}
                        />
                        One uppercase letter
                      </div>
                      <div className="flex items-center gap-1">
                        <Check
                          className={`w-3 h-3 ${/[0-9]/.test(formData.password)
                              ? "text-green-400"
                              : "text-gray-600"
                            }`}
                        />
                        One number
                      </div>
                      <div className="flex items-center gap-1">
                        <Check
                          className={`w-3 h-3 ${/[@$!%*?&]/.test(formData.password)
                              ? "text-green-400"
                              : "text-gray-600"
                            }`}
                        />
                        One special character
                      </div>
                    </div>
                  </div>
                )}
                {errors.password && (
                  <p className="mt-2 text-sm text-red-400">{errors.password}</p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Confirm Password *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-500" />
                  </div>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    disabled={isLoading}
                    className={`block w-full pl-10 pr-12 py-3 bg-white/5 border rounded-[6px] text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all ${errors.confirmPassword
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
                  <p className="mt-2 text-sm text-red-400">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              {/* Terms and Conditions */}
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    id="terms"
                    name="terms"
                    type="checkbox"
                    checked={acceptTerms}
                    onChange={(e) => {
                      setAcceptTerms(e.target.checked);
                      if (errors.terms) {
                        setErrors((prev) => ({ ...prev, terms: "" }));
                      }
                    }}
                    disabled={isLoading}
                    className="h-4 w-4 bg-white/5 border border-gray-600 rounded-[6px] focus:ring-yellow-500 text-yellow-500"
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="terms" className="text-gray-400">
                    I agree to the{" "}
                    <Link
                      to="/terms"
                      className="text-yellow-400 hover:text-yellow-300 transition-colors"
                    >
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link
                      to="/privacy"
                      className="text-yellow-400 hover:text-yellow-300 transition-colors"
                    >
                      Privacy Policy
                    </Link>
                  </label>
                  {errors.terms && (
                    <p className="mt-2 text-sm text-red-400">{errors.terms}</p>
                  )}
                </div>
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
                      Creating account...
                    </div>
                  ) : (
                    "Create Account"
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
                  <span className="px-2 bg-gray-800/50 text-gray-400">
                    Or sign up with
                  </span>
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
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-medium text-yellow-400 hover:text-yellow-300 transition-colors"
                >
                  Sign in instead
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
    </GoogleOAuthProvider>
  );
}
