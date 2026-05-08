/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import {
  useGetNewslettersQuery,
  useDeleteNewsletterMutation,
} from '@/redux/features/newsletter/newsletterApi';
import {
  Mail,
  Trash2,
  Search,
  Filter,
  Download,
  Calendar,
  CheckCircle,
  AlertCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  Users
} from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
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

type Newsletter = {
  _id: string;
  email: string;
  createdAt: string;
  status?: string;
};

export default function ManageNewsletter() {
  const { data: newsletters, isLoading, error, refetch } = useGetNewslettersQuery({});
  const [deleteNewsletter] = useDeleteNewsletterMutation();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedNewsletters, setSelectedNewsletters] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'recent' | 'oldest'>('all');
  
  const itemsPerPage = 10;

  const filteredNewsletters = newsletters?.filter((newsletter: Newsletter) => {
    const matchesSearch = newsletter.email.toLowerCase().includes(searchTerm.toLowerCase());
    if (filter === 'recent') {
      const newsletterDate = new Date(newsletter.createdAt);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return matchesSearch && newsletterDate >= thirtyDaysAgo;
    } else if (filter === 'oldest') {
      const newsletterDate = new Date(newsletter.createdAt);
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      return matchesSearch && newsletterDate <= ninetyDaysAgo;
    }
    return matchesSearch;
  }) || [];

  const totalPages = Math.ceil(filteredNewsletters.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedNewsletters = filteredNewsletters.slice(startIndex, startIndex + itemsPerPage);

  const handleDelete = async (id: string) => {
    try {
      await deleteNewsletter(id).unwrap();
      setDeleteConfirm(null);
      setSelectedNewsletters(selectedNewsletters.filter(item => item !== id));
      refetch();
    } catch (error) {
      console.error('Failed to delete newsletter:', error);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedNewsletters.length === 0) return;
    const confirmed = window.confirm(`Delete ${selectedNewsletters.length} subscription(s)?`);
    if (confirmed) {
      try {
        await Promise.all(selectedNewsletters.map(id => deleteNewsletter(id)));
        setSelectedNewsletters([]);
        refetch();
      } catch (error) {
        console.error('Failed to delete newsletters:', error);
      }
    }
  };

  const handleSelectAll = () => {
    const pageIds = paginatedNewsletters.map((item: Newsletter) => item._id);
    const allSelected = pageIds.every((id: any) => selectedNewsletters.includes(id));
    if (allSelected) {
      setSelectedNewsletters(selectedNewsletters.filter(id => !pageIds.includes(id)));
    } else {
      const newSelection = [...selectedNewsletters];
      pageIds.forEach((id: any) => {
        if (!newSelection.includes(id)) newSelection.push(id);
      });
      setSelectedNewsletters(newSelection);
    }
  };

  const handleExport = () => {
    const csvContent = [
      ['Email', 'Subscription Date', 'Status'],
      ...filteredNewsletters.map((item: Newsletter) => [
        item.email,
        format(new Date(item.createdAt), 'yyyy-MM-dd HH:mm:ss'),
        'Active'
      ])
    ].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `newsletter-subscriptions-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getStatusLabel = (createdAt: string) => {
    const subscriptionDate = new Date(createdAt);
    const now = new Date();
    const daysSince = Math.floor((now.getTime() - subscriptionDate.getTime()) / (1000 * 60 * 60 * 24));
    if (daysSince < 1) return 'New Today';
    if (daysSince < 7) return 'New This Week';
    if (daysSince < 30) return 'Active';
    return 'Long-term';
  };

  const getStatusColor = (createdAt: string) => {
    const daysSince = Math.floor((new Date().getTime() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24));
    if (daysSince < 1) return 'bg-green-500/10 text-green-400 border-green-500/20';
    if (daysSince < 7) return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    if (daysSince < 30) return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
    return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center p-4">
        <div className="bg-[#13242e] rounded-2xl p-8 text-center border border-gray-700 max-w-md">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Error Loading Newsletters</h2>
          <p className="text-gray-400 mb-6">Please try again later.</p>
          <Button onClick={() => refetch()} className="bg-yellow-500 text-gray-900 hover:bg-yellow-600">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1b2e39] py-4 px-4 lg:px-8">
      <div className="">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                Newsletter Management
              </h1>
              <p className="text-gray-400 mt-2">Manage newsletter subscriptions and subscriber data</p>
            </div>
            <div className="flex items-center gap-4">
              {selectedNewsletters.length > 0 && (
                <Button
                  onClick={handleBulkDelete}
                  className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-full"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Selected ({selectedNewsletters.length})
                </Button>
              )}
              <Button
                onClick={handleExport}
                disabled={filteredNewsletters.length === 0}
                className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full"
              >
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard
              title="Total Subscribers"
              value={newsletters?.length || 0}
              icon={<Users className="w-6 h-6 text-yellow-400" />}
            />
            <StatCard
              title="This Month"
              value={newsletters?.filter((n: Newsletter) => {
                const d = new Date(n.createdAt);
                const now = new Date();
                return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
              }).length || 0}
              icon={<Calendar className="w-6 h-6 text-yellow-400" />}
            />
            <StatCard
              title="New Today"
              value={newsletters?.filter((n: Newsletter) => {
                return new Date(n.createdAt).toDateString() === new Date().toDateString();
              }).length || 0}
              icon={<CheckCircle className="w-6 h-6 text-yellow-400" />}
            />
            <StatCard
              title="Filtered"
              value={filteredNewsletters.length}
              icon={<Filter className="w-6 h-6 text-yellow-400" />}
            />
          </div>
        </div>

        {/* Controls */}
        <div className="bg-[#13242e] rounded-xl border border-gray-700 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search by email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400/50"
                />
              </div>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400/50"
              >
                <option value="all">All Subscriptions</option>
                <option value="recent">Last 30 Days</option>
                <option value="oldest">Older than 90 Days</option>
              </select>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Clock className="w-4 h-4" />
              <span>Last updated: {format(new Date(), 'MMM dd, yyyy HH:mm')}</span>
            </div>
          </div>
        </div>

        {/* Newsletter Table */}
        <div className="bg-[#13242e] rounded-xl border border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-700">
              <thead className="bg-gray-800/50">
                <tr>
                  <th className="px-6 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={paginatedNewsletters.length > 0 && paginatedNewsletters.every((item: Newsletter) => selectedNewsletters.includes(item._id))}
                      onChange={handleSelectAll}
                      className="rounded border-gray-600 bg-gray-800 text-yellow-400 focus:ring-yellow-400 w-4 h-4"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Email Address</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Subscription Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {paginatedNewsletters.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <Mail className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                      <p className="text-gray-400 text-lg">No newsletter subscriptions found</p>
                      {searchTerm && <p className="text-gray-500 mt-2">Try adjusting your search or filter</p>}
                    </td>
                  </tr>
                ) : (
                  paginatedNewsletters.map((newsletter: Newsletter) => (
                    <tr key={newsletter._id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedNewsletters.includes(newsletter._id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedNewsletters([...selectedNewsletters, newsletter._id]);
                            } else {
                              setSelectedNewsletters(selectedNewsletters.filter(id => id !== newsletter._id));
                            }
                          }}
                          className="rounded border-gray-600 bg-gray-800 text-yellow-400 focus:ring-yellow-400 w-4 h-4"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-gray-800 rounded-full flex items-center justify-center">
                            <Mail className="h-5 w-5 text-yellow-400" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-white">{newsletter.email}</div>
                            <div className="text-sm text-gray-400">Subscriber</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-white">{format(new Date(newsletter.createdAt), 'MMM dd, yyyy')}</div>
                        <div className="text-sm text-gray-400">{format(new Date(newsletter.createdAt), 'HH:mm:ss')}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge className={getStatusColor(newsletter.createdAt)}>
                          {getStatusLabel(newsletter.createdAt)}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => window.location.href = `mailto:${newsletter.email}`}
                            className="rounded-full h-9 w-9 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10"
                            title="Send Email"
                          >
                            <Mail className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteConfirm(newsletter._id)}
                            className="rounded-full h-9 w-9 text-gray-400 hover:text-red-400 hover:bg-red-500/10"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-700">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="text-sm text-gray-400">
                  Showing <span className="font-medium text-white">{startIndex + 1}</span> to{' '}
                  <span className="font-medium text-white">{Math.min(startIndex + itemsPerPage, filteredNewsletters.length)}</span>{' '}
                  of <span className="font-medium text-white">{filteredNewsletters.length}</span> results
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                    disabled={currentPage === 1}
                    className="border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 rounded-full h-9 w-9"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) pageNum = i + 1;
                    else if (currentPage <= 3) pageNum = i + 1;
                    else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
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
                    onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 rounded-full h-9 w-9"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent className="bg-[#1b2e39] border-gray-700 text-white">
          <AlertDialogHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-500/10 rounded-full">
                <Trash2 className="w-5 h-5 text-red-400" />
              </div>
              <AlertDialogTitle>Delete Subscription</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-gray-400">
              Are you sure you want to delete this newsletter subscription? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-gray-600 text-gray-300 hover:bg-gray-700 rounded-full">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
              disabled={false}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-full"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// Helper component for stat cards
const StatCard = ({ title, value, icon }: { title: string; value: number; icon: React.ReactNode }) => (
  <div className="bg-[#13242e] rounded-xl p-4 border border-gray-700">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-white mt-1">{value}</p>
      </div>
      <div className="p-2 bg-yellow-500/10 rounded-lg">{icon}</div>
    </div>
  </div>
);