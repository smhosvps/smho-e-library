/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import { 
  Edit,
  Trash2,
  Plus,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Book,
  User,
  FileText,
  LifeBuoy,
  Settings,
  CreditCard,
  Cpu,
  ChevronLeft,
  ChevronRight,
  AlertTriangle
} from 'lucide-react';
import {
  useGetAdminFAQsQuery,
  useCreateFAQMutation,
  useUpdateFAQMutation,
  useDeleteFAQMutation,
} from "./redux/features/faqApi/faqApi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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

// FAQ interface
interface FAQ {
  _id: string;
  question: string;
  answer: string;
  category: string;
  isActive: boolean;
  order: number;
}

// Category interface
interface Category {
  value: string;
  label: string;
  icon: React.ReactNode;
  color: string;
}

export default function AdminFAQPage() {
  // Predefined categories based on the enum
  const categories: Category[] = [
    { value: 'Ebooks', label: 'Ebooks', icon: <Book className="w-4 h-4" />, color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
    { value: 'Account', label: 'Account', icon: <User className="w-4 h-4" />, color: 'bg-green-500/10 text-green-400 border-green-500/20' },
    { value: 'Content', label: 'Content', icon: <FileText className="w-4 h-4" />, color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
    { value: 'Support', label: 'Support', icon: <LifeBuoy className="w-4 h-4" />, color: 'bg-orange-500/10 text-orange-400 border-orange-500/20' },
    { value: 'General', label: 'General', icon: <Settings className="w-4 h-4" />, color: 'bg-gray-500/10 text-gray-400 border-gray-500/20' },
    { value: 'Billing', label: 'Billing', icon: <CreditCard className="w-4 h-4" />, color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' },
    { value: 'Technical', label: 'Technical', icon: <Cpu className="w-4 h-4" />, color: 'bg-red-500/10 text-red-400 border-red-500/20' },
  ];

  // FAQ form state
  const [faqForm, setFaqForm] = useState({
    question: '',
    answer: '',
    category: 'General',
    order: 0,
    isActive: true,
  });
  const [editingFAQ, setEditingFAQ] = useState<FAQ | null>(null);
  
  // Filter and search state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  
  // Delete confirmation state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteFaqId, setDeleteFaqId] = useState<string | null>(null);
  const [deleteFaqQuestion, setDeleteFaqQuestion] = useState<string>('');
  
  // Fetch admin FAQs
  const { data: faqData, isLoading: isLoadingFAQs, refetch: refetchFAQs } = useGetAdminFAQsQuery({});
  
  // Admin mutations
  const [createFAQ, { isLoading: isCreating }] = useCreateFAQMutation();
  const [updateFAQ, { isLoading: isUpdating }] = useUpdateFAQMutation();
  const [deleteFAQ, { isLoading: isDeleting }] = useDeleteFAQMutation();

  const handleFaqFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFaqForm(prev => ({
      ...prev,
      [name]: name === 'order' ? parseInt(value) || 0 : value,
    }));
  };

  const handleFaqSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingFAQ) {
        await updateFAQ({ id: editingFAQ._id, data: faqForm }).unwrap();
        // alert('FAQ updated successfully!');
      } else {
        await createFAQ(faqForm).unwrap();
        alert('FAQ created successfully!');
      }
      resetForm();
      refetchFAQs();
    } catch (error: any) {
      alert(error?.data?.message || 'Failed to save FAQ');
    }
  };

  const handleEditFAQ = (faq: FAQ) => {
    setEditingFAQ(faq);
    setFaqForm({
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
      order: faq.order,
      isActive: faq.isActive,
    });
  };

  const openDeleteDialog = (id: string, question: string) => {
    setDeleteFaqId(id);
    setDeleteFaqQuestion(question);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteFaqId) return;
    try {
      await deleteFAQ(deleteFaqId).unwrap();
      alert('FAQ deleted successfully!');
      refetchFAQs();
    } catch (error: any) {
      alert(error?.data?.message || 'Failed to delete FAQ');
    } finally {
      setDeleteDialogOpen(false);
      setDeleteFaqId(null);
      setDeleteFaqQuestion('');
    }
  };

  const toggleFAQ = (id: string) => {
    setExpandedFAQ(expandedFAQ === id ? null : id);
  };

  const resetForm = () => {
    setFaqForm({
      question: '',
      answer: '',
      category: 'General',
      order: 0,
      isActive: true,
    });
    setEditingFAQ(null);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setStatusFilter('All');
    setCurrentPage(1);
  };

  const faqs: FAQ[] = faqData?.data || [];

  // Filter FAQs
  const filteredFaqs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || faq.category === selectedCategory;
    const matchesStatus = statusFilter === 'All' || (statusFilter === 'true' ? faq.isActive : !faq.isActive);
    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Pagination
  const itemsPerPage = 10;
  const totalFilteredPages = Math.ceil(filteredFaqs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedFaqs = filteredFaqs.slice(startIndex, startIndex + itemsPerPage);

  // Helper to get category component
  const getCategoryComponent = (categoryValue: string) => {
    const cat = categories.find(c => c.value === categoryValue);
    if (!cat) return <Badge className="bg-gray-500/10 text-gray-400 border-gray-500/20">{categoryValue}</Badge>;
    return (
      <Badge className={`${cat.color} gap-1`}>
        {cat.icon}
        {cat.label}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-[#1b2e39] text-white py-6 px-4 lg:px-6">
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-[#1b2e39] border-gray-700 text-white !rounded-xl">
          <AlertDialogHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-500/10 rounded-full">
                <AlertTriangle className="w-5 h-5 text-red-400" />
              </div>
              <AlertDialogTitle>Delete FAQ</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-gray-400">
              Are you sure you want to delete the FAQ:<br/>
              <span className="font-semibold text-yellow-400">"{deleteFaqQuestion}"</span>?<br/>
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-gray-700 text-gray-400 hover:bg-gray-800 rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-full"
            >
              {isDeleting ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
              ) : (
                <Trash2 className="w-4 h-4 mr-2" />
              )}
              Delete FAQ
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Hero Section */}
      <section className="relative py-5">
        <div className="px-4">
             <h1 className="text-4xl font-bold text-white mb-2">Manage FAQ'S</h1>
          <p className="text-gray-400">Manage Frequently Asked Questions for your website</p>
        </div>
      </section>

      {/* Main Content */}
      <section className="pb-10">
        <div className="px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - FAQ Form */}
            <div className="lg:col-span-1">
              <div className="bg-[#13242e] rounded-xl p-6 border border-gray-700">
                <h2 className="text-2xl font-bold text-white mb-6">
                  {editingFAQ ? 'Edit FAQ' : 'Create New FAQ'}
                </h2>

                <form onSubmit={handleFaqSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Question *</label>
                    <input
                      type="text"
                      name="question"
                      value={faqForm.question}
                      onChange={handleFaqFormChange}
                      required
                      className="w-full px-4 py-2.5 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400/50"
                      placeholder="Enter question"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Answer *</label>
                    <textarea
                      name="answer"
                      value={faqForm.answer}
                      onChange={handleFaqFormChange}
                      required
                      rows={5}
                      className="w-full px-4 py-2.5 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 resize-none"
                      placeholder="Enter detailed answer"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Category *</label>
                      <select
                        name="category"
                        value={faqForm.category}
                        onChange={handleFaqFormChange}
                        required
                        className="w-full px-4 py-2.5 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400/50"
                      >
                        {categories.map((cat) => (
                          <option key={cat.value} value={cat.value}>{cat.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Order</label>
                      <input
                        type="number"
                        name="order"
                        value={faqForm.order}
                        onChange={handleFaqFormChange}
                        className="w-full px-4 py-2.5 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400/50"
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={faqForm.isActive}
                          onChange={(e) => setFaqForm(prev => ({ ...prev, isActive: e.target.checked }))}
                          className="sr-only"
                        />
                        <div className={`block w-12 h-6 rounded-full ${faqForm.isActive ? 'bg-yellow-500' : 'bg-gray-600'}`}></div>
                        <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${faqForm.isActive ? 'transform translate-x-6' : ''}`}></div>
                      </div>
                      <span className="text-gray-300">{faqForm.isActive ? 'Active' : 'Inactive'}</span>
                    </label>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      type="submit"
                      disabled={isCreating || isUpdating}
                      className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full"
                    >
                      {editingFAQ ? (
                        <><Edit className="w-4 h-4 mr-2" /> Update FAQ</>
                      ) : (
                        <><Plus className="w-4 h-4 mr-2" /> Create FAQ</>
                      )}
                    </Button>
                    {editingFAQ && (
                      <Button
                        type="button"
                        onClick={resetForm}
                        variant="outline"
                        className="border-gray-700 text-gray-400 hover:bg-gray-800 rounded-full"
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </form>
              </div>
            </div>

            {/* Right Column - FAQ List & Filters */}
            <div className="lg:col-span-2">
              {/* Filters */}
              <div className="bg-[#13242e] rounded-xl p-6 border border-gray-700 mb-6">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search FAQs..."
                      className="w-full pl-10 pr-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400/50"
                    />
                  </div>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full md:w-48 px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400/50"
                  >
                    <option value="All">All Categories</option>
                    {categories.map(cat => <option key={cat.value} value={cat.value}>{cat.label}</option>)}
                  </select>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full md:w-48 px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400/50"
                  >
                    <option value="All">All Status</option>
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                  <Button
                    onClick={handleResetFilters}
                    variant="outline"
                    className="border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 rounded-full"
                  >
                    <Filter className="w-4 h-4 mr-2" />
                    Reset
                  </Button>
                </div>
              </div>

              {/* FAQ List */}
              <div className="bg-[#13242e] rounded-xl border border-gray-700 overflow-hidden">
                <div className="p-6 border-b border-gray-700">
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <div>
                      <h2 className="text-2xl font-bold text-white">Manage FAQs</h2>
                      <p className="text-gray-400 mt-1">{filteredFaqs.length} FAQs found</p>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-sm text-gray-400">Page {currentPage} of {totalFilteredPages || 1}</span>
                    </div>
                  </div>
                </div>

                {isLoadingFAQs ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto"></div>
                    <p className="text-gray-400 mt-4">Loading FAQs...</p>
                  </div>
                ) : filteredFaqs.length === 0 ? (
                  <div className="text-center py-12">
                    <HelpCircle className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400">No FAQs found.</p>
                    {searchTerm && <p className="text-gray-500 mt-2">Try adjusting your search filters.</p>}
                  </div>
                ) : (
                  <>
                    <div className="divide-y divide-gray-700">
                      {paginatedFaqs.map((faq) => (
                        <div key={faq._id} className="p-6 hover:bg-white/5 transition-colors">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex flex-wrap items-center gap-2 mb-3">
                                <h3 className="font-semibold text-white">{faq.question}</h3>
                                <Badge className={faq.isActive ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}>
                                  {faq.isActive ? 'Active' : 'Inactive'}
                                </Badge>
                                {getCategoryComponent(faq.category)}
                              </div>
                              
                              <button
                                onClick={() => toggleFAQ(faq._id)}
                                className="flex items-center gap-2 text-gray-400 hover:text-yellow-400 transition-colors mb-3"
                              >
                                {expandedFAQ === faq._id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                {expandedFAQ === faq._id ? 'Hide Answer' : 'Show Answer'}
                              </button>

                              {expandedFAQ === faq._id && (
                                <div className="mt-3 p-4 bg-gray-800/30 rounded-lg">
                                  <p className="text-gray-300 whitespace-pre-line">{faq.answer}</p>
                                </div>
                              )}
                            </div>

                            <div className="flex gap-2 ml-4">
                              <button
                                onClick={() => handleEditFAQ(faq)}
                                className="rounded-full p-2 text-blue-400 hover:bg-blue-500/10 transition-colors"
                                title="Edit"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => openDeleteDialog(faq._id, faq.question)}
                                disabled={isDeleting}
                                className="rounded-full p-2 text-red-400 hover:bg-red-500/10 transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Pagination */}
                    {totalFilteredPages > 1 && (
                      <div className="p-6 border-t border-gray-700">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                          <div className="text-sm text-gray-400">
                            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredFaqs.length)} of {filteredFaqs.length} FAQs
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                              disabled={currentPage === 1}
                              className="rounded-full h-9 w-9 border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </Button>
                            {Array.from({ length: Math.min(5, totalFilteredPages) }, (_, i) => {
                              let pageNum;
                              if (totalFilteredPages <= 5) pageNum = i + 1;
                              else if (currentPage <= 3) pageNum = i + 1;
                              else if (currentPage >= totalFilteredPages - 2) pageNum = totalFilteredPages - 4 + i;
                              else pageNum = currentPage - 2 + i;
                              return (
                                <Button
                                  key={pageNum}
                                  variant={currentPage === pageNum ? "default" : "outline"}
                                  size="sm"
                                  onClick={() => setCurrentPage(pageNum)}
                                  className={currentPage === pageNum
                                    ? "bg-yellow-500 text-gray-900 hover:bg-yellow-600 rounded-full px-4"
                                    : "border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 rounded-full px-4"
                                  }
                                >
                                  {pageNum}
                                </Button>
                              );
                            })}
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => setCurrentPage(p => Math.min(totalFilteredPages, p + 1))}
                              disabled={currentPage === totalFilteredPages}
                              className="rounded-full h-9 w-9 border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}