// import { useState, useEffect } from "react"
// import { useLocation, useNavigate } from "react-router-dom"
// import { Loader2 } from "lucide-react"
// import { Button } from "@/components/ui/button"
// import { Input } from "@/components/ui/input"
// import { toast } from "react-toastify"
// import { useReset_passwordMutation } from "@/redux/features/user/userApi"

// export default function ResetPasswordScreen() {
//   const [resetPassword, { isLoading }] = useReset_passwordMutation()
//   const [errors, setErrors] = useState<{ [key: string]: string }>({})
//   const location = useLocation()
//   const navigate = useNavigate()
//   const storedEmail = location.state?.email
//   const [email, setEmail] = useState(storedEmail)
//   const [otp, setOtp] = useState("")
//   const [newPassword, setNewPassword] = useState("")
//   const [confirmPassword, setConfirmPassword] = useState("")




//   const validateInputs = () => {
//     const newErrors: { [key: string]: string } = {}
//     if (!otp.trim()) {
//       newErrors.otp = "OTP is required"
//     } else if (!/^\d{6}$/.test(otp)) {
//       newErrors.otp = "OTP must be 6 digits"
//     }
//     if (!newPassword) {
//       newErrors.password = "Password is required"
//     } else if (newPassword.length < 8) {
//       newErrors.password = "Password must be at least 8 characters long"
//     } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/.test(newPassword)) {
//       newErrors.password = "Password must include uppercase, lowercase, number, and special character"
//     }
//     if (newPassword !== confirmPassword) {
//       newErrors.confirmPassword = "Passwords do not match"
//     }
//     setErrors(newErrors)
//     return Object.keys(newErrors).length === 0
//   }

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault()
//     if (!validateInputs()) return
//     try {
//       const result = await resetPassword({ email, otp, newPassword }).unwrap()
//       if (result?.success) {
//         toast.success("Password reset successfully!")
//         navigate("/sign-in")
//       }
//     } catch (err: any) {
//       toast.error(err.data?.message || "Failed to reset password. Please try again.")
//       setErrors({ form: err.data?.message || "An error occurred. Please try again." })
//     }
//   }

//   return (
//     <>
//       <div className="min-h-screen flex flex-col bg-gray-100">
//         <main className="flex-1 flex items-center justify-center p-6">
//           <div className="w-full max-w-md space-y-6">
//             <div className="text-center">
//               <h1 className="text-2xl font-semibold mb-8">Reset Password</h1>
//             </div>

//             <form onSubmit={handleSubmit} className="space-y-4 bg-white p-2 rounded-md">
//               <div className="space-y-2">
//                 <label htmlFor="otp" className="block font-medium">
//                   OTP Code
//                 </label>
//                 <Input
//                   id="otp"
//                   value={otp}
//                   onChange={(e) => setOtp(e.target.value)}
//                   placeholder="Enter your OTP"
//                   className={`w-full ${errors.otp ? 'border-red-500' : ''}`}
//                 />
//                 {errors.otp && <p className="text-red-500 text-sm">{errors.otp}</p>}
//               </div>
//               <div className="space-y-2">
//                 <label htmlFor="newPassword" className="block font-medium">
//                   New Password
//                 </label>
//                 <Input
//                   id="newPassword"
//                   type="password"
//                   value={newPassword}
//                   onChange={(e) => setNewPassword(e.target.value)}
//                   placeholder="Enter your new password"
//                   className={`w-full ${errors.password ? 'border-red-500' : ''}`}
//                 />
//                 {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
//               </div>
//               <div className="space-y-2">
//                 <label htmlFor="confirmPassword" className="block font-medium">
//                   Confirm Password
//                 </label>
//                 <Input
//                   id="confirmPassword"
//                   type="password"
//                   value={confirmPassword}
//                   onChange={(e) => setConfirmPassword(e.target.value)}
//                   placeholder="Confirm your new password"
//                   className={`w-full ${errors.confirmPassword ? 'border-red-500' : ''}`}
//                 />
//                 {errors.confirmPassword && <p className="text-red-500 text-sm">{errors.confirmPassword}</p>}
//               </div>

//               {errors.form && (
//                 <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
//                   <span className="block sm:inline">{errors.form}</span>
//                 </div>
//               )}

