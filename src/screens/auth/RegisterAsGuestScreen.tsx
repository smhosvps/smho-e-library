import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRegisterMutation } from "@/redux/features/user/userApi";

// Password strength validation regex
const PHONE_REGEX = /^\+?\d{7,15}$/; // International phone number format

export default function RegisterAsGuestScreen() {
  const [register, { isLoading }] = useRegisterMutation<any>();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone_number_one: "", 
    address: "",
    password: ""
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [showPassword, setShowPassword] = useState(false);

  const validateInputs = useCallback(() => {
    const newErrors: { [key: string]: string } = {};

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters long";
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }

    // Phone validation
    if (formData.phone_number_one && !PHONE_REGEX.test(formData.phone_number_one)) {
      newErrors.phoneNumber = "Invalid phone number format";
    }

    // Address validation
    if (!formData.address.trim()) {
      newErrors.address = "Address is required";
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateInputs()) return;

    try {
      const result = await register({
        ...formData,
        name: formData.name.trim(),
        email: formData.email.toLowerCase().trim(),
        phoneNumber: formData.phone_number_one.trim(),
        address: formData.address.trim(),
        role: "user"
      }).unwrap();

      if (result?.success) {
        navigate("/otp-verification", { 
          state: { email: formData.email },
          replace: true // Prevent back navigation
        });
      }
    } catch (error: any) {
      const errorMessage = error?.data?.message || "Registration failed. Please try again.";
      setErrors({
        form: errorMessage === "User already exists" 
          ? "Account already exists. Please sign in."
          : errorMessage
      });
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear field-specific error when user types
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: "" }));
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Left side - Illustration */}
      <div className="hidden lg:flex flex-1 bg-blue-900 p-12 flex-col justify-center items-center text-white">
        <div className="max-w-md">
          <h2 className="text-3xl font-bold mb-6">Join Our Community</h2>
          <p className="text-blue-100 mb-8">
            Create an account to access exclusive features, personalized content, and more.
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

      {/* Right side - Registration Form */}
      <div className="flex-1 flex flex-col justify-center py-12 px-6 lg:px-12">
        <div className="mx-auto w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Create Account</h1>
            <p className="mt-2 text-gray-600">Fill in your details to get started</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-xl p-8 shadow-sm border border-gray-200">
            {/* Name and Email Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium text-gray-700">
                  Full Name
                </label>
                <Input
                  value={formData.name}
                  type="text"
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  id="name"
                  placeholder="Enter your name"
                  minLength={2}
                  className={`w-full ${errors.name ? "border-red-500 focus:ring-red-500" : "focus:ring-blue-500"}`}
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>
              
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-gray-700">
                  Email Address
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  id="email"
                  placeholder="Enter your email"
                  autoComplete="username"
                  className={`w-full ${errors.email ? "border-red-500 focus:ring-red-500" : "focus:ring-blue-500"}`}
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>
            </div>

            {/* Phone and Address Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label htmlFor="phoneNumber" className="text-sm font-medium text-gray-700">
                  Phone Number
                </label>
                <Input
                  value={formData.phone_number_one}
                  type="tel"
                  onChange={(e) => handleInputChange('phone_number_one', e.target.value)}
                  id="phoneNumber"
                  placeholder="+2348000000000"
                  pattern="\+?\d{7,15}"
                  className={`w-full ${errors.phoneNumber ? "border-red-500 focus:ring-red-500" : "focus:ring-blue-500"}`}
                />
                {errors.phoneNumber && <p className="text-red-500 text-xs mt-1">{errors.phoneNumber}</p>}
              </div>
              
              <div className="space-y-2">
                <label htmlFor="address" className="text-sm font-medium text-gray-700">
                  Address
                </label>
                <Input
                  type="text"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  id="address"
                  placeholder="Enter your address"
                  className={`w-full ${errors.address ? "border-red-500 focus:ring-red-500" : "focus:ring-blue-500"}`}
                />
                {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-gray-700">
                Password
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  id="password"
                  placeholder="Enter your password"
                  autoComplete="new-password"
                  minLength={8}
                  className={`w-full pr-10 ${errors.password ? "border-red-500 focus:ring-red-500" : "focus:ring-blue-500"}`}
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
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>

            {/* Error Message */}
            {errors.form && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm" role="alert" aria-live="polite">
                {errors.form}
              </div>
            )}

            <Button 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 font-medium rounded-lg transition duration-200" 
              disabled={isLoading}
              type="submit"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              Already have an account?{" "}
              <a href="/login" className="text-blue-600 hover:text-blue-700 font-medium">
                Sign in
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}