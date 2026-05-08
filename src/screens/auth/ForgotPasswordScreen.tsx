import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForgot_passwordMutation } from "@/redux/features/user/userApi";
import { ChevronLeft, Loader2 } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();
  const [forgot_password, { isLoading }] = useForgot_passwordMutation();
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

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
    if (!validateInputs()) return;
    try {
      const result: any = await forgot_password({ email }).unwrap();
      if (result?.success) {
        navigate("/reset-password", { state: { email } });
      }
    } catch (err: any) {
      setErrors({ form: err.data.message });
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Left side - Illustration */}
      <div className="hidden relative lg:flex flex-1 bg-blue-900 p-12 flex-col justify-center items-center text-white">
        <div className="absolute top-7">
          <div>
            <Link to="/login">
              <ChevronLeft className="p-2 rounded-full bg-white h-[50px] font-bold w-[50px] text-blue-900" />
            </Link>
          </div>
        </div>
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

      <div className="flex-1 flex flex-col justify-center py-12 px-6 lg:px-12">
        <div className="mx-auto w-full max-w-md">
          <main className="flex-1 flex items-center justify-center p-6">
            <div className="w-full max-w-md space-y-6">
              <div className="text-center">
                <h1 className="text-2xl font-semibold mb-8">Forgot password</h1>
              </div>

              <form
                onSubmit={handleSubmit}
                className="space-y-6 bg-white rounded-xl p-8 shadow-sm border border-gray-200"
              >
                <div className="space-y-2">
                  <label htmlFor="username" className="block font-medium">
                    Email
                  </label>
                  <Input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    id="username"
                    placeholder="Enter your email address"
                    className="w-full"
                  />
                  {errors.email && (
                    <p className="text-red-500 text-sm">{errors.email}</p>
                  )}
                </div>

                {errors.form && (
                  <div
                    className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative"
                    role="alert"
                  >
                    <span className="block sm:inline">{errors.form}</span>
                  </div>
                )}

                <Button
                  className="w-full bg-[#006CE4] hover:bg-[#005bbd]"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submiting...
                    </>
                  ) : (
                    "Submit"
                  )}
                </Button>
              </form>

              <div className="space-y-4 text-center text-sm"></div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
