import { InventoryItem, useUpdateInventoryMutation } from '@/redux/features/inventoryApi/inventoryApi';
import React, { useState, useEffect } from 'react';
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
import { AlertCircle, Loader2 } from 'lucide-react';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    item: InventoryItem | null;
    refetch?: () => void;
}

interface ValidationErrors {
    title?: string;
    category?: string;
    price?: string;
    count?: string;
    author?: string;
}

const EditInventoryModal: React.FC<Props> = ({ isOpen, onClose, item, refetch }) => {
    const [formData, setFormData] = useState({
        type: 'mp3',
        title: '',
        category: '',
        count: 0,
        price: 0,
        author: '',
    });
    const [errors, setErrors] = useState<ValidationErrors>({});
    const [updateInventory, { isLoading }] = useUpdateInventoryMutation();

    // Reset form whenever item changes (including when modal opens with a new item)
    useEffect(() => {
        if (item) {
            setFormData({
                type: item.type,
                title: item.title || '',        // ensure title is set
                category: item.category,
                count: item.count,
                price: item.price || 0,
                author: item.author || '',
            });
            setErrors({});
        } else {
            // Optional: reset to defaults when item is null (modal closed)
            setFormData({
                type: 'mp3',
                title: '',
                category: '',
                count: 0,
                price: 0,
                author: '',
            });
        }
    }, [item]); // runs whenever `item` reference changes

    const validateForm = (): boolean => {
        const newErrors: ValidationErrors = {};

        if (!formData.title.trim()) {
            newErrors.title = 'Title is required';
        } else if (formData.title.trim().length < 2) {
            newErrors.title = 'Title must be at least 2 characters';
        }

        if (!formData.category.trim()) {
            newErrors.category = 'Category is required';
        } else if (formData.category.trim().length < 2) {
            newErrors.category = 'Category must be at least 2 characters';
        }

        if (formData.price === undefined || formData.price === null) {
            newErrors.price = 'Price is required';
        } else if (formData.price < 0) {
            newErrors.price = 'Price cannot be negative';
        } else if (isNaN(formData.price)) {
            newErrors.price = 'Price must be a valid number';
        }

        if (formData.count === undefined || formData.count === null) {
            newErrors.count = 'Count is required';
        } else if (formData.count < 0) {
            newErrors.count = 'Count cannot be negative';
        } else if (!Number.isInteger(formData.count)) {
            newErrors.count = 'Count must be a whole number';
        }

        if (formData.type === 'books' && !formData.author.trim()) {
            newErrors.author = 'Author is required for books';
        } else if (formData.type === 'books' && formData.author.trim().length < 2) {
            newErrors.author = 'Author name must be at least 2 characters';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!item) return;

        if (!validateForm()) {
            return;
        }

        try {
            await updateInventory({ id: item._id, data: formData }).unwrap();
            if (refetch) refetch();
            onClose();
        } catch (error) {
            console.error('Failed to update inventory:', error);
        }
    };

    const handleInputChange = (field: string, value: string | number) => {
        setFormData({ ...formData, [field]: value });
        if (errors[field as keyof ValidationErrors]) {
            setErrors({ ...errors, [field]: undefined });
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            {/* Force re‑render when `item._id` changes (different product) */}
            <DialogContent key={item?._id} className="bg-[#1b2e39] border-gray-700 text-white sm:max-w-md !rounded-xl">
                <DialogHeader>
                    <DialogTitle className="text-xl text-yellow-400">Edit Product</DialogTitle>
                    <DialogDescription className="text-gray-400">
                        Update the product details below.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Type */}
                    <div className="space-y-2">
                        <Label htmlFor="type" className="text-gray-300">Type *</Label>
                        <Select
                            value={formData.type}
                            onValueChange={(value) => handleInputChange('type', value)}
                        >
                            <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                                <SelectValue placeholder="Select type" />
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
                            onChange={(e) => handleInputChange('title', e.target.value)}
                            className={`bg-gray-800/50 border-gray-700 text-white ${errors.title ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
                            required
                        />
                        {errors.title && (
                            <p className="text-sm text-red-400 flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" />
                                {errors.title}
                            </p>
                        )}
                    </div>

                    {/* Category */}
                    <div className="space-y-2">
                        <Label htmlFor="category" className="text-gray-300">Category *</Label>
                        <Input
                            id="category"
                            value={formData.category}
                            onChange={(e) => handleInputChange('category', e.target.value)}
                            className={`bg-gray-800/50 border-gray-700 text-white ${errors.category ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
                            required
                        />
                        {errors.category && (
                            <p className="text-sm text-red-400 flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" />
                                {errors.category}
                            </p>
                        )}
                    </div>

                    {/* Price */}
                    <div className="space-y-2">
                        <Label htmlFor="price" className="text-gray-300">Price *</Label>
                        <Input
                            id="price"
                            type="number"
                            min="0"
                            step="0.01"
                            value={formData.price}
                            onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)}
                            className={`bg-gray-800/50 border-gray-700 text-white ${errors.price ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
                            required
                        />
                        {errors.price && <p className="text-sm text-red-400">{errors.price}</p>}
                    </div>

                    {/* Count */}
                    <div className="space-y-2">
                        <Label htmlFor="count" className="text-gray-300">Count *</Label>
                        <Input
                            id="count"
                            type="number"
                            min="0"
                            value={formData.count}
                            onChange={(e) => handleInputChange('count', parseInt(e.target.value) || 0)}
                            className={`bg-gray-800/50 border-gray-700 text-white ${errors.count ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
                            required
                        />
                        {errors.count && <p className="text-sm text-red-400">{errors.count}</p>}
                    </div>

                    {/* Author (conditional) */}
                    {formData.type === 'books' && (
                        <div className="space-y-2">
                            <Label htmlFor="author" className="text-gray-300">Author *</Label>
                            <Input
                                id="author"
                                value={formData.author}
                                onChange={(e) => handleInputChange('author', e.target.value)}
                                className={`bg-gray-800/50 border-gray-700 text-white ${errors.author ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
                                required
                            />
                            {errors.author && <p className="text-sm text-red-400">{errors.author}</p>}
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
                            {isLoading ? 'Updating...' : 'Update Product'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default EditInventoryModal;