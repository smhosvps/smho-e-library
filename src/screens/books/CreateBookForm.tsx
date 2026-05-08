/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "react-toastify";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import {
  Upload, X, BookOpen, User, DollarSign, Hash, Globe, Tag,
  Plus, Minus, Book, Calendar, FileText, ArrowLeft,
} from "lucide-react";
import { useCreateBookMutation } from "@/redux/features/ebooksApi/ebookApi";
import { useNavigate } from "react-router-dom";
import { useGetAuthorsQuery } from "@/redux/features/authorApi/authorApi";

interface ChapterForm {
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

export default function CreateBookForm() {
  const navigate = useNavigate();
  const [createBook, { isLoading }] = useCreateBookMutation();
  const { data: authors } = useGetAuthorsQuery({});

  // State for files
  const [imagePreview, setImagePreview] = useState<string>("");
  const [ebookFile, setEbookFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [chapters, setChapters] = useState<ChapterForm[]>([
    { title: "", description: "", content: "", duration: "10 min", freePreview: false },
  ]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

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

  // Watch selected formats to conditionally show file upload sections
  const selectedFormats = useWatch({ control, name: "format" }) as string[];
  const hasEbookFormat = selectedFormats?.some(f => ["PDF", "EPUB", "MOBI"].includes(f)) ?? false;
  const hasAudioFormat = selectedFormats?.includes("AUDIO") ?? false;

  // Thumbnail handler (base64 only)
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  // Ebook file handler
  const handleEbookChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setEbookFile(e.target.files[0]);
  };

  // Audio file handler
  const handleAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setAudioFile(e.target.files[0]);
  };

  // Chapter management
  const addChapter = () => {
    setChapters([...chapters, { title: "", description: "", content: "", duration: "10 min", freePreview: false }]);
  };
  const removeChapter = (index: number) => {
    setChapters(chapters.filter((_, i) => i !== index));
  };
  const updateChapter = (index: number, field: keyof ChapterForm, value: string | boolean) => {
    const updated = [...chapters];
    updated[index] = { ...updated[index], [field]: value };
    setChapters(updated);
  };

  // Tags
  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };
  const removeTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  // Name validation
  const validateName = (value: string) => {
    if (!value) return "Book title is required";
    if (!/^[a-zA-Z0-9\s'.-]+$/.test(value)) return "No special symbols (@,#,$, etc.)";
    if (value.length < 3) return "At least 3 characters";
    return true;
  };

  // Submit using FormData
  const onSubmit = async (data: any) => {
    if (!imagePreview) {
      toast.error("Please upload a book thumbnail");
      return;
    }

    const formData = new FormData();

    // Prepare book metadata including base64 thumbnail
    const bookData = {
      ...data,
      chapters,
      tags,
      thumbnail: imagePreview,
    };
    formData.append("bookData", JSON.stringify(bookData));

    // Append files only if they exist AND the corresponding format is selected
    if (hasEbookFormat && ebookFile) formData.append("ebook", ebookFile);
    if (hasAudioFormat && audioFile) formData.append("audio", audioFile);

    try {
      const result = await createBook(formData).unwrap();
      if (result.success) {
        toast.success("Book created successfully!");
        reset();
        setImagePreview("");
        setEbookFile(null);
        setAudioFile(null);
        setChapters([{ title: "", description: "", content: "", duration: "10 min", freePreview: false }]);
        setTags([]);
      }
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to create book");
    }
  };

  return (
    <div className="min-h-screen bg-[#1b2e39] py-6 md:py-12">
      <style>{`
        /* Quill dark theme overrides */
        .ql-toolbar { background: #1f2937 !important; border-color: #374151 !important; border-radius: 0.75rem 0.75rem 0 0 !important; }
        .ql-container { background: #111827 !important; border-color: #374151 !important; border-radius: 0 0 0.75rem 0.75rem !important; min-height: 300px !important; }
        .ql-editor { min-height: 300px !important; color: #e5e7eb !important; }
        .ql-editor.ql-blank::before { color: #6b7280 !important; }
        .ql-toolbar .ql-formats button { filter: brightness(1.5); }
        .ql-toolbar .ql-picker { color: #e5e7eb !important; }
        .ql-toolbar .ql-picker-options { background: #1f2937 !important; }
      `}</style>

      <div className=" px-4 lg:px-6">
        {/* Header */}
        <div>
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-800/50 mb-10 text-2xl rounded-lg transition flex gap-3 items-center">
            <ArrowLeft className="w-8 h-8 text-yellow-400" />
            Back
          </button>
        </div>

        <div className="flex items-center gap-3 mb-6">

          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white">Create New Book</h1>
            <p className="text-gray-400 text-sm md:text-base">Add a new ebook with optional audio narration</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 sm:space-y-8">
          {/* Two column layout: Basic Info + Book Cover */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Basic Information */}
            <div className="bg-[#13242e] rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 border border-gray-700/50 shadow-xl">
              <div className="flex items-center gap-2 mb-4 sm:mb-6">
                <Book className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-white">Basic Information</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label className="block text-sm sm:text-base font-medium text-gray-300 mb-2">Book Title *</label>
                  <input
                    {...register("name", { required: "Book title is required", validate: validateName })}
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg focus:ring-2 focus:ring-yellow-400/50"
                    placeholder="Enter book title (no symbols)"
                  />
                  {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name.message}</p>}
                </div>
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
                <div>
                  <label className="block text-sm sm:text-base font-medium text-gray-300 mb-2">Category *</label>
                  <select {...register("category", { required: "Category is required" })} className="w-full px-3 py-2.5 sm:py-3 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg">
                    {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm sm:text-base font-medium text-gray-300 mb-2">Publisher *</label>
                  <input {...register("publisher", { required: "Publisher is required" })} className="w-full px-3 py-2.5 sm:py-3 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="Enter publisher name" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mt-4">
                <div>
                  <label className="block text-sm sm:text-base font-medium text-gray-300 mb-2">Price *</label>
                  <div className="flex gap-2">
                    <select {...register("currency")} className="w-24 px-2 py-2.5 sm:py-3 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg">
                      {currencies.map(curr => <option key={curr} value={curr}>{curr}</option>)}
                    </select>
                    <div className="relative flex-1">
                      <DollarSign className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                      <input type="number" step="0.01" {...register("price", { required: "Price is required", min: 0 })} className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="0.00" />
                    </div>
                  </div>
                  {errors.price && <p className="mt-1 text-sm text-red-400">{errors.price.message}</p>}
                </div>
                <div>
                  <label className="block text-sm sm:text-base font-medium text-gray-300 mb-2">ISBN (Optional)</label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                    <input {...register("isbn")} className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="Enter ISBN" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mt-4">
                <div>
                  <label className="block text-sm sm:text-base font-medium text-gray-300 mb-2">Pages *</label>
                  <input type="number" {...register("pages", { required: "Pages is required", min: 1 })} className="w-full px-3 py-2.5 sm:py-3 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="100" />
                </div>
                <div>
                  <label className="block text-sm sm:text-base font-medium text-gray-300 mb-2">Duration *</label>
                  <input {...register("duration", { required: "Duration is required" })} className="w-full px-3 py-2.5 sm:py-3 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="e.g., 5 hours" />
                </div>
              </div>
            </div>

            {/* Book Cover (Base64 → Cloudinary) */}
            <div className="bg-[#13242e] rounded-xl p-4 sm:p-6 border border-gray-700/50 shadow-xl h-fit">
              <div className="flex items-center gap-2 mb-4">
                <Upload className="w-5 h-5 text-yellow-400" />
                <h2 className="text-xl font-bold text-white">Book Cover</h2>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-full max-w-xs h-80 border-2 border-dashed border-gray-700 rounded-xl flex items-center justify-center mb-4 bg-gray-800/30">
                  {imagePreview ? (
                    <div className="relative w-full h-full">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover rounded-xl" />
                      <button type="button" onClick={() => setImagePreview("")} className="absolute top-2 right-2 p-1.5 bg-red-500/20 rounded-full">
                        <X className="w-3 h-3 text-red-400" />
                      </button>
                    </div>
                  ) : (
                    <div className="text-center p-4">
                      <Upload className="w-10 h-10 text-gray-500 mx-auto mb-3" />
                      <p className="text-gray-400">Upload book cover</p>
                      <p className="text-xs text-gray-500">PNG, JPG, WEBP up to 5MB</p>
                    </div>
                  )}
                </div>
                <input type="file" id="thumbnail-upload" accept="image/*" onChange={handleImageUpload} className="hidden" />
                <label htmlFor="thumbnail-upload" className="px-6 py-2.5 bg-yellow-500 text-gray-900 rounded-full hover:bg-yellow-400 cursor-pointer transition">
                  Choose Image
                </label>
              </div>
            </div>
          </div>

          {/* ========== ADDITIONAL SETTINGS ========== */}
          <div className="bg-[#13242e] rounded-xl p-4 sm:p-6 border border-gray-700/50">
            <div className="flex items-center gap-2 mb-4">
              <Globe className="w-5 h-5 text-yellow-400" />
              <h2 className="text-xl font-bold text-white">Additional Settings</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Formats checkboxes */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Format *</label>
                <div className="space-y-2">
                  {formats.map(fmt => (
                    <label key={fmt} className="flex items-center gap-2">
                      <input type="checkbox" value={fmt} {...register("format")} className="w-4 h-4 text-yellow-400 rounded" />
                      <span className="text-gray-300">{fmt}</span>
                    </label>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {hasEbookFormat ? "Ebook file will be required" : "Select PDF, EPUB, or MOBI to enable ebook upload"}
                </p>
              </div>

              {/* Language */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Language *</label>
                <div className="relative">
                  <Globe className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                  <select {...register("language", { required: true })} className="w-full pl-10 pr-4 py-2.5 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg">
                    {languages.map(lang => <option key={lang} value={lang}>{lang}</option>)}
                  </select>
                </div>
              </div>

              {/* Publishing Date */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Publishing Date *</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                  <input type="date" {...register("publishedDate", { required: true })} className="w-full pl-10 pr-4 py-2.5 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" />
                </div>
              </div>
            </div>

            {/* Featured / Popular / Free toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
              <label className="flex items-center gap-2 p-3 bg-gray-800/30 rounded-lg cursor-pointer">
                <input type="checkbox" {...register("featured")} className="w-4 h-4" />
                <span className="text-gray-300">Mark as Featured</span>
              </label>
              <label className="flex items-center gap-2 p-3 bg-gray-800/30 rounded-lg cursor-pointer">
                <input type="checkbox" {...register("popular")} className="w-4 h-4" />
                <span className="text-gray-300">Mark as Popular</span>
              </label>
              <label className="flex items-center gap-2 p-3 bg-gray-800/30 rounded-lg cursor-pointer">
                <input type="checkbox" {...register("free")} className="w-4 h-4" />
                <span className="text-gray-300">Free Book</span>
              </label>
            </div>
          </div>

          {/* ========== CONDITIONAL FILE UPLOADS ========== */}
          {hasEbookFormat && (
            <div className="bg-[#13242e] rounded-xl p-4 sm:p-6 border border-gray-700/50">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="w-5 h-5 text-yellow-400" />
                <h2 className="text-xl font-bold text-white">Ebook File (PDF, EPUB, MOBI)</h2>
              </div>
              <div className="flex flex-col items-start sm:flex-row sm:items-center gap-4">
                <input type="file" id="ebook-upload" accept=".pdf,.epub,.mobi" onChange={handleEbookChange} className="hidden" />
                <label htmlFor="ebook-upload" className="px-4 py-2 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600 cursor-pointer transition">
                  Select Ebook File
                </label>
                {ebookFile && <p className="text-green-400 text-sm break-all">{ebookFile.name}</p>}
              </div>
              <p className="text-gray-500 text-xs mt-2">Max size: 50MB</p>
            </div>
          )}

          {hasAudioFormat && (
            <div className="bg-[#13242e] rounded-xl p-4 sm:p-6 border border-gray-700/50">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-yellow-400" />
                <h2 className="text-xl font-bold text-white">Audio Narration (MP3)</h2>
              </div>
              <div className="flex flex-col items-start sm:flex-row sm:items-center gap-4">
                <input type="file" id="audio-upload" accept="audio/mpeg" onChange={handleAudioChange} className="hidden" />
                <label htmlFor="audio-upload" className="px-4 py-2 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600 cursor-pointer transition">
                  Select MP3 Audio
                </label>
                {audioFile && <p className="text-green-400 text-sm break-all">{audioFile.name}</p>}
              </div>
              <p className="text-gray-500 text-xs mt-2">Optional – will be streamed from Cloudinary</p>
            </div>
          )}

          {/* ========== DESCRIPTIONS ========== */}
          <div className="bg-[#13242e] rounded-xl p-4 sm:p-6 border border-gray-700/50">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-yellow-400" />
              <h2 className="text-xl font-bold text-white">Descriptions</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm sm:text-base font-medium text-gray-300 mb-2">Short Description *</label>
                <textarea {...register("description", { required: "Short description is required" })} rows={3} className="w-full px-3 py-2.5 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="Brief description (appears in listings)"></textarea>
                {errors.description && <p className="mt-1 text-sm text-red-400">{errors.description.message}</p>}
              </div>
              <div>
                <label className="block text-sm sm:text-base font-medium text-gray-300 mb-2">Long Description *</label>
                <textarea {...register("longDescription", { required: "Long description is required" })} rows={6} className="w-full px-3 py-2.5 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="Detailed description of the book"></textarea>
              </div>
            </div>
          </div>

          {/* ========== TAGS ========== */}
          <div className="bg-[#13242e] rounded-xl p-4 sm:p-6 border border-gray-700/50">
            <div className="flex items-center gap-2 mb-4">
              <Tag className="w-5 h-5 text-yellow-400" />
              <h2 className="text-xl font-bold text-white">Tags</h2>
            </div>
            <div className="flex flex-wrap gap-2 mb-4">
              <input type="text" value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyPress={e => e.key === "Enter" && (e.preventDefault(), addTag())} className="flex-1 min-w-[150px] px-3 py-2.5 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="Enter tag and press Enter" />
              <button type="button" onClick={addTag} className="px-4 py-2.5 bg-gray-800/50 text-gray-300 rounded-lg hover:text-yellow-400 transition"><Plus className="w-4 h-4" /></button>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <span key={tag} className="inline-flex items-center gap-1 px-3 py-1.5 bg-yellow-500/20 text-yellow-400 rounded-full text-sm">
                  <Tag className="w-3 h-3" /> {tag}
                  <button type="button" onClick={() => removeTag(tag)} className="ml-1 hover:text-red-400"><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
          </div>

          {/* ========== CHAPTERS ========== */}
          <div className="bg-[#13242e] rounded-xl p-4 sm:p-6 border border-gray-700/50">
            <div className="flex flex-col sm:flex-row justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <Book className="w-5 h-5 text-yellow-400" />
                <h2 className="text-xl font-bold text-white">Chapters</h2>
              </div>
              <button type="button" onClick={addChapter} className="px-4 py-2 bg-[#314a59] text-white rounded-full hover:bg-[#000000] flex items-center gap-2 transition">
                <Plus className="w-4 h-4" /> Add Chapter
              </button>
            </div>
            <div className="space-y-6">
              {chapters.map((chapter, index) => (
                <div key={index} className="bg-gray-800/30 p-4 rounded-xl border border-gray-700/50">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-medium text-white">Chapter {index + 1}</h3>
                    {chapters.length > 1 && (
                      <button type="button" onClick={() => removeChapter(index)} className="text-red-400 hover:bg-red-500/20 p-1 rounded">
                        <Minus className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                    <input type="text" value={chapter.title} onChange={e => updateChapter(index, "title", e.target.value)} className="px-3 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="Chapter title" required />
                    <input type="text" value={chapter.duration} onChange={e => updateChapter(index, "duration", e.target.value)} className="px-3 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="Duration (e.g., 15 min)" required />
                  </div>
                  <textarea value={chapter.description} onChange={e => updateChapter(index, "description", e.target.value)} rows={2} className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg mb-3" placeholder="Chapter description"></textarea>
                  <div className="mb-3">
                    <ReactQuill theme="snow" value={chapter.content} onChange={content => updateChapter(index, "content", content)} className="bg-gray-800/50 text-white rounded-lg" placeholder="Chapter content (rich text)" />
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id={`free-preview-${index}`} checked={chapter.freePreview} onChange={e => updateChapter(index, "freePreview", e.target.checked)} className="w-4 h-4" />
                    <label htmlFor={`free-preview-${index}`} className="text-sm text-gray-300">Available as free preview</label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ========== AUTHOR BIO ========== */}
          <div className="bg-[#13242e] rounded-xl p-4 sm:p-6 border border-gray-700/50">
            <div className="flex items-center gap-2 mb-4">
              <User className="w-5 h-5 text-yellow-400" />
              <h2 className="text-xl font-bold text-white">Author Biography</h2>
            </div>
            <textarea {...register("authorBio", { required: "Author bio is required" })} rows={4} className="w-full px-3 py-2.5 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg" placeholder="Tell us about the author..."></textarea>
            {errors.authorBio && <p className="mt-1 text-sm text-red-400">{errors.authorBio.message}</p>}
          </div>

          {/* ========== SUBMIT BUTTONS ========== */}
          <div className="flex flex-col sm:flex-row justify-end gap-4 pt-6 border-t border-gray-700/50">
            <button type="button" onClick={() => { reset(); setImagePreview(""); setEbookFile(null); setAudioFile(null); setChapters([{ title: "", description: "", content: "", duration: "10 min", freePreview: false }]); setTags([]); }} className="px-6 py-2.5 border border-gray-700 text-gray-300 rounded-full hover:bg-gray-800/50 transition">
              Reset
            </button>
            <button type="submit" disabled={isLoading} className="px-6 py-2.5 bg-yellow-500 text-gray-900 rounded-full hover:bg-yellow-400 disabled:opacity-50 flex items-center gap-2 transition justify-center">
              {isLoading ? <div className="w-5 h-5 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" /> : <BookOpen className="w-5 h-5" />}
              Create Book
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}