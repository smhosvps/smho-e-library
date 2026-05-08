/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCreateSlideMutation, useDeleteSlideMutation, useGetAllSlidesQuery, useUpdateSlideMutation } from '@/redux/features/sliderApi/sliderApi';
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

export default function SliderManager() {
  const { data: slides, isLoading, refetch } = useGetAllSlidesQuery({});
  const [createSlide] = useCreateSlideMutation();
  const [updateSlide] = useUpdateSlideMutation();
  const [deleteSlide] = useDeleteSlideMutation();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [slideToDelete, setSlideToDelete] = useState<any>(null);

  // Image states
  const [newImageBase64, setNewImageBase64] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const { register, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: {
      title: '',
      description: '',
      image: '',
      order: 0,
      isActive: true,
    },
  });

  const currentImage: any = watch('image');

  // Preview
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
    if (editingId && slides) {
      const slide = slides.find((s: any) => s._id === editingId);
      if (slide) {
        setValue('title', slide.title);
        setValue('description', slide.description);
        setValue('image', slide.image || '');
        setValue('order', slide.order);
        setValue('isActive', slide.isActive);
        setNewImageBase64(null);
        setRemoveImage(false);
      }
    }
  }, [editingId, slides, setValue]);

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
    delete payload.image; // remove old image field

    if (editingId) {
      if (newImageBase64) payload.imageBase64 = newImageBase64;
      else if (removeImage) payload.imageBase64 = '';
      await updateSlide({ id: editingId, ...payload }).unwrap();
    } else {
      if (newImageBase64) payload.imageBase64 = newImageBase64;
      await createSlide(payload).unwrap();
    }

    reset();
    setEditingId(null);
    setNewImageBase64(null);
    setRemoveImage(false);
    refetch();
  };

  const handleEdit = (slide: any) => {
    setEditingId(slide._id);
  };

  const handleDeleteClick = (slide: any) => {
    setSlideToDelete(slide);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (slideToDelete) {
      await deleteSlide(slideToDelete._id).unwrap();
      refetch();
      setDeleteDialogOpen(false);
      setSlideToDelete(null);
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
          <h1 className="text-2xl md:text-3xl font-bold text-yellow-400">Manage Slider</h1>
          <Badge className="bg-yellow-500/10 text-gray-100 border-yellow-500/20">
            Total Slides: {slides?.length || 0}
          </Badge>
        </div>

        {/* Form Section */}
        <Card className="bg-[#13242e] border-gray-700 mb-8 rounded-xl">
          <CardContent className="p-6">
            <h2 className="text-lg md:text-xl font-semibold text-white mb-4 pb-2 border-b border-gray-700">
              {editingId ? 'Edit Slide' : 'Add New Slide'}
            </h2>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Title & Description */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title" className="text-gray-300">Title *</Label>
                  <Input
                    id="title"
                    {...register('title', { required: true })}
                    placeholder="Enter slide title"
                    className="mt-1 bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="description" className="text-gray-300">Description *</Label>
                  <Textarea
                    id="description"
                    {...register('description', { required: true })}
                    rows={4}
                    placeholder="Enter slide description"
                    className="mt-1 bg-gray-800/50 border-gray-700 text-white resize-none"
                  />
                </div>
              </div>

              {/* Image Upload Section */}
              <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700">
                <Label className="text-gray-300 mb-2 block">Slide Image</Label>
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
                    <span className="text-sm text-gray-300">Active Slide</span>
                  </label>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-700">
                <Button
                  type="submit"
                  className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full px-6"
                >
                  {editingId ? 'Update Slide' : 'Create Slide'}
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
          {slides?.map((slide: any) => (
            <Card key={slide._id} className="bg-[#13242e] border-gray-700 overflow-hidden">
              {slide.image && (
                <div className="h-48 overflow-hidden">
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-white">{slide.title}</h3>
                  <Badge className={slide.isActive ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-gray-500/10 text-gray-400 border-gray-500/20'}>
                    {slide.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <p className="text-sm text-gray-400 mb-3 line-clamp-2">{slide.description}</p>
                <div className="flex items-center text-sm text-gray-500 mb-4">
                  <span>Order: {slide.order || 'Not set'}</span>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleEdit(slide)}
                    variant="outline"
                    className="flex-1 border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 rounded-full"
                  >
                    <Edit className="w-4 h-4 mr-2" /> Edit
                  </Button>
                  <Button
                    onClick={() => handleDeleteClick(slide)}
                    variant="outline"
                    className="flex-1 border-red-500/30 text-red-400 hover:bg-red-500/10 rounded-full"
                  >
                    <Trash2 className="w-4 h-4 mr-2" /> Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {slides?.length === 0 && (
            <Card className="bg-[#13242e] border-gray-700 p-8 text-center">
              <ImageIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">No slides found</p>
              <p className="text-gray-500 text-sm mt-1">Add your first slide using the form above</p>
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
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {slides?.map((slide: any) => (
                  <tr key={slide._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{slide.order || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {slide.image ? (
                        <img src={slide.image} alt={slide.title} className="h-12 w-20 object-cover rounded" />
                      ) : (
                        <div className="h-12 w-20 bg-gray-800 rounded flex items-center justify-center text-gray-500">No img</div>
                      )}
                    </td>
                    <td className="px-6 py-4"><div className="text-sm font-medium text-white">{slide.title}</div></td>
                    <td className="px-6 py-4"><div className="text-sm text-gray-400 max-w-xs truncate">{slide.description}</div></td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge className={slide.isActive ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-gray-500/10 text-gray-400 border-gray-500/20'}>
                        {slide.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(slide)}
                          className="rounded-full h-8 w-8 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteClick(slide)}
                          className="rounded-full h-8 w-8 text-gray-400 hover:text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {slides?.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-400">No slides found. Add your first slide using the form above.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-[#1b2e39] border-gray-700 text-white !rounded-xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Slide</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Are you sure you want to delete the slide "{slideToDelete?.title}"? This action cannot be undone.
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
  );
}