//               <Button className="w-full bg-[#006CE4] hover:bg-[#005bbd]" disabled={isLoading}>
//                 {isLoading ? (
//                   <>
//                     <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                     Resetting Password...
//                   </>
//                 ) : (
//                   'Reset Password'
//                 )}
//               </Button>
//             </form>


//             <div className="pt-4 text-gray-500">
//               <p>All rights reserved.</p>
//               <p>Copyright 2025 – SMHOS Asset Management™</p>
//             </div>
//           </div>

//         </main>
//       </div>
//     </>
//   )
// }



import { useState, useEffect } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { Loader2, ArrowLeft, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "react-toastify"
import { useReset_passwordMutation } from "@/redux/features/user/userApi"

export default function ResetPasswordScreen() {
  const [resetPassword, { isLoading }] = useReset_passwordMutation()
  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const location = useLocation()
  const navigate = useNavigate()
  const storedEmail = location.state?.email
  const [email, setEmail] = useState(storedEmail)
  const [otp, setOtp] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  console.log(setEmail)

    useEffect(() => {
    if (storedEmail) {
      setEmail(storedEmail)
    } else {
      navigate("/forgot-password")
    }
  }, [navigate])

  const validateInputs = () => {
    const newErrors: { [key: string]: string } = {}
    if (!otp.trim()) {
      newErrors.otp = "OTP is required"
    } else if (!/^\d{5}$/.test(otp)) {
      newErrors.otp = "OTP must be 5 digits"
    }
    if (!newPassword) {
      newErrors.password = "Password is required"
    } else if (newPassword.length < 8) {
      newErrors.password = "Password must be at least 8 characters long"
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/.test(newPassword)) {
      newErrors.password = "Password must include uppercase, lowercase, number, and special character"
    }
    if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match"
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateInputs()) return
    try {
      const result = await resetPassword({ email, otp, newPassword }).unwrap()
      if (result?.success) {
        toast.success("Password reset successfully!")
        navigate("/sign-in")
      }
    } catch (err: any) {
      toast.error(err.data?.message || "Failed to reset password. Please try again.")
      setErrors({ form: err.data?.message || "An error occurred. Please try again." })
    }
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Left side - Illustration */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-blue-600 to-indigo-800 p-12 flex-col justify-center items-center text-white">
        <div className="max-w-md">
          <h2 className="text-3xl font-bold mb-6">Reset Your Password</h2>
          <p className="text-blue-100 mb-8">
            Enter the OTP sent to your email and create a new secure password to regain access to your account.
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

      {/* Right side - Reset Password Form */}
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
            <h1 className="text-3xl font-bold text-gray-900">Reset Password</h1>
            <p className="mt-2 text-gray-600">Enter the OTP and your new password</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-xl p-8 shadow-sm border border-gray-200">
            {/* OTP Input */}
            <div className="space-y-2">
              <label htmlFor="otp" className="text-sm font-medium text-gray-700">
                OTP Code
              </label>
              <Input
                id="otp"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter the 6-digit OTP"
                className={`w-full ${errors.otp ? "border-red-500 focus:ring-red-500" : "focus:ring-blue-500"}`}
              />
              {errors.otp && <p className="text-red-500 text-xs mt-1">{errors.otp}</p>}
            </div>

            {/* New Password Input */}
            <div className="space-y-2">
              <label htmlFor="newPassword" className="text-sm font-medium text-gray-700">
                New Password
              </label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter your new password"
                  className={`w-full pr-10 ${errors.password ? "border-red-500 focus:ring-red-500" : "focus:ring-blue-500"}`}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>

            {/* Confirm Password Input */}
            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">
                Confirm Password
              </label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your new password"
                  className={`w-full pr-10 ${errors.confirmPassword ? "border-red-500 focus:ring-red-500" : "focus:ring-blue-500"}`}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
            </div>

            {/* Error Message */}
            {errors.form && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm" role="alert">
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
                  Resetting Password...
                </>
              ) : (
                'Reset Password'
              )}
            </Button>
          </form>

          <div className="mt-8 text-center text-xs text-gray-500">
            <p>All rights reserved.</p>
            <p>Copyright 2025 – SMHOS Asset Management™</p>
          </div>
        </div>
      </div>
    </div>
  )
}