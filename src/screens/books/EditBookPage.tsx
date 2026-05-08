/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "react-toastify";
import {
  ArrowLeft, Save, Upload, X, BookOpen, Tag,
  Plus, Minus, AlertCircle, Book, Calendar, FileText,
  User, Globe, Hash, Trash2, Music
} from "lucide-react";
import {
  useGetBookQuery,
  useUpdateBookMutation,
} from "@/redux/features/ebooksApi/ebookApi";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { useGetAuthorsQuery } from "@/redux/features/authorApi/authorApi";

interface ChapterForm {
  id: string;
  title: string;
  description: string;
  content: string;
  duration: string;
  freePreview: boolean;
}

const categories = [
  "Parenting", "Marriage", "Devotional", "Biblical Studies", "Leadership",
  "Prayer", "Worship", "Christian Living", "Theology", "Children", "Youth", "Family",
];

const formats = ["TEXT", "PDF", "EPUB", "MOBI", "AUDIO", "VIDEO"];
const languages = ["English", "French", "Spanish", "Portuguese"];
const currencies = ["USD", "EUR", "GBP", "NGN", "KES", "GHS", "ZAR"];

const EditBookPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading, error } = useGetBookQuery(id || "");
  const [updateBook, { isLoading: isUpdating }] = useUpdateBookMutation();
  const { data: authors } = useGetAuthorsQuery({});
  // File states
  const [imagePreview, setImagePreview] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [ebookFile, setEbookFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [removeEbook, setRemoveEbook] = useState(false);
  const [removeAudio, setRemoveAudio] = useState(false);

  const [chapters, setChapters] = useState<ChapterForm[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  const book = data?.data;

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      author: "",
      authorBio: "",
      category: "Christian Living",
      price: 0,
      currency: "USD",
      description: "",
      longDescription: "",
      pages: 100,
      duration: "5 hours",
      format: ["TEXT"],
      publishedDate: new Date().toISOString().split("T")[0],
      publisher: "",
      language: "English",
      isbn: "",
      featured: false,
      popular: false,
      free: false,
    },
  });

  const selectedFormats = useWatch({ control, name: "format" }) as string[];
  const hasEbookFormat = selectedFormats?.some(f => ["PDF", "EPUB", "MOBI"].includes(f)) ?? false;
  const hasAudioFormat = selectedFormats?.includes("AUDIO") ?? false;
  const isFree = useWatch({ control, name: "free" });

  // Load book data into form
  useEffect(() => {
    if (book) {
      reset({
        name: book.name || book.title || "",
        author: book.author || "",
        authorBio: book.authorBio || "",
        category: book.category || "Christian Living",
        price: book.price || 0,
        currency: book.currency || "USD",
        description: book.description || "",
        longDescription: book.longDescription || book.description || "",
        pages: book.pages || 100,
        duration: book.duration || "5 hours",
        format: book.format || ["TEXT"],
        publishedDate: book.publishedDate
          ? new Date(book.publishedDate).toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0],
        publisher: book.publisher || "",
        language: book.language || "English",
        isbn: book.isbn || "",
        featured: book.featured || false,
        popular: book.popular || false,
        free: book.free || book.price === 0 || false,
      });
      setImagePreview(book.image?.url || book.coverImage || book.image || "");
      setChapters(
        book.chapters?.map((ch: any, idx: number) => ({
          id: ch.id || `chapter_${idx + 1}`,
          title: ch.title || "",
          description: ch.description || "",
          content: ch.content || "",
          duration: ch.duration || "10 min",
          freePreview: ch.freePreview || false,
        })) || []
      );
      setTags(book.tags || []);
    }
  }, [book, reset]);

  // Image handlers
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };
  const removeImage = () => {
    setImagePreview("");
    setImageFile(null);
  };

  // Ebook handler
  const handleEbookChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setEbookFile(e.target.files[0]);
      setRemoveEbook(false);
    }
  };
  const handleRemoveEbook = () => {
    setEbookFile(null);
    setRemoveEbook(true);
  };

  // Audio handler
  const handleAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setAudioFile(e.target.files[0]);
      setRemoveAudio(false);
    }
  };
  const handleRemoveAudio = () => {
    setAudioFile(null);
    setRemoveAudio(true);
  };

  // Chapter management (same as before)
  const addChapter = () => setChapters([...chapters, { id: `chapter_${Date.now()}`, title: "", description: "", content: "", duration: "10 min", freePreview: false }]);
  const removeChapter = (chapterId: string) => setChapters(chapters.filter(c => c.id !== chapterId));
  const updateChapter = (chapterId: string, field: keyof ChapterForm, value: string | boolean) => {
    setChapters(chapters.map(c => c.id === chapterId ? { ...c, [field]: value } : c));
  };

  // Tags
  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };
  const removeTag = (tag: string) => setTags(tags.filter(t => t !== tag));

  // Name validation
  const validateName = (value: string) => {
    if (!value) return "Book title is required";
    if (!/^[a-zA-Z0-9\s'.-]+$/.test(value)) return "No special symbols (@,#,$, etc.)";
    if (value.length < 3) return "At least 3 characters";
    return true;
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
    });
  };

  const onSubmit = async (formData: any) => {
    try {
      if (!id) {
        toast.error("Book ID is required");
        return;
      }

      let imageData: string | null = null;
      if (imageFile) {
        imageData = await convertToBase64(imageFile);
      } else if (imagePreview === "" && book?.image?.url) {
        imageData = "null"; // signal removal
      } else if (imagePreview && imagePreview !== book?.image?.url) {
        imageData = imagePreview; // new base64 from existing preview (should not happen)
      }

      // Prepare the updated metadata
      const bookMetadata = {
        ...formData,
        tags,
        chapters: chapters.map(ch => ({
          id: ch.id,
          title: ch.title,
          description: ch.description,
          content: ch.content,
          duration: ch.duration,
          freePreview: ch.freePreview,
        })),
        price: parseFloat(formData.price),
        pages: parseInt(formData.pages),
        format: Array.isArray(formData.format) ? formData.format : [formData.format],
        image: imageData || "",
        removeEbook,
        removeAudio,
      };

      const payload = new FormData();
      payload.append("bookData", JSON.stringify(bookMetadata));
      if (ebookFile) payload.append("ebook", ebookFile);
      if (audioFile) payload.append("audio", audioFile);

      const result = await updateBook({ id, data: payload }).unwrap();
      if (result.success) {
        toast.success("Book updated successfully!");
        navigate(`/book/${result.data?.name || result.data?.title}`);
      }
    } catch (error: any) {
      console.error("Update error:", error);
      toast.error(error?.data?.message || "Failed to update book");
    }
  };

  if (isLoading) return <LoadingSkeleton />;
  if (error || !book) return <NotFoundError navigate={navigate} />;

  return (
    <div className="min-h-screen bg-[#1b2e39] py-6 px-3 sm:px-4 lg:px-8">
      <style>{`
        /* Quill dark theme overrides (same as create form) */
        .ql-toolbar { background: #1f2937 !important; border-color: #374151 !important; border-radius: 0.75rem 0.75rem 0 0 !important; }
        .ql-container { background: #111827 !important; border-color: #374151 !important; border-radius: 0 0 0.75rem 0.75rem !important; min-height: 300px !important; }
        .ql-editor { min-height: 300px !important; color: #e5e7eb !important; }
      `}</style>
      <div className="">
        {/* Header with save button */}
        <div>
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-800/50 mb-10 text-2xl rounded-lg transition flex gap-3 items-center">
            <ArrowLeft className="w-8 h-8 text-yellow-400" />
            Back
          </button>
        </div>
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white">Edit Book</h1>
              <p className="text-gray-400 text-sm md:text-base">Update "{book.name || book.title}"</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => navigate(`/book/${id}`)} className="px-4 py-2 border border-gray-700 text-gray-300 rounded-full hover:bg-gray-800/50">Cancel</button>
            <button onClick={handleSubmit(onSubmit)} disabled={isUpdating} className="px-4 py-2 bg-yellow-500 text-gray-900 rounded-full hover:bg-yellow-400 flex items-center gap-2">
              {isUpdating ? <div className="w-4 h-4 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
              Save Changes
            </button>
          </div>
        </div>

        <form className="space-y-6">
          {/* Basic Info + Cover (two columns) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Basic Information */}
            <div className="bg-[#13242e] rounded-xl p-6 border border-gray-700/50">
              <div className="flex items-center gap-2 mb-4"><Book className="w-5 h-5 text-yellow-400" /><h2 className="text-xl font-bold text-white">Basic Information</h2></div>
              <div className="space-y-4">
                <div><label className="text-gray-300 text-sm">Book Title *</label><input {...register("name", { required: true, validate: validateName })} className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="Enter book title" />{errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}</div>
  <div>
                  <label className="block text-sm sm:text-base font-medium text-gray-300 mb-2">Author *</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                    <select
                      {...register("author", { required: "Author is required" })}
                      className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg appearance-none"
                    >
                      <option value="">Select an author</option>
                      {authors?.map((author: any) => (
                        <option key={author._id} value={author.name}>
                          {author.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.author && <p className="mt-1 text-sm text-red-400">{errors.author.message}</p>}
                </div>
                <div><label className="text-gray-300 text-sm">Category *</label><select {...register("category")} className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg">{categories.map(c => <option key={c}>{c}</option>)}</select></div>
                <div><label className="text-gray-300 text-sm">Publisher *</label><input {...register("publisher", { required: true })} className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="Publisher" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="text-gray-300 text-sm">Price</label><div className="flex gap-1"><select {...register("currency")} className="w-20 px-1 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg">{currencies.map(c => <option key={c}>{c}</option>)}</select><input type="number" step="0.01" {...register("price")} disabled={isFree} className="flex-1 px-2 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" /></div></div>
                  <div><label className="text-gray-300 text-sm">ISBN (opt)</label><div className="relative"><Hash className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" /><input {...register("isbn")} className="w-full pl-10 pr-3 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="ISBN" /></div></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="text-gray-300 text-sm">Pages *</label><input type="number" {...register("pages", { required: true, min: 1 })} className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" /></div>
                  <div><label className="text-gray-300 text-sm">Duration *</label><input {...register("duration", { required: true })} className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="e.g., 5 hours" /></div>
                </div>
              </div>
            </div>

            {/* Book Cover Upload */}
            <div className="bg-[#13242e] rounded-xl p-6 border border-gray-700/50 h-fit">
              <div className="flex items-center gap-2 mb-4"><Upload className="w-5 h-5 text-yellow-400" /><h2 className="text-xl font-bold text-white">Book Cover</h2></div>
              <div className="flex flex-col items-center">
                <div className="w-full max-w-xs h-80 border-2 border-dashed border-gray-700 rounded-xl flex items-center justify-center mb-4 bg-gray-800/30">
                  {imagePreview ? (
                    <div className="relative w-full h-full"><img src={imagePreview} alt="Cover" className="w-full h-full object-cover rounded-xl" /><button type="button" onClick={removeImage} className="absolute top-2 right-2 p-1.5 bg-red-500/20 rounded-full"><X className="w-3 h-3 text-red-400" /></button></div>
                  ) : (
                    <div className="text-center p-4"><Upload className="w-10 h-10 text-gray-500 mx-auto mb-3" /><p className="text-gray-400">Upload new cover</p><p className="text-xs text-gray-500">PNG, JPG, WEBP up to 5MB</p></div>
                  )}
                </div>
                <input type="file" id="cover-upload" accept="image/*" onChange={handleImageUpload} className="hidden" />
                <label htmlFor="cover-upload" className="px-6 py-2 bg-yellow-500 text-gray-900 rounded-full cursor-pointer hover:bg-yellow-400">{imagePreview ? "Change Image" : "Upload Image"}</label>
              </div>
            </div>
          </div>

          {/* Additional Settings (Format, Language, Date) */}
          <div className="bg-[#13242e] rounded-xl p-6 border border-gray-700/50">
            <div className="flex items-center gap-2 mb-4"><Globe className="w-5 h-5 text-yellow-400" /><h2 className="text-xl font-bold text-white">Additional Settings</h2></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div><label className="text-gray-300 text-sm block mb-2">Format *</label><div className="space-y-2">{formats.map(f => (<label key={f} className="flex items-center"><input type="checkbox" value={f} {...register("format")} className="mr-2 w-4 h-4 text-yellow-400" /><span className="text-gray-300">{f}</span></label>))}</div></div>
              <div><label className="text-gray-300 text-sm block mb-2">Language *</label><div className="relative"><Globe className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" /><select {...register("language")} className="w-full pl-10 pr-3 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg">{languages.map(l => <option key={l}>{l}</option>)}</select></div></div>
              <div><label className="text-gray-300 text-sm block mb-2">Publishing Date *</label><div className="relative"><Calendar className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" /><input type="date" {...register("publishedDate")} className="w-full pl-10 pr-3 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" /></div></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
              <label className="flex items-center gap-2 p-2 bg-gray-800/30 rounded-lg"><input type="checkbox" {...register("featured")} className="w-4 h-4" /><span className="text-gray-300">Featured</span></label>
              <label className="flex items-center gap-2 p-2 bg-gray-800/30 rounded-lg"><input type="checkbox" {...register("popular")} className="w-4 h-4" /><span className="text-gray-300">Popular</span></label>
              <label className="flex items-center gap-2 p-2 bg-gray-800/30 rounded-lg"><input type="checkbox" {...register("free")} className="w-4 h-4" /><span className="text-gray-300">Free Book</span></label>
            </div>
          </div>

          {/* Conditional File Upload Sections */}
          {hasEbookFormat && (
            <div className="bg-[#13242e] rounded-xl p-6 border border-gray-700/50">
              <div className="flex items-center gap-2 mb-4"><BookOpen className="w-5 h-5 text-yellow-400" /><h2 className="text-xl font-bold text-white">Ebook File (PDF, EPUB, MOBI)</h2></div>
              {book?.path && !ebookFile && !removeEbook && (
                <div className="mb-3 p-2 bg-gray-800/50 rounded-lg flex justify-between items-center">
                  <span className="text-sm text-gray-300">Current: {book.originalName || "Ebook file"}</span>
                  <button type="button" onClick={handleRemoveEbook} className="text-red-400 hover:text-red-300 text-sm flex items-center gap-1"><Trash2 className="w-4 h-4" /> Remove</button>
                </div>
              )}
              {removeEbook && <p className="text-yellow-400 text-sm mb-2">Current ebook will be deleted.</p>}
              <div className="flex flex-wrap items-center gap-4">
                <input type="file" id="ebook-update" accept=".pdf,.epub,.mobi" onChange={handleEbookChange} className="hidden" />
                <label htmlFor="ebook-update" className="px-4 py-2 bg-gray-700 text-gray-200 rounded-lg cursor-pointer hover:bg-gray-600">Replace with new file</label>
                {ebookFile && <p className="text-green-400 text-sm">{ebookFile.name}</p>}
              </div>
            </div>
          )}

          {hasAudioFormat && (
            <div className="bg-[#13242e] rounded-xl p-6 border border-gray-700/50">
              <div className="flex items-center gap-2 mb-4"><Music className="w-5 h-5 text-yellow-400" /><h2 className="text-xl font-bold text-white">Audio Narration (MP3)</h2></div>
              {book?.audio?.url && !audioFile && !removeAudio && (
                <div className="mb-3 p-2 bg-gray-800/50 rounded-lg flex justify-between items-center">
                  <span className="text-sm text-gray-300">Current audio available</span>
                  <button type="button" onClick={handleRemoveAudio} className="text-red-400 hover:text-red-300 text-sm flex items-center gap-1"><Trash2 className="w-4 h-4" /> Remove</button>
                </div>
              )}
              {removeAudio && <p className="text-yellow-400 text-sm mb-2">Current audio will be deleted.</p>}
              <div className="flex flex-wrap items-center gap-4">
                <input type="file" id="audio-update" accept="audio/mpeg" onChange={handleAudioChange} className="hidden" />
                <label htmlFor="audio-update" className="px-4 py-2 bg-gray-700 text-gray-200 rounded-lg cursor-pointer hover:bg-gray-600">Upload new MP3</label>
                {audioFile && <p className="text-green-400 text-sm">{audioFile.name}</p>}
              </div>
            </div>
          )}

          {/* Descriptions */}
          <div className="bg-[#13242e] rounded-xl p-6 border border-gray-700/50">
            <div className="flex items-center gap-2 mb-4"><FileText className="w-5 h-5 text-yellow-400" /><h2 className="text-xl font-bold text-white">Descriptions</h2></div>
            <textarea {...register("description", { required: true })} rows={3} className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="Short description"></textarea>
            <textarea {...register("longDescription", { required: true })} rows={6} className="w-full mt-3 px-3 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="Long description"></textarea>
          </div>

          {/* Tags */}
          <div className="bg-[#13242e] rounded-xl p-6 border border-gray-700/50">
            <div className="flex items-center gap-2 mb-4"><Tag className="w-5 h-5 text-yellow-400" /><h2 className="text-xl font-bold text-white">Tags</h2></div>
            <div className="flex gap-2 mb-4"><input type="text" value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyPress={e => e.key === "Enter" && (e.preventDefault(), addTag())} className="flex-1 px-3 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="Add tag" /><button type="button" onClick={addTag} className="px-4 py-2 bg-gray-800/50 rounded-lg hover:text-yellow-400"><Plus className="w-4 h-4" /></button></div>
            <div className="flex flex-wrap gap-2">{tags.map(t => (<span key={t} className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-sm"><Tag className="w-3 h-3" />{t}<button onClick={() => removeTag(t)} className="hover:text-red-400"><X className="w-3 h-3" /></button></span>))}</div>
          </div>

          {/* Chapters (with ReactQuill) - keep existing logic */}
          <div className="bg-[#13242e] rounded-xl p-6 border border-gray-700/50">
            <div className="flex justify-between items-center mb-4"><div className="flex items-center gap-2"><Book className="w-5 h-5 text-yellow-400" /><h2 className="text-xl font-bold text-white">Chapters</h2></div><button type="button" onClick={addChapter} className="px-4 py-2 bg-[#314a59] text-white rounded-full flex items-center gap-2"><Plus className="w-4 h-4" /> Add Chapter</button></div>
            {chapters.map((ch, idx) => (
              <div key={ch.id} className="bg-gray-800/30 p-4 rounded-xl mb-4 border border-gray-700/50">
                <div className="flex justify-between mb-3"><h3 className="font-medium text-white">Chapter {idx + 1}</h3>{chapters.length > 1 && <button onClick={() => removeChapter(ch.id)} className="text-red-400"><Minus className="w-4 h-4" /></button>}</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3"><input value={ch.title} onChange={e => updateChapter(ch.id, "title", e.target.value)} className="px-3 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="Title" /><input value={ch.duration} onChange={e => updateChapter(ch.id, "duration", e.target.value)} className="px-3 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="Duration" /></div>
                <textarea value={ch.description} onChange={e => updateChapter(ch.id, "description", e.target.value)} rows={2} className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg mb-3" placeholder="Description"></textarea>
                <div className="mb-3"><ReactQuill theme="snow" value={ch.content} onChange={c => updateChapter(ch.id, "content", c)} className="bg-gray-800/50 rounded-lg" placeholder="Content" /></div>
                <label className="flex items-center gap-2"><input type="checkbox" checked={ch.freePreview} onChange={e => updateChapter(ch.id, "freePreview", e.target.checked)} className="w-4 h-4" /><span className="text-gray-300 text-sm">Free preview</span></label>
              </div>
            ))}
          </div>

          {/* Author Bio */}
          <div className="bg-[#13242e] rounded-xl p-6 border border-gray-700/50">
            <div className="flex items-center gap-2 mb-4"><User className="w-5 h-5 text-yellow-400" /><h2 className="text-xl font-bold text-white">Author Biography</h2></div>
            <textarea {...register("authorBio", { required: true })} rows={4} className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="Author bio..."></textarea>
          </div>

          <div className="flex justify-end gap-3 pt-6"><button type="button" onClick={() => navigate(`/book/${id}`)} className="px-6 py-2.5 border border-gray-700 text-gray-300 rounded-full">Cancel</button><button onClick={handleSubmit(onSubmit)} disabled={isUpdating} className="px-6 py-2.5 bg-yellow-500 text-gray-900 rounded-full hover:bg-yellow-400 flex items-center gap-2">{isUpdating ? <div className="w-4 h-4 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}Save Changes</button></div>
        </form>
      </div>
    </div>
  );
};

// Loading & error components (unchanged)
const LoadingSkeleton = () => <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div></div>;
const NotFoundError = ({ navigate }: any) => <div className="min-h-screen bg-gray-900 flex items-center justify-center"><div className="text-center"><AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" /><h2 className="text-2xl font-bold text-white">Book Not Found</h2><button onClick={() => navigate("/ebooks")} className="mt-4 px-6 py-2 bg-yellow-500 text-gray-900 rounded-lg">Back to Library</button></div></div>;

export default EditBookPage;