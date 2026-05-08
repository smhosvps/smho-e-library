/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Globe,
  Camera,
  Shield,
  ArrowLeft,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle,
  Trash2,
  Ban,
  Clock,
  AlertTriangle,
  Lock,
  Key,
  Eye,
  EyeOff,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useGetUserQuery } from "@/redux/api/apiSlice";
import {
  useCancelDeletionMutation,
  useDeleteMyAccountMutation,
  useGetUserStatusQuery,
  useUpdateAvatarMutation,
  useUpdateUserDataMutation,
  useUpdatePasswordMutation,
} from "@/redux/features/user/userApi";
import {
  useCreateDeletionReasonMutation,
  useReverseDeleteDeletionReasonMutation,
} from "@/redux/features/deleterReasonsApi/deleteReasonsApi";
import countries from "../hooks/data/countries.json";
import { toast } from "react-toastify";

// Shadcn UI components
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Validation schemas (unchanged)
const profileSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters").max(50),
  lastName: z.string().min(2, "Last name must be at least 2 characters").max(50),
  email: z.string().email("Please enter a valid email address"),
  phoneNumber: z.string().optional().refine(
    (val) => !val || /^\+[1-9]\d{1,14}$/.test(val),
    "Please enter a valid E.164 phone number (e.g., +1234567890)"
  ),
  dateOfBirth: z.string().optional(),
  gender: z.string().optional(),
  address: z.string().optional(),
  country: z.string().optional(),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "Password must be at least 8 characters").regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
    ),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ProfileFormData = z.infer<typeof profileSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

interface Reason {
  label: string;
  value: string;
}

