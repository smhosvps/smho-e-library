/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useCreatePrivacyMutation,
  useDeletePrivacyMutation,
  useGetAllPrivacyQuery,
  useUpdatePrivacyMutation,
} from "@/redux/features/privacy/privacyApi";
import { useState } from "react";
import { toast } from "react-toastify";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { Edit2, PlusIcon, Trash2 } from "lucide-react";

// shadcn imports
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

// Type definitions
interface PrivacyItem {
  _id: string;
  title: string;
  detail: string;
  type: "privacy" | "terms of use";
  createdAt: string;
  updatedAt: string;
}

interface FormData {
  title: string;
  detail: string;
  type: "privacy" | "terms of use";
}

// Quill modules
const modules = {
  toolbar: [
    [{ header: [1, 2, 3, 4, 5, 6, false] }],
    ["bold", "italic", "underline", "strike"],
    ["blockquote", "code-block"],
    [{ list: "ordered" }, { list: "bullet" }, { list: "check" }],
    [{ script: "sub" }, { script: "super" }],
    [{ indent: "-1" }, { indent: "+1" }],
    [{ direction: "rtl" }],
    [{ size: ["small", false, "large", "huge"] }],
    [{ color: [] }, { background: [] }],
    [{ font: [] }],
    [{ align: [] }],
    ["link", "image", "video", "formula"],
    ["clean"],
  ],
};

