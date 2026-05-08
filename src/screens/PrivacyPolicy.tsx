
import { useNavigate } from "react-router-dom";
import { ChevronLeft, AlertCircle } from "lucide-react";
import DOMPurify from "dompurify";
import { useGetAllPrivacyQuery } from "@/redux/features/privacy/privacyApi";

export default function PrivacyPolicy() {
    const navigate = useNavigate();
    const { data, isLoading, } = useGetAllPrivacyQuery({});

    // Filter to get only privacy policy (type === "privacy")
    const privacyData = data?.privacy?.find((item: any) => item.type === "privacy");
    const privacyContent = privacyData?.detail || "";

    if (isLoading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-500 border-r-transparent" />
                    <p className="mt-4 text-gray-600">Loading Privacy Policy...</p>
                </div>
            </div>
        );
    }

    // Sanitize HTML content for security
    const sanitizedHTML = DOMPurify.sanitize(privacyContent);

    return (
        <div className="min-h-screen bg-[#1b2e39] text-white">
            <div className="flex flex-col max-w-4xl mx-auto px-4 md:px-0">
                {/* Header */}
                <div className="sticky top-0 z-10  backdrop-blur-sm border-bpx-4 py-3 flex items-center rounded-xl">
                    <button onClick={() => navigate(-1)} className="p-1 -ml-1">
                        <ChevronLeft size={24} className="text-yellow-400" />
                    </button>
                    <h1 className="text-lg font-semibold ml-3 text-yellow-400">Privacy Policy</h1>
                </div>

                {/* Main Content */}
                <div className="flex-1 px-0 py-4 overflow-y-auto">
                    {/* Last Updated */}
                    <div className="mb-4">
                        <p className="text-xs text-gray-200">
                            Last Updated:{" "}
                            {new Date(privacyData.updatedAt).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                            })}
                        </p>
                    </div>

                    {/* Subtitle / Notice Box */}
                    <div className="bg-[#13242e] p-4 mb-6 rounded-xl">
                        <p className="text-sm text-gray-100 leading-relaxed">
                            By creating an account and using this app, you agree to these Privacy
                            Policy. Please read them carefully before using our services.
                        </p>
                    </div>

                    {/* HTML Content */}
                    <div
                        className="prose prose-sm max-w-none 
    [&_h1]:text-white [&_h1]:text-xl [&_h1]:font-bold [&_h1]:mt-5 [&_h1]:mb-3 
    [&_h2]:text-white [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:mt-4 [&_h2]:mb-2 
    [&_h3]:text-white [&_h3]:text-base [&_h3]:font-semibold [&_h3]:mt-3 [&_h3]:mb-1 
    [&_p]:text-white [&_p]:mb-3 [&_p]:leading-relaxed 
    [&_strong]:text-white [&_strong]:font-bold 
    [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3 
    [&_li]:text-white [&_li]:mb-1 
    [&_a]:text-blue-200 [&_a]:underline [&_a]:hover:text-blue-100"
                        dangerouslySetInnerHTML={{ __html: sanitizedHTML }}
                    />

                    {/* Important Notice Box */}
                    <div className="bg-amber-50/80 p-4 rounded-xl border border-amber-100 mt-6 mb-8">
                        <div className="flex items-center gap-2 mb-2">
                            <AlertCircle size={20} className="text-amber-600" />
                            <p className="font-semibold text-amber-800">Important Notice</p>
                        </div>
                        <p className="text-sm text-amber-700 leading-relaxed">
                            These Privacy are governed by the laws of Nigeria. Any disputes
                            shall be resolved in Nigerian courts. By using this service, you
                            consent to the collection and processing of your data as described
                            in our Privacy Policy.
                        </p>
                    </div>

                    {/* Bottom spacing */}
                    <div className="h-8" />
                </div>
            </div>
        </div>

    );
}