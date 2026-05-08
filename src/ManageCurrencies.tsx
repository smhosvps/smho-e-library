/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState, useEffect } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Save,
  Globe,
  DollarSign,
  TrendingUp,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  useCreateCurrencyMutation,
  useDeleteCurrencyMutation,
  useGetCurrenciesQuery,
  useUpdateCurrencyMutation,
} from "./redux/features/currencyApi/currencyApi";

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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface Currency {
  _id: string;
  name: string;
  currency: string;
  value: number;
  createdAt?: string;
  updatedAt?: string;
}

interface CurrencyFormData {
  name: string;
  currency: string;
  value: number;
}

export default function ManageCurrencies() {
  // State
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentCurrency, setCurrentCurrency] = useState<Currency | null>(null);
  const [formData, setFormData] = useState<CurrencyFormData>({
    name: "",
    currency: "",
    value: 0,
  });
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // RTK Query hooks
  const {
    data: currenciesData,
    isLoading,
    isError,
    refetch,
  } = useGetCurrenciesQuery({});

  const [createCurrency, { isLoading: isCreating }] = useCreateCurrencyMutation();
  const [updateCurrency, { isLoading: isUpdating }] = useUpdateCurrencyMutation();
  const [deleteCurrency, { isLoading: isDeleting }] = useDeleteCurrencyMutation();

  // Load currencies
  useEffect(() => {
    if (currenciesData) {
      setCurrencies(currenciesData);
    }
  }, [currenciesData]);

  // Filter currencies based on search
  const filteredCurrencies = currencies.filter(
    (currency) =>
      currency.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      currency.currency.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "value" ? parseFloat(value) || 0 : value,
    }));
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: "",
      currency: "",
      value: 0,
    });
    setCurrentCurrency(null);
    setIsEditing(false);
  };

  // Open modal for creating new currency
  const handleCreateNew = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  // Open modal for editing currency
  const handleEdit = (currency: Currency) => {
    setCurrentCurrency(currency);
    setFormData({
      name: currency.name,
      currency: currency.currency,
      value: currency.value,
    });
    setIsEditing(true);
    setIsDialogOpen(true);
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (isEditing && currentCurrency) {
        await updateCurrency({
          id: currentCurrency._id,
          ...formData,
        }).unwrap();
        toast.success("Currency updated successfully!", { theme: "dark" });
      } else {
        await createCurrency(formData).unwrap();
        toast.success("Currency created successfully!", { theme: "dark" });
      }
      refetch();
      setIsDialogOpen(false);
      resetForm();
    } catch (error: any) {
      toast.error(error?.data?.message || "An error occurred", { theme: "dark" });
    }
  };

  // Handle delete currency
  const handleDelete = async (id: string) => {
    try {
      await deleteCurrency(id).unwrap();
      toast.success("Currency deleted successfully!", { theme: "dark" });
      setDeleteConfirm(null);
      refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete currency", { theme: "dark" });
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1b2e39] p-4 md:p-8 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-[#1b2e39] p-4 md:p-8 flex items-center justify-center">
        <Card className="max-w-md bg-[#13242e] border-gray-700">
          <CardContent className="py-16 text-center">
            <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Error Loading Currencies</h2>
            <p className="text-gray-400 mb-6">Failed to load currency data. Please try again.</p>
            <Button onClick={() => refetch()} className="bg-yellow-500 hover:bg-yellow-600 text-gray-900">
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1b2e39] py-8 px-4 lg:px-6">
      <ToastContainer />
      <div className="">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
                <h1 className="text-3xl font-bold text-white flex items-center gap-3 mb-2">
                Newsletter Management
              </h1>
              <p className="text-gray-400">Manage country currencies and their exchange rates</p>
            </div>
            <Button onClick={handleCreateNew} className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full">
              <Plus className="w-5 h-5 mr-2" />
              Add New Currency
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <StatCard
              title="Total Currencies"
              value={currencies.length}
              icon={<Globe className="w-6 h-6 text-yellow-400" />}
            />
            <StatCard
              title="Currencies Supported"
              value={new Set(currencies.map((c) => c.currency)).size}
              icon={<DollarSign className="w-6 h-6 text-yellow-400" />}
            />
            <StatCard
              title="Average Value"
              value={
                currencies.length > 0
                  ? (currencies.reduce((acc, curr) => acc + curr.value, 0) / currencies.length).toFixed(2)
                  : "0.00"
              }
              icon={<TrendingUp className="w-6 h-6 text-yellow-400" />}
            />
          </div>

          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
              <Input
                type="text"
                placeholder="Search currencies by name or code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-gray-800/50 border-gray-700 text-white placeholder-gray-500 rounded-full"
              />
            </div>
          </div>
        </div>

        {/* Currencies Table */}
        <Card className="bg-[#13242e] border-gray-700 overflow-hidden">
          <CardContent className="p-0">
            {filteredCurrencies.length === 0 ? (
              <div className="text-center py-16">
                <Globe className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">No currencies found</h3>
                <p className="text-gray-400 mb-6">
                  {searchTerm ? "Try a different search term" : "Start by adding your first currency"}
                </p>
                {!searchTerm && (
                  <Button onClick={handleCreateNew} className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full">
                    Add First Currency
                  </Button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full rounded-xl">
                  <thead className="bg-gray-800/50 border-b border-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">Country</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">Currency Code</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">Value</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">Last Updated</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700">
                    {filteredCurrencies.map((currency) => (
                      <tr key={currency._id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 bg-yellow-500/10 rounded-lg flex items-center justify-center">
                              <span className="text-yellow-400 font-semibold">{currency.name.charAt(0)}</span>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-white">{currency.name}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <Badge className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20">{currency.currency}</Badge>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-semibold text-white">
                            {currency.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-400">
                          {currency.updatedAt ? formatDate(currency.updatedAt) : "N/A"}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(currency)}
                              className="rounded-full h-8 w-8 text-yellow-400 hover:text-yellow-300 hover:bg-yellow-400/10"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setDeleteConfirm(currency._id)}
                              className="rounded-full h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pagination Info */}
        {filteredCurrencies.length > 0 && (
          <div className="mt-4 text-sm text-gray-400">
            Showing {filteredCurrencies.length} of {currencies.length} currencies
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-[#1b2e39] border-gray-700 text-white max-w-md !rounded-xl">
          <DialogHeader>
            <DialogTitle className="text-xl">{isEditing ? "Edit Currency" : "Add New Currency"}</DialogTitle>
            <DialogDescription className="text-gray-400">
              {isEditing ? "Update currency details" : "Add a new currency to the system"}
            </DialogDescription>
          </DialogHeader>
          <Separator className="bg-gray-700" />
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-gray-300">Country Name *</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="bg-gray-800/50 border-gray-700 text-white placeholder-gray-500 rounded-xl"
                  placeholder="e.g., United States"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency" className="text-gray-300">Currency Code *</Label>
                <Input
                  id="currency"
                  name="currency"
                  value={formData.currency}
                  onChange={handleInputChange}
                  required
                  className="bg-gray-800/50 border-gray-700 text-white placeholder-gray-500 rounded-xl"
                  placeholder="e.g., USD"
                  maxLength={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="value" className="text-gray-300">Exchange Value *</Label>
                <Input
                  id="value"
                  name="value"
                  type="number"
                  value={formData.value}
                  onChange={handleInputChange}
                  required
                  step="0.0001"
                  min="0"
                  className="bg-gray-800/50 border-gray-700 text-white placeholder-gray-500 rounded-xl"
                  placeholder="e.g., 1.0"
                />
                <p className="text-xs text-gray-500">Value relative to base currency</p>
              </div>
            </div>
            <Separator className="bg-gray-700 mb-3" />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  resetForm();
                }}
                className="border-gray-700 text-gray-400 hover:bg-gray-800 hover:text-white rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isCreating || isUpdating}
                className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full"
              >
                {isCreating || isUpdating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Currency
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Alert Dialog */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
        <AlertDialogContent className="bg-[#1b2e39] border-gray-700 text-white max-w-md">
          <AlertDialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-red-500/10 rounded-full">
                <Trash2 className="w-6 h-6 text-red-400" />
              </div>
              <AlertDialogTitle>Delete Currency</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-gray-400">
              Are you sure you want to delete this currency? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-gray-700 text-gray-400 hover:bg-gray-800 rounded-full">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
              disabled={isDeleting}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-full"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// Helper component for stat cards
const StatCard = ({ title, value, icon }: { title: string; value: number | string; icon: React.ReactNode }) => (
  <Card className="bg-[#13242e] border-gray-700 rounded-xl">
    <CardContent className="p-6">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-yellow-500/10 rounded-full">{icon}</div>
        <div>
          <p className="text-sm text-gray-400">{title}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
        </div>
      </div>
    </CardContent>
  </Card>
);