export default function PublicPrivacy() {
  const [editingItem, setEditingItem] = useState<PrivacyItem | null>(null);
  const [formData, setFormData] = useState<FormData>({
    title: "",
    detail: "",
    type: "privacy",
  });
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<PrivacyItem | null>(null);

  const { data, isLoading, refetch } = useGetAllPrivacyQuery({});
  const [createPrivacy, { isLoading: isCreating }] = useCreatePrivacyMutation();
  const [updatePrivacy, { isLoading: isUpdating }] = useUpdatePrivacyMutation();
  const [deletePrivacy, { isLoading: isDeleting }] = useDeletePrivacyMutation();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleQuillChange = (value: string) => {
    setFormData((prev) => ({ ...prev, detail: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await updatePrivacy({ id: editingItem._id, ...formData }).unwrap();
        toast.success("Term updated successfully!");
      } else {
        await createPrivacy(formData).unwrap();
        toast.success("Term created successfully!");
      }
      await refetch();
      resetForm();
      setIsModalOpen(false);
    } catch (err) {
      toast.error(editingItem ? "Failed to update term" : "Failed to create term");
      console.error(err);
    }
  };

  const handleEdit = (item: PrivacyItem) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      detail: item.detail,
      type: item.type,
    });
    setIsModalOpen(true);
  };

  const handleDeleteClick = (item: PrivacyItem) => {
    setItemToDelete(item);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await deletePrivacy(itemToDelete._id).unwrap();
      toast.success("Term deleted successfully!");
      setDeleteModalOpen(false);
      setItemToDelete(null);
      await refetch();
    } catch (err) {
      toast.error("Failed to delete term");
      console.error(err);
    }
  };

  const resetForm = () => {
    setEditingItem(null);
    setFormData({
      title: "",
      detail: "",
      type: "privacy",
    });
  };

  const handleCreateNew = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const stripHtmlTags = (html: string): string => {
    if (!html) return "";
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1b2e39] py-8 px-4 lg:px-6">
      <div className="">
        {/* Main Card */}
        <div className="">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <h1 className="text-2xl font-bold text-white">Policy Management</h1>
            <Button onClick={handleCreateNew} className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold rounded-full">
              <PlusIcon className="w-4 h-4 mr-2" /> Create New
            </Button>
          </div>

          {/* Mobile Card View */}
          <div className="block md:hidden space-y-3 bg-[#13242e] rounded-xl">
            {data?.privacy?.map((item: any) => (
              <Card key={item._id} className="bg-[#13242e] border-gray-700">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <Badge className={item.type === "privacy" ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-blue-500/10 text-blue-400 border-blue-500/20"}>
                      {item.type === "privacy" ? "Privacy Policy" : "Terms of Use"}
                    </Badge>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(item)}
                        className="rounded-full h-8 w-8 text-yellow-400 hover:bg-yellow-400/10"
                      >
                        <Edit2 size={16} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteClick(item)}
                        className="rounded-full h-8 w-8 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </div>
                  <h3 className="font-semibold text-white mb-1">{item.title}</h3>
                  <p className="text-sm text-gray-400 line-clamp-2">{stripHtmlTags(item.detail) || "No content"}</p>
                  <div className="text-xs text-gray-500 mt-2">{new Date(item.createdAt).toLocaleDateString()}</div>
                </CardContent>
              </Card>
            ))}
            {data?.privacy?.length === 0 && (
              <div className="bg-[#13242e] rounded-lg border border-gray-700 p-8 text-center text-gray-400">
                No terms found. Click "Create New" to add one.
              </div>
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto rounded-lg border border-gray-700">
            <table className="min-w-full bg-[#13242e]">
              <thead className="bg-gray-800/50">
                <tr>
                  <th className="border-b border-gray-700 px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">S/N</th>
                  <th className="border-b border-gray-700 px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Type</th>
                  <th className="border-b border-gray-700 px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Title</th>
                  <th className="border-b border-gray-700 px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Detail</th>
                  <th className="border-b border-gray-700 px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Created</th>
                  <th className="border-b border-gray-700 px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {data?.privacy?.map((item: any, index: number) => (
                  <tr key={item._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-4 whitespace-nowrap text-white">{index + 1}</td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <Badge className={item.type === "privacy" ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-blue-500/10 text-blue-400 border-blue-500/20"}>
                        {item.type === "privacy" ? "Privacy" : "Terms"}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-white">{item.title}</td>
                    <td className="px-4 py-4 max-w-xs truncate text-gray-300">{stripHtmlTags(item.detail) || "No content"}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-gray-400">{new Date(item.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(item)}
                        className="rounded-full h-8 w-8 text-yellow-400 hover:bg-yellow-400/10 mr-2"
                      >
                        <Edit2 size={16} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteClick(item)}
                        className="rounded-full h-8 w-8 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </td>
                  </tr>
                ))}
                {data?.privacy?.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                      No terms found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* shadcn Create/Edit Dialog */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="bg-[#1b2e39] !rounded-[10px] border-gray-700 text-white sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">{editingItem ? "Edit Term" : "Create New Term"}</DialogTitle>
            <DialogDescription className="text-gray-400">
              {editingItem ? "Update the term details below" : "Fill in the details to create a new term"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5 py-4">
            <div>
              <Label htmlFor="type" className="text-gray-300">Type</Label>
              <Select
                name="type"
                value={formData.type}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, type: value as "privacy" | "terms of use" }))}
              >
                <SelectTrigger className="mt-1.5 bg-gray-800/50 border-gray-700 text-white rounded-full">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="bg-[#13242e] border-gray-700 text-white">
                  <SelectItem value="privacy">Privacy Policy</SelectItem>
                  <SelectItem value="terms of use">Terms of Use</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="title" className="text-gray-300">Title</Label>
              <Input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                className="mt-1.5 bg-gray-800/50 border-gray-700 text-white rounded-full"
              />
            </div>
            <div>
              <Label htmlFor="detail" className="text-gray-300">Detail</Label>
              <div className="mt-1.5 border border-gray-700 rounded-xl overflow-hidden bg-gray-800/50">
                <ReactQuill
                  theme="snow"
                  value={formData.detail}
                  onChange={handleQuillChange}
                  modules={modules}
                  placeholder="Enter details"
                  className="h-48 mb-12 text-white bg-gray-800/50"
                />
              </div>
              <style>{`
                .ql-toolbar {
                  background: #1f2937 !important;
                  border-color: #374151 !important;
                }
                .ql-container {
                  background: #111827 !important;
                  border-color: #374151 !important;
                }
                .ql-editor {
                  color: #e5e7eb !important;
                }
                .ql-picker {
                  color: #e5e7eb !important;
                }
                .ql-picker-options {
                  background: #1f2937 !important;
                }
              `}</style>
            </div>
            <DialogFooter className="pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => { setIsModalOpen(false); resetForm(); }}
                className="border-gray-700 text-gray-300 hover:bg-gray-800 rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isCreating || isUpdating}
                className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full"
              >
                {isCreating || isUpdating ? "Saving..." : editingItem ? "Update Term" : "Create Term"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* shadcn Delete Confirmation AlertDialog */}
      <AlertDialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <AlertDialogContent className="bg-[#1b2e39] border-gray-700 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-red-400" /> Confirm Delete
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Are you sure you want to delete the term "<span className="font-semibold text-yellow-400">{itemToDelete?.title}</span>"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-gray-700 text-gray-300 hover:bg-gray-800 rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={isDeleting}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-full"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}