// Password Modal (responsive)
const PasswordModal = ({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
  errors,
  register,
  handleSubmit,
  watch,
}: any) => {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const newPassword = watch("newPassword");

  const passwordStrength = () => {
    if (!newPassword) return 0;
    let strength = 0;
    if (newPassword.length >= 8) strength++;
    if (/[A-Z]/.test(newPassword)) strength++;
    if (/[a-z]/.test(newPassword)) strength++;
    if (/[0-9]/.test(newPassword)) strength++;
    if (/[@$!%*?&]/.test(newPassword)) strength++;
    return Math.min(strength, 5);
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md w-[calc(100%-2rem)] max-w-md bg-[#1b2e39] border-gray-700 text-white rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Key className="w-5 h-5 text-yellow-400" />
            Change Password
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Update your password to keep your account secure.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="currentPassword" className="text-gray-300">
              Current Password *
            </Label>
            <div className="relative">
              <Input
                id="currentPassword"
                type={showCurrentPassword ? "text" : "password"}
                {...register("currentPassword")}
                className="bg-gray-800/50 border-gray-700 text-white pr-10"
                placeholder="Enter current password"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
              >
                {showCurrentPassword ? (
                  <EyeOff className="w-4 h-4 text-gray-500 hover:text-gray-400" />
                ) : (
                  <Eye className="w-4 h-4 text-gray-500 hover:text-gray-400" />
                )}
              </button>
            </div>
            {errors.currentPassword && (
              <p className="text-sm text-red-400">{errors.currentPassword.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="newPassword" className="text-gray-300">
              New Password *
            </Label>
            <div className="relative">
              <Input
                id="newPassword"
                type={showNewPassword ? "text" : "password"}
                {...register("newPassword")}
                className="bg-gray-800/50 border-gray-700 text-white pr-10"
                placeholder="Enter new password"
                autoComplete="new-password"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2"
                onClick={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? (
                  <EyeOff className="w-4 h-4 text-gray-500" />
                ) : (
                  <Eye className="w-4 h-4 text-gray-500" />
                )}
              </button>
            </div>
            {newPassword && (
              <div className="mt-2 space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-400">Password strength:</span>
                  <span className={`font-medium ${passwordStrength() >= 5 ? "text-green-400" :
                      passwordStrength() >= 4 ? "text-blue-400" :
                        passwordStrength() >= 3 ? "text-yellow-400" :
                          passwordStrength() >= 2 ? "text-orange-400" : "text-red-400"
                    }`}>{getStrengthText()}</span>
                </div>
                <div className="h-1.5 w-full bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${getStrengthColor()}`}
                    style={{ width: `${(passwordStrength() / 5) * 100}%` }}
                  />
                </div>
              </div>
            )}
            {errors.newPassword && (
              <p className="text-sm text-red-400">{errors.newPassword.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="text-gray-300">
              Confirm New Password *
            </Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                {...register("confirmPassword")}
                className="bg-gray-800/50 border-gray-700 text-white pr-10"
                placeholder="Confirm new password"
                autoComplete="new-password"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4 text-gray-500" />
                ) : (
                  <Eye className="w-4 h-4 text-gray-500" />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-sm text-red-400">{errors.confirmPassword.message}</p>
            )}
          </div>

          <div className="p-3 bg-gray-800/30 border border-gray-700 rounded-lg">
            <p className="text-xs font-medium text-gray-300 mb-1">Password Requirements:</p>
            <ul className="text-xs text-gray-400 space-y-0.5">
              <li className={`flex items-center ${newPassword?.length >= 8 ? "text-green-400" : ""}`}>
                <div className={`w-1 h-1 rounded-full mr-1.5 ${newPassword?.length >= 8 ? "bg-green-400" : "bg-gray-600"}`} />
                At least 8 characters
              </li>
              <li className={`flex items-center ${/[A-Z]/.test(newPassword) ? "text-green-400" : ""}`}>
                <div className={`w-1 h-1 rounded-full mr-1.5 ${/[A-Z]/.test(newPassword) ? "bg-green-400" : "bg-gray-600"}`} />
                One uppercase letter
              </li>
              <li className={`flex items-center ${/[a-z]/.test(newPassword) ? "text-green-400" : ""}`}>
                <div className={`w-1 h-1 rounded-full mr-1.5 ${/[a-z]/.test(newPassword) ? "bg-green-400" : "bg-gray-600"}`} />
                One lowercase letter
              </li>
              <li className={`flex items-center ${/\d/.test(newPassword) ? "text-green-400" : ""}`}>
                <div className={`w-1 h-1 rounded-full mr-1.5 ${/\d/.test(newPassword) ? "bg-green-400" : "bg-gray-600"}`} />
                One number
              </li>
              <li className={`flex items-center ${/[@$!%*?&]/.test(newPassword) ? "text-green-400" : ""}`}>
                <div className={`w-1 h-1 rounded-full mr-1.5 ${/[@$!%*?&]/.test(newPassword) ? "bg-green-400" : "bg-gray-600"}`} />
                One special character (@$!%*?&)
              </li>
            </ul>
          </div>

          <DialogFooter className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-gray-700 text-gray-300 hover:bg-gray-800 rounded-full w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full w-full sm:w-auto"
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isLoading ? "Updating..." : "Update Password"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// Delete Modal (responsive)
const DeleteModal = ({
  modalVisible,
  setModalVisible,
  handleDelete,
  isLoading,
  type,
}: any) => {
  return (
    <AlertDialog open={modalVisible} onOpenChange={setModalVisible}>
      <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md bg-[#1b2e39] border-gray-700 text-white rounded-2xl">
        <AlertDialogHeader>
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full ${type === "delete" ? "bg-red-500/20" : "bg-blue-500/20"}`}>
              {type === "delete" ? (
                <AlertTriangle className="w-5 h-5 text-red-400" />
              ) : (
                <Ban className="w-5 h-5 text-blue-400" />
              )}
            </div>
            <AlertDialogTitle>
              {type === "delete" ? "Confirm Account Deletion" : "Confirm Cancellation"}
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-gray-400">
            {type === "delete"
              ? "Your account will be scheduled for deletion in 7 days. During this period:"
              : "Are you sure you want to cancel the account deletion?"}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {type === "delete" && (
          <div className="mt-2 space-y-2 text-sm text-gray-300">
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-gray-400 mt-0.5" />
              <span>You can cancel the deletion anytime within 7 days</span>
            </div>
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-gray-400 mt-0.5" />
              <span>After 7 days, all your data will be permanently deleted</span>
            </div>
          </div>
        )}
        {type !== "delete" && (
          <p className="text-gray-300 mt-2">
            Your account will remain active and all data will be preserved.
          </p>
        )}
        <AlertDialogFooter className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
          <AlertDialogCancel
            disabled={isLoading}
            className="border-gray-700 text-gray-300 hover:bg-gray-800 rounded-full w-full sm:w-auto"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isLoading}
            className={`${type === "delete"
                ? "bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20"
                : "bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/20"
              } rounded-full w-full sm:w-auto flex items-center justify-center`}
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {type === "delete" ? (isLoading ? "Processing..." : "Confirm") : (isLoading ? "Cancelling..." : "Yes, Cancel Deletion")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

// Main Component (fully responsive)
export default function EditProfilePage() {
  const { data: apiResponse, isLoading: isLoadingUser, refetch: refetchUser } = useGetUserQuery();
  const [updateUserData, { isLoading: isUpdating }] = useUpdateUserDataMutation();
  const [updatePassword, { isLoading: isUpdatingPassword }] = useUpdatePasswordMutation();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  const handleButtonClick = () => fileInputRef.current?.click();

  const [updateAvatar, { isLoading: loadingAvatar, isSuccess: successAvatar, error: errorAvatar }] = useUpdateAvatarMutation();
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [reason, setReason] = useState("");

  const user = apiResponse?.user;
  const userId = user?._id;

  const [deleteMyAccount, { isLoading: isDeleting }] = useDeleteMyAccountMutation();
  const [cancelDeletion, { isLoading: isCancelling }] = useCancelDeletionMutation();
  const { refetch: refetchStatus } = useGetUserStatusQuery(userId, { skip: !userId });
  const [createDeletionReason, { isLoading: loadingDeleteReason }] = useCreateDeletionReasonMutation();
  const [reverseDeleteDeletionReason, { isLoading: loadingReverseDeletionReason }] = useReverseDeleteDeletionReasonMutation();

  const imageHandler = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }
      const fileReader = new FileReader();
      fileReader.onload = () => {
        if (fileReader.readyState === 2) {
          const avatar = fileReader.result as string;
          updateAvatar(avatar);
          setAvatarPreview(fileReader.result as string);
        }
      };
      fileReader.readAsDataURL(file);
    }
  };

  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    reset: resetProfile,
    formState: { errors: profileErrors, isDirty: isProfileDirty },
  } = useForm<ProfileFormData>({ resolver: zodResolver(profileSchema), defaultValues: { firstName: "", lastName: "", email: "", phoneNumber: "", dateOfBirth: "", gender: "", address: "", country: "" } });

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    reset: resetPassword,
    watch: watchPassword,
    formState: { errors: passwordErrors },
  } = useForm<PasswordFormData>({ resolver: zodResolver(passwordSchema), defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" } });

  useEffect(() => {
    if (user) {
      resetProfile({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phoneNumber: user.phoneNumber || "",
        dateOfBirth: user.dateOfBirth || "",
        gender: user.gender || "",
        address: user.address || "",
        country: user.country || "",
      });
      if (user.avatar?.url) setAvatarPreview(user.avatar.url);
    }
  }, [user, resetProfile]);

  const reasons: Reason[] = [
    { label: "No longer using the service", value: "No longer using the service" },
    { label: "Difficulty navigating platform", value: "Difficulty navigating platform" },
    { label: "Account security concern", value: "Account security concern" },
    { label: "Privacy concern", value: "Privacy concern" },
    { label: "Personal reasons", value: "Personal reasons" },
    { label: "Other", value: "Other" },
  ];

  const onSubmitProfile = async (data: ProfileFormData) => {
    try {
      setError(null);
      setSuccess(null);
      const updateData = {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phoneNumber: data.phoneNumber || "",
        dateOfBirth: data.dateOfBirth || "",
        gender: data.gender || "",
        address: data.address || "",
        country: data.country || "",
      };
      const response: any = await updateUserData(updateData).unwrap();
      if (response.success) {
        setSuccess("Profile updated successfully!");
        refetchUser();
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (err: any) {
      setError(err?.data?.message || err?.error?.data?.message || "Failed to update profile. Please try again.");
    }
  };

  const onSubmitPassword = async (data: PasswordFormData) => {
    try {
      setError(null);
      setPasswordSuccess(null);
      if (!userId) {
        setError("User ID not found. Please refresh the page.");
        return;
      }
      const response: any = await updatePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword, id: userId }).unwrap();
      if (response.success) {
        setPasswordSuccess("Password updated successfully!");
        resetPassword();
        setIsPasswordModalOpen(false);
        setTimeout(() => setPasswordSuccess(null), 3000);
      }
    } catch (err: any) {
      let errorMessage = "Failed to update password. Please try again.";
      if (err?.data?.message) errorMessage = err.data.message;
      else if (err?.error?.data?.message) errorMessage = err.error.data.message;
      else if (err?.status === 400) errorMessage = "Current password is incorrect.";
      else if (err?.status === 401) errorMessage = "Authentication failed. Please log in again.";
      setError(errorMessage);
      setPasswordSuccess(null);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setError(null);
      if (reason && userId) await createDeletionReason({ userId, reason }).unwrap();
      const result: any = await deleteMyAccount(userId).unwrap();
      if (result?.success) {
        setDeleteModalVisible(false);
        setSuccess("Account deletion scheduled. You have 7 days to cancel.");
        refetchStatus();
        refetchUser();
      }
    } catch (err: any) {
      setError(err?.data?.message || "Failed to schedule account deletion. Please try again.");
    }
  };

  const handleCancelDeletionRequest = async () => {
    try {
      setError(null);
      if (userId) await reverseDeleteDeletionReason(userId).unwrap();
      const result: any = await cancelDeletion(userId).unwrap();
      if (result?.success) {
        setCancelModalVisible(false);
        setSuccess("Account deletion cancelled successfully!");
        refetchStatus();
        refetchUser();
      }
    } catch (err: any) {
      setError(err?.data?.message || "Failed to cancel deletion. Please try again.");
    }
  };

  const handleDeleteRequest = () => {
    if (!reason) {
      setError("Please select a reason for deletion");
      return;
    }
    setDeleteModalVisible(true);
  };

  const getDaysRemaining = () => {
    if (user?.deletionRequestDate) {
      const deletionDate = new Date(user.deletionRequestDate);
      deletionDate.setDate(deletionDate.getDate() + 7);
      const diffDays = Math.ceil((deletionDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
      return Math.max(0, diffDays);
    }
    return 0;
  };

  const calculateMaxBirthDate = () => {
    const today = new Date();
    return new Date(today.getFullYear() - 14, today.getMonth(), today.getDate()).toISOString().split("T")[0];
  };
  const calculateMinBirthDate = () => {
    const today = new Date();
    return new Date(today.getFullYear() - 120, today.getMonth(), today.getDate()).toISOString().split("T")[0];
  };

  const daysRemaining = getDaysRemaining();
  const isPendingDeletion = user?.status === "pending-deletion";
  const isLoading = isDeleting || loadingDeleteReason || loadingReverseDeletionReason || isCancelling;

  useEffect(() => {
    if (successAvatar) {
      refetchUser();
      toast.success("Successfully updated your Profile Picture");
    }
    if (errorAvatar) {
      if ("data" in errorAvatar) toast.error((errorAvatar as any).data.message);
    }
  }, [successAvatar, errorAvatar, refetchUser]);

  const handleClosePasswordModal = () => {
    setIsPasswordModalOpen(false);
    setError(null);
    resetPassword();
  };

  if (isLoadingUser) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
        <div className="text-center"><Loader2 className="w-12 h-12 text-yellow-500 animate-spin mx-auto mb-4" /><p className="text-gray-400">Loading your profile...</p></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">User not found</h3>
          <p className="text-gray-400 mb-6">Please log in to view your profile</p>
          <Link to="/login" className="inline-flex items-center gap-2 px-6 py-3 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-full">Go to Login</Link>
        </div>
      </div>
    );
  }

  const isSocialLoginUser = user.provider !== "local";

  return (
    <div className="min-h-screen bg-[#1b2e39] py-6 px-0 lg:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors mb-6 md:mb-8 bg-gray-800/30 px-3 py-2 rounded-full hover:bg-gray-800/50"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back</span>
        </button>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 md:mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">Edit Profile</h1>
            <p className="text-gray-300 text-sm md:text-base">Update your personal information</p>
          </div>
          <div className="self-start sm:self-auto">
            <span className="px-3 py-1.5 bg-green-500/10 text-green-400 text-sm font-medium rounded-full flex items-center gap-2">
              <Shield className="w-4 h-4" />
              {user.role === "user" ? "Member" : "Admin"}
            </span>
          </div>
        </div>

        {/* Success/Error messages */}
        {success && (
          <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
            <span className="text-green-400 text-sm md:text-base">{success}</span>
          </div>
        )}
        {passwordSuccess && (
          <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
            <span className="text-green-400 text-sm md:text-base">{passwordSuccess}</span>
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <span className="text-red-400 text-sm md:text-base">{error}</span>
          </div>
        )}

        {/* Two‑column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Left column – avatar & account summary */}
          <div className="lg:col-span-1 space-y-6">
            {/* Avatar card */}
            <div className="bg-[#13242e] border border-gray-700 rounded-2xl p-6">
              <div className="text-center">
                <div className="relative inline-block">
                  <div className="w-28 h-28 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-yellow-500/50 mx-auto mb-4">
                    {avatarPreview ? (
                      <img src={avatarPreview} alt={`${user.firstName} ${user.lastName}`} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center text-3xl font-bold text-gray-900">
                        {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={handleButtonClick}
                    disabled={loadingAvatar}
                    className="absolute bottom-2 right-2 p-2 bg-gray-900 border border-gray-700 rounded-full hover:bg-gray-800 transition-colors"
                  >
                    <Camera className="w-4 h-4 md:w-5 md:h-5 text-white" />
                  </button>
                  <input type="file" accept="image/*" ref={fileInputRef} onChange={imageHandler} className="hidden" />
                </div>
                <button
                  onClick={handleButtonClick}
                  disabled={loadingAvatar}
                  className="mt-3 text-sm text-yellow-400 hover:text-yellow-300 font-medium"
                >
                  {loadingAvatar && <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />}
                  Upload Photo
                </button>
                <p className="text-xs text-gray-500 mt-1">JPG, PNG or GIF. Max 5MB.</p>
              </div>

              <div className="space-y-4 mt-6 pt-6 border-t border-gray-700">
                <div>
                  <h3 className="text-sm font-medium text-gray-400 mb-2">Account Type</h3>
                  <div className="flex items-center gap-2 text-white">
                    <Shield className="w-4 h-4 text-yellow-400" />
                    <span className="capitalize">{user.role}</span>
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-400 mb-2">Member Since</h3>
                  <p className="text-white text-sm md:text-base">
                    {new Date(user.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-400 mb-2">Account Status</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    user.status === "active" ? "bg-green-500/10 text-green-400" :
                    user.status === "pending-deletion" ? "bg-yellow-500/10 text-yellow-400" : "bg-red-500/10 text-red-400"
                  }`}>
                    {user.status}
                  </span>
                </div>
                {user.provider && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-400 mb-2">Sign-in Method</h3>
                    <p className="text-white capitalize">{user.provider}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Security card */}
            <div className="bg-[#13242e] border border-yellow-500/20 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <Lock className="w-6 h-6 text-yellow-400" />
                <h3 className="text-lg font-bold text-white">Account Security</h3>
              </div>
              {isSocialLoginUser ? (
                <div className="text-center py-4">
                  <div className="p-3 bg-blue-500/10 rounded-full inline-flex mb-3">
                    <Key className="w-8 h-8 text-blue-400" />
                  </div>
                  <p className="text-gray-300 mb-2">You're using {user.provider} for login</p>
                  <p className="text-gray-400 text-sm">Password management is handled by {user.provider}</p>
                </div>
              ) : (
                <>
                  <p className="text-gray-400 mb-6">Update your password to keep your account secure.</p>
                  <button
                    onClick={() => setIsPasswordModalOpen(true)}
                    className="w-full py-3 bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-full transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <Key className="w-5 h-5" />
                    Change Password
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right column – edit form & deletion */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile form */}
            <form onSubmit={handleSubmitProfile(onSubmitProfile)}>
              <div className="bg-[#13242e] border border-gray-700 rounded-2xl p-5 sm:p-6">
                <h2 className="text-xl font-bold mb-6 text-yellow-400">Personal Information</h2>
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        <User className="w-4 h-4 inline mr-1" /> First Name *
                      </label>
                      <input
                        type="text"
                        {...registerProfile("firstName")}
                        className={`w-full px-4 py-3 bg-gray-800/50 border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent ${
                          profileErrors.firstName ? "border-red-500/50" : "border-gray-700"
                        }`}
                        placeholder="First name"
                      />
                      {profileErrors.firstName && <p className="mt-2 text-sm text-red-400">{profileErrors.firstName.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        <User className="w-4 h-4 inline mr-1" /> Last Name *
                      </label>
                      <input
                        type="text"
                        {...registerProfile("lastName")}
                        className={`w-full px-4 py-3 bg-gray-800/50 border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent ${
                          profileErrors.lastName ? "border-red-500/50" : "border-gray-700"
                        }`}
                        placeholder="Last name"
                      />
                      {profileErrors.lastName && <p className="mt-2 text-sm text-red-400">{profileErrors.lastName.message}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <Mail className="w-4 h-4 inline mr-1" /> Email Address *
                    </label>
                    <input
                      type="email"
                      {...registerProfile("email")}
                      className={`w-full px-4 py-3 bg-gray-800/50 border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent ${
                        profileErrors.email ? "border-red-500/50" : "border-gray-700"
                      }`}
                      placeholder="your@email.com"
                    />
                    {profileErrors.email && <p className="mt-2 text-sm text-red-400">{profileErrors.email.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <Phone className="w-4 h-4 inline mr-1" /> Phone Number
                    </label>
                    <input
                      type="tel"
                      {...registerProfile("phoneNumber")}
                      className={`w-full px-4 py-3 bg-gray-800/50 border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent ${
                        profileErrors.phoneNumber ? "border-red-500/50" : "border-gray-700"
                      }`}
                      placeholder="+1234567890"
                    />
                    {profileErrors.phoneNumber && <p className="mt-2 text-sm text-red-400">{profileErrors.phoneNumber.message}</p>}
                    <p className="mt-1 text-xs text-gray-400">Use E.164 format (e.g., +1234567890)</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        <Calendar className="w-4 h-4 inline mr-1" /> Date of Birth
                      </label>
                      <input
                        type="date"
                        {...registerProfile("dateOfBirth")}
                        max={calculateMaxBirthDate()}
                        min={calculateMinBirthDate()}
                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        <User className="w-4 h-4 inline mr-1" /> Gender
                      </label>
                      <select
                        {...registerProfile("gender")}
                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      >
                        <option value="">Select gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                        <option value="prefer-not-to-say">Prefer not to say</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <MapPin className="w-4 h-4 inline mr-1" /> Address
                    </label>
                    <textarea
                      {...registerProfile("address")}
                      rows={3}
                      className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      placeholder="Enter your full address"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <Globe className="w-4 h-4 inline mr-1" /> Country
                    </label>
                    <select
                      {...registerProfile("country")}
                      className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    >
                      <option value="">Select your country</option>
                      {countries.map((country: any) => (
                        <option key={country.code} value={country.name}>{country.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 mt-8 pt-6 border-t border-gray-700">
                  <Link
                    to="/profile"
                    className="px-6 py-3 border border-gray-700 hover:border-gray-600 rounded-full text-gray-100 font-semibold transition-colors text-center"
                  >
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    disabled={isUpdating || !isProfileDirty}
                    className="flex-1 px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-full transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isUpdating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                    {isUpdating ? "Saving Changes..." : "Save Changes"}
                  </button>
                </div>
              </div>
            </form>

            {/* Account deletion card */}
            <div className="bg-[#13242e] border border-red-500/20 rounded-2xl p-5 sm:p-6">
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="w-6 h-6 text-red-400" />
                <h3 className="text-lg font-bold text-white">Account Deletion</h3>
              </div>

              {isPendingDeletion ? (
                <>
                  <div className="mb-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-400 mb-2">{daysRemaining}</div>
                      <p className="text-blue-300 font-medium">{daysRemaining === 1 ? "day remaining" : "days remaining"}</p>
                    </div>
                  </div>
                  <p className="text-gray-300 mb-2">
                    Scheduled for: {user?.deletionRequestDate ? new Date(user.deletionRequestDate).toLocaleString() : "Unknown date"}
                  </p>
                  <p className="text-gray-400 mb-6">You can cancel this deletion anytime before the scheduled date.</p>
                  <button
                    onClick={() => setCancelModalVisible(true)}
                    disabled={isLoading}
                    className="w-full py-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-full transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Ban className="w-5 h-5" />
                    {isLoading ? "Cancelling..." : "Cancel Deletion"}
                  </button>
                </>
              ) : (
                <>
                  <p className="text-gray-400 mb-6">Please provide a reason to help us improve our services.</p>
                  <div className="relative mb-6">
                    <select
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 appearance-none"
                    >
                      <option value="">Select reason for deletion</option>
                      {reasons.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                  <button
                    onClick={handleDeleteRequest}
                    disabled={!reason || isLoading}
                    className="w-full py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-full transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Trash2 className="w-5 h-5" />}
                    {isLoading ? "Processing..." : "Delete Account"}
                  </button>
                  <p className="text-xs text-gray-500 mt-4">
                    Your account will be scheduled for deletion with a 7-day grace period. You can cancel anytime during this period.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <PasswordModal
        isOpen={isPasswordModalOpen}
        onClose={handleClosePasswordModal}
        onSubmit={handleSubmitPassword(onSubmitPassword)}
        isLoading={isUpdatingPassword}
        errors={passwordErrors}
        register={registerPassword}
        handleSubmit={handleSubmitPassword}
        watch={watchPassword}
      />

      <DeleteModal
        modalVisible={deleteModalVisible}
        setModalVisible={setDeleteModalVisible}
        handleDelete={handleDeleteAccount}
        isLoading={isLoading}
        type="delete"
      />
      <DeleteModal
        modalVisible={cancelModalVisible}
        setModalVisible={setCancelModalVisible}
        handleDelete={handleCancelDeletionRequest}
        isLoading={isLoading}
        type="cancel"
      />
    </div>
  );
}