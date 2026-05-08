import { useEffect, useState } from "react";
import { User, Shield } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useGetUserQuery } from "@/redux/api/apiSlice";

export default function UserProfilePage() {
  const { data: apiResponse, isLoading, error } = useGetUserQuery();
  const navigate = useNavigate();

  const user = apiResponse?.user;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [ebookToDelete, setEbookToDelete] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/login");
    }
  }, [user, isLoading, navigate]);

  const confirmDelete = () => {
    if (ebookToDelete) {
      console.log("Deleting ebook:", ebookToDelete);
    }
    setShowDeleteConfirm(false);
    setEbookToDelete(null);
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  // Get user's full name
  const getFullName = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user?.firstName) {
      return user.firstName;
    }
    return user?.email?.split("@")[0] || "User";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="text-center p-8">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-500/20 flex items-center justify-center">
            <User className="w-10 h-10 text-red-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">
            Unable to Load Profile
          </h2>
          <p className="text-gray-400 mb-6">
            Please try again later or contact support.
          </p>
          <button
            onClick={() => navigate("/login")}
            className="px-6 py-3 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-lg transition-colors"
          >
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-white bg-[#1b2e39]">
      <div className="flex flex-col lg:flex-row max-w-3xl">
        {/* Main Content */}
        <main className="flex-1 py-6 px-4 lg:px-6">
          {/* Welcome Header */}
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-yellow-400">My Profile</h1>
                <p className="text-gray-400 mt-2">
                  Here's your profile information.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`px-3 py-1.5 text-sm font-medium rounded-full ${
                    user.status === "active"
                      ? "bg-green-500/10 text-green-400"
                      : user.status === "pending-deletion"
                      ? "bg-yellow-500/10 text-yellow-400"
                      : "bg-red-500/10 text-red-400"
                  }`}
                >
                  {user.status === "active"
                    ? "Active"
                    : user.status === "pending-deletion"
                    ? "Pending Deletion"
                    : "Deleted"}
                </span>
                <span
                  className={`px-3 py-1.5 text-sm font-medium rounded-full ${
                    user.role === "admin" || user.role === "Super Admin"
                      ? "bg-purple-500/10 text-purple-400"
                      : "bg-blue-500/10 text-blue-400"
                  }`}
                >
                  {user.role === "Super Admin"
                    ? "Super Admin"
                    : user.role === "admin"
                    ? "Administrator"
                    : "Member"}
                </span>
              </div>
            </div>
          </div>

          {/* Account Information */}
          <div className="mb-8">
            <h2 className="text-xl font-bold mb-4">Account Information</h2>
            <div className="grid grid-cols-1 lg:grid-cols-1 gap-4">
              <div className="bg-[#13242e] p-5 rounded-xl border border-gray-700/50">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <User className="w-5 h-5 text-yellow-400" />
                  Personal Details
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Full Name</span>
                    <span className="font-medium">{getFullName()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Email</span>
                    <span className="font-medium">{user.email}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Account Status</span>
                    <span
                      className={`font-medium ${
                        user.isVerified ? "text-green-400" : "text-yellow-400"
                      }`}
                    >
                      {user.isVerified ? "Verified" : "Pending Verification"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Member Since</span>
                    <span className="font-medium">
                      {formatDate(user.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-[#13242e] p-5 rounded-xl border border-gray-700/50">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-yellow-400" />
                  Account Security
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Sign-in Method</span>
                    <span className="font-medium capitalize">
                      {user.provider}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Account Type</span>
                    <span className="font-medium capitalize">{user.role}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Last Updated</span>
                    <span className="font-medium">
                      {formatDate(user.updatedAt)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Account ID</span>
                    <span className="font-medium text-xs truncate max-w-[150px]">
                      {user._id}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <Link to="/my-dashboard/edit-profile">
            <button className="underline  px-5 py-1 text-yellow-500 hover:text-yellow-400">
              Edit my profile
            </button>
          </Link>
        </main>
      </div>

      {/* Backdrop for sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setShowDeleteConfirm(false)}
          />
          <div className="relative bg-gray-900 border border-gray-700/50 rounded-2xl p-4 md:p-6 max-w-md w-full">
            <h3 className="text-lg font-bold mb-2">Remove Ebook?</h3>
            <p className="text-gray-400 mb-6 text-sm md:text-base">
              This will remove the ebook from your library. You can re-purchase
              it later if needed.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 md:py-3 border border-gray-600 hover:border-gray-500 rounded-lg transition-colors text-sm md:text-base"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-2.5 md:py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-lg transition-colors text-sm md:text-base"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
