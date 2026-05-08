import { useCreateInventoryMutation } from '@/redux/features/inventoryApi/inventoryApi';
import React, { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Loader2, AlertCircle } from 'lucide-react';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    refetch: () => void;
}

interface FormData {
    type: string;
    title: string;
    category: string;
    count: string;
    price: string;
    author: string;
}

interface FormErrors {
    title?: string;
    category?: string;
    count?: string;
    price?: string;
    author?: string;
}

const AddInventoryModal: React.FC<Props> = ({ isOpen, onClose, refetch }) => {
    const [formData, setFormData] = useState<FormData>({
        type: 'mp3',
        title: '',
        category: '',
        count: '',
        price: '',
        author: '',
    });
    const [errors, setErrors] = useState<FormErrors>({});
    const [createInventory, { isLoading }] = useCreateInventoryMutation();

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {};

        // Validate title
        if (!formData.title.trim()) {
            newErrors.title = 'Title is required';
        }

        // Validate category
        if (!formData.category.trim()) {
            newErrors.category = 'Category is required';
        }

        // Validate count
        const countNum = Number(formData.count);
        if (formData.count === '') {
            newErrors.count = 'Count is required';
        } else if (isNaN(countNum) || !Number.isInteger(countNum) || countNum < 0) {
            newErrors.count = 'Count must be a non-negative integer';
        }

        // Validate price
        const priceNum = Number(formData.price);
        if (formData.price === '') {
            newErrors.price = 'Price is required';
        } else if (isNaN(priceNum) || priceNum < 0) {
            newErrors.price = 'Price must be a non-negative number';
        }

        // Validate author if type is books
        if (formData.type === 'books' && !formData.author.trim()) {
            newErrors.author = 'Author is required for books';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;

        // Convert empty count/price strings to numbers
        const payload = {
            ...formData,
            count: formData.count === '' ? 0 : Number(formData.count),
            price: formData.price === '' ? 0 : Number(formData.price),
        };

        try {
            await createInventory(payload).unwrap();
            refetch();
            onClose();
            // Reset form
            setFormData({
                type: 'mp3',
                title: '',
                category: '',
                count: '',
                price: '',
                author: '',
            });
            setErrors({});
        } catch (error) {
            console.error('Failed to create inventory:', error);
        }
    };

    const handleFieldChange = (field: keyof FormData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        // Clear error for the field when user starts typing
        if (errors[field as keyof FormErrors]) {
            setErrors(prev => ({ ...prev, [field]: undefined }));
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="bg-[#1b2e39] border-gray-700 text-white sm:max-w-md !rounded-xl">
                <DialogHeader>
                    <DialogTitle className="text-xl text-yellow-400">Add New Product</DialogTitle>
                    <DialogDescription className="text-gray-400">
                        Fill in the details below to add a new product to inventory.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Type */}
                    <div className="space-y-2">
                        <Label htmlFor="type" className="text-gray-300">Type *</Label>
                        <Select
                            value={formData.type}
                            onValueChange={(value) => handleFieldChange('type', value)}
                        >
                            <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                                <SelectValue placeholder="Select product type" />
                            </SelectTrigger>
                            <SelectContent className="bg-[#13242e] border-gray-700 text-white">
                                <SelectItem value="mp3">MP3</SelectItem>
                                <SelectItem value="books">Books</SelectItem>
                                <SelectItem value="banner">Banner</SelectItem>
                                <SelectItem value="sticker">Sticker</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Title */}
                    <div className="space-y-2">
                        <Label htmlFor="title" className="text-gray-300">Title *</Label>
                        <Input
                            id="title"
                            value={formData.title}
                            onChange={(e) => handleFieldChange('title', e.target.value)}
                            className={`bg-gray-800/50 border-gray-700 text-white ${errors.title ? 'border-red-500/50' : ''}`}
                            placeholder="Product title"
                        />
                        {errors.title && (
                            <p className="text-sm text-red-400 flex items-center gap-1 mt-1">
                                <AlertCircle className="w-3 h-3" />
                                {errors.title}
                            </p>
                        )}
                    </div>

                    {/* Price */}
                    <div className="space-y-2">
                        <Label htmlFor="price" className="text-gray-300">Price *</Label>
                        <Input
                            id="price"
                            type="number"
                            step="0.01"
                            min="0"
                            value={formData.price}
                            onChange={(e) => handleFieldChange('price', e.target.value)}
                            className={`bg-gray-800/50 border-gray-700 text-white ${errors.price ? 'border-red-500/50' : ''}`}
                            placeholder="0.00"
                        />
                        {errors.price && (
                            <p className="text-sm text-red-400 flex items-center gap-1 mt-1">
                                <AlertCircle className="w-3 h-3" />
                                {errors.price}
                            </p>
                        )}
                    </div>

                    {/* Category */}
                    <div className="space-y-2">
                        <Label htmlFor="category" className="text-gray-300">Category *</Label>
                        <Select
                            value={formData.category}
                            onValueChange={(value) => handleFieldChange('category', value)}
                        >
                            <SelectTrigger className="bg-gray-800/50 border-gray-700 !text-white">
                                <SelectValue className='!text-white' placeholder="Christian Living, Worship, etc." />
                            </SelectTrigger>
                            <SelectContent className="bg-[#13242e] border-gray-700 text-white">
                                <SelectItem value="Family">Family</SelectItem>
                                <SelectItem value="Finance">Finance</SelectItem>
                                <SelectItem value="Vengeance">Vengeance</SelectItem>
                                <SelectItem value="Love">Love</SelectItem>
                            </SelectContent>
                        </Select>
                        {errors.category && (
                            <p className="text-sm text-red-400 flex items-center gap-1 mt-1">
                                <AlertCircle className="w-3 h-3" />
                                {errors.category}
                            </p>
                        )}
                    </div>

                    {/* Count */}
                    <div className="space-y-2">
                        <Label htmlFor="count" className="text-gray-300">Initial Count *</Label>
                        <Input
                            id="count"
                            type="number"
                            min="0"
                            value={formData.count}
                            onChange={(e) => handleFieldChange('count', e.target.value)}
                            className={`bg-gray-800/50 border-gray-700 text-white ${errors.count ? 'border-red-500/50' : ''}`}
                            placeholder="0"
                        />
                        {errors.count && (
                            <p className="text-sm text-red-400 flex items-center gap-1 mt-1">
                                <AlertCircle className="w-3 h-3" />
                                {errors.count}
                            </p>
                        )}
                    </div>

                    {/* Author (conditional) */}
                    {formData.type === 'books' && (
                        <div className="space-y-2">
                            <Label htmlFor="author" className="text-gray-300">Author *</Label>
                            <Input
                                id="author"
                                value={formData.author}
                                onChange={(e) => handleFieldChange('author', e.target.value)}
                                className={`bg-gray-800/50 border-gray-700 text-white ${errors.author ? 'border-red-500/50' : ''}`}
                                placeholder="Author name"
                            />
                            {errors.author && (
                                <p className="text-sm text-red-400 flex items-center gap-1 mt-1">
                                    <AlertCircle className="w-3 h-3" />
                                    {errors.author}
                                </p>
                            )}
                        </div>
                    )}

                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            className="border-gray-700 text-gray-300 hover:bg-gray-800 rounded-full"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full"
                        >
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {isLoading ? 'Adding...' : 'Add Product'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default AddInventoryModal;