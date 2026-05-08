/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  useCreateAuthorMutation,
  useDeleteAuthorMutation,
  useGetAllAuthorsQuery,
  useUpdateAuthorMutation,
} from '@/redux/features/authorApi/authorApi';
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Loader2, Trash2, Edit, Image as ImageIcon, X } from 'lucide-react';

export default function AuthorManager() {
  const { data: authors, isLoading, refetch } = useGetAllAuthorsQuery({});
  const [createAuthor] = useCreateAuthorMutation();
  const [updateAuthor] = useUpdateAuthorMutation();
  const [deleteAuthor] = useDeleteAuthorMutation();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [authorToDelete, setAuthorToDelete] = useState<any>(null);

  // Image states
  const [newImageBase64, setNewImageBase64] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const { register, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: {
      name: '',
      bio: '',
      image: '',
      order: 0,
      isActive: true,
    },
  });

  const currentImage: any = watch('image');

  // Preview handler
  useEffect(() => {
    if (newImageBase64) {
      setImagePreview(newImageBase64);
    } else if (currentImage && !removeImage) {
      setImagePreview(currentImage);
    } else {
      setImagePreview(null);
    }
  }, [currentImage, newImageBase64, removeImage]);

  // Populate form when editing
  useEffect(() => {
    if (editingId && authors) {
      const author = authors.find((a: any) => a._id === editingId);
      if (author) {
        setValue('name', author.name);
        setValue('bio', author.bio || '');
        setValue('image', author.image || '');
        setValue('order', author.order);
        setValue('isActive', author.isActive);
        setNewImageBase64(null);
        setRemoveImage(false);
      }
    }
  }, [editingId, authors, setValue]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setNewImageBase64(reader.result as string);
      setRemoveImage(false);
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = async (data: any) => {
    const payload = { ...data };
    delete payload.image;

    if (editingId) {
      if (newImageBase64) payload.imageBase64 = newImageBase64;
      else if (removeImage) payload.imageBase64 = '';
      await updateAuthor({ id: editingId, ...payload }).unwrap();
    } else {
      if (newImageBase64) payload.imageBase64 = newImageBase64;
      await createAuthor(payload).unwrap();
    }

    reset();
    setEditingId(null);
    setNewImageBase64(null);
    setRemoveImage(false);
    refetch();
  };

  const handleEdit = (author: any) => {
    setEditingId(author._id);
  };

  const handleDeleteClick = (author: any) => {
    setAuthorToDelete(author);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (authorToDelete) {
      await deleteAuthor(authorToDelete._id).unwrap();
      refetch();
      setDeleteDialogOpen(false);
      setAuthorToDelete(null);
    }
  };

  const handleCancel = () => {
    reset();
    setEditingId(null);
    setNewImageBase64(null);
    setRemoveImage(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-yellow-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1b2e39] py-6 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <h1 className="text-2xl md:text-3xl font-bold text-yellow-400">Manage Authors</h1>
          <Badge className="bg-yellow-500/10 text-gray-100 border-yellow-500/20">
            Total Authors: {authors?.length || 0}
          </Badge>
        </div>

        {/* Form Section */}
        <Card className="bg-[#13242e] border-gray-700 mb-8 rounded-xl">
          <CardContent className="p-6">
            <h2 className="text-lg md:text-xl font-semibold text-white mb-4 pb-2 border-b border-gray-700">
              {editingId ? 'Edit Author' : 'Add New Author'}
            </h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Name & Bio */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name" className="text-gray-300">Author Name *</Label>
                  <Input
                    id="name"
                    {...register('name', { required: true })}
                    placeholder="Enter author name"
                    className="mt-1 bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="bio" className="text-gray-300">Bio</Label>
                  <Textarea
                    id="bio"
                    {...register('bio')}
                    rows={4}
                    placeholder="Brief biography of the author"
                    className="mt-1 bg-gray-800/50 border-gray-700 text-white resize-none"
                  />
                </div>
              </div>

              {/* Image Upload Section */}
              <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700">
                <Label className="text-gray-300 mb-2 block">Author Image</Label>
                <div className="flex flex-col md:flex-row gap-4 items-start">
                  <div className="w-full md:w-auto flex-1">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="bg-gray-800/50 border-gray-700 text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-yellow-500/10 file:text-yellow-400 hover:file:bg-yellow-500/20"
                    />
                  </div>
                  {imagePreview && (
                    <div className="relative group w-full md:w-48">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-32 object-cover rounded-lg border-2 border-gray-600"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setNewImageBase64(null);
                          setImagePreview(null);
                          setRemoveImage(true);
                        }}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition shadow-lg hover:bg-red-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
                {editingId && currentImage && !newImageBase64 && !removeImage && (
                  <div className="mt-3 flex items-center">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={removeImage}
                        onChange={(e) => setRemoveImage(e.target.checked)}
                        className="w-4 h-4 text-red-500 rounded focus:ring-red-500 border-gray-600"
                      />
                      <span className="text-sm text-red-400">Remove current image</span>
                    </label>
                  </div>
                )}
              </div>

              {/* Order and Active Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="order" className="text-gray-300">Display Order</Label>
                  <Input
                    id="order"
                    type="number"
                    min="0"
                    {...register('order')}
                    placeholder="0"
                    className="mt-1 bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div className="flex items-center">
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      {...register('isActive')}
                      type="checkbox"
                      className="w-5 h-5 text-yellow-500 rounded border-gray-600 focus:ring-yellow-500"
                    />
                    <span className="text-sm text-gray-300">Active Author</span>
                  </label>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-700">
                <Button
                  type="submit"
                  className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full px-6"
                >
                  {editingId ? 'Update Author' : 'Create Author'}
                </Button>
                {editingId && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancel}
                    className="border-gray-700 text-gray-300 hover:bg-gray-800 rounded-full"
                  >
                    Cancel Editing
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Mobile Card View */}
        <div className="lg:hidden space-y-4">
          {authors?.map((author: any) => (
            <Card key={author._id} className="bg-[#13242e] border-gray-700 overflow-hidden">
              {author.image && (
                <div className="h-48 overflow-hidden">
                  <img
                    src={author.image}
                    alt={author.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-white">{author.name}</h3>
                  <Badge className={author.isActive ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-gray-500/10 text-gray-400 border-gray-500/20'}>
                    {author.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <p className="text-sm text-gray-400 mb-3 line-clamp-2">{author.bio || 'No bio provided'}</p>
                <div className="flex items-center text-sm text-gray-500 mb-4">
                  <span>Order: {author.order || 'Not set'}</span>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleEdit(author)}
                    variant="outline"
                    className="flex-1 border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 rounded-full"
                  >
                    <Edit className="w-4 h-4 mr-2" /> Edit
                  </Button>
                  <Button
                    onClick={() => handleDeleteClick(author)}
                    variant="outline"
                    className="flex-1 border-red-500/30 text-red-400 hover:bg-red-500/10 rounded-full"
                  >
                    <Trash2 className="w-4 h-4 mr-2" /> Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {authors?.length === 0 && (
            <Card className="bg-[#13242e] border-gray-700 p-8 text-center">
              <ImageIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">No authors found</p>
              <p className="text-gray-500 text-sm mt-1">Add your first author using the form above</p>
            </Card>
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden lg:block bg-[#13242e] rounded-xl border border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-700">
              <thead className="bg-gray-800/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Order</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Image</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Bio</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {authors?.map((author: any) => (
                  <tr key={author._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{author.order || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {author.image ? (
                        <img src={author.image} alt={author.name} className="h-12 w-12 rounded-full object-cover" />
                      ) : (
                        <div className="h-12 w-12 bg-gray-800 rounded-full flex items-center justify-center text-gray-500">No img</div>
                      )}
                    </td>
                    <td className="px-6 py-4"><div className="text-sm font-medium text-white">{author.name}</div></td>
                    <td className="px-6 py-4"><div className="text-sm text-gray-400 max-w-xs truncate">{author.bio || '-'}</div></td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge className={author.isActive ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-gray-500/10 text-gray-400 border-gray-500/20'}>
                        {author.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(author)}
                          className="rounded-full h-8 w-8 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteClick(author)}
                          className="rounded-full h-8 w-8 text-gray-400 hover:text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {authors?.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-400">No authors found. Add your first author using the form above.</td>
                  </tr>
                )}
              </tbody>
            </table>
            </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-[#1b2e39] border-gray-700 text-white !rounded-xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Author</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Are you sure you want to delete the author "{authorToDelete?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-gray-700 text-gray-300 hover:bg-gray-800 rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-full">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
    </div>
  );
}