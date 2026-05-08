import React, { useState } from 'react';
import { ActionModal } from './ActionModals';
import { InventoryItem, useDeleteInventoryMutation } from '@/redux/features/inventoryApi/inventoryApi';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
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
import { Edit, Trash2, MinusCircle, PackageCheck, AlertTriangle } from 'lucide-react';

interface InventoryTableProps {
    items: InventoryItem[];
    onEdit: (item: InventoryItem) => void;
    refetch: () => void;
}

const InventoryTable: React.FC<InventoryTableProps> = ({ items, onEdit, refetch }) => {
    const [deleteInventory] = useDeleteInventoryMutation();
    const [actionModal, setActionModal] = useState<{
        isOpen: boolean;
        itemId: string;
        itemTitle: string;
        currentCount: number;
        actionType: 'reduce' | 'sold' | 'damaged';
    } | null>(null);
    const [deleteDialog, setDeleteDialog] = useState<{ isOpen: boolean; itemId: string; itemTitle: string }>({
        isOpen: false,
        itemId: '',
        itemTitle: '',
    });

    const handleDelete = async () => {
        try {
            await deleteInventory(deleteDialog.itemId).unwrap();
            refetch();
            setDeleteDialog({ isOpen: false, itemId: '', itemTitle: '' });
        } catch (error) {
            console.error('Delete failed:', error);
        }
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'mp3': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
            case 'books': return 'bg-green-500/10 text-green-400 border-green-500/20';
            case 'banner': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
            case 'sticker': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
            default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
        }
    };

    return (
        <>
            <div className="rounded-xl border border-gray-700 overflow-hidden bg-[#13242e]">
                <Table>
                    <TableHeader>
                        <TableRow className="border-gray-700 bg-gray-800/50 hover:bg-transparent">
                            <TableHead className="text-gray-400">Type</TableHead>
                            <TableHead className="text-gray-400">Title</TableHead>
                            <TableHead className="text-gray-400">Category</TableHead>
                            <TableHead className="text-gray-400">Author</TableHead>
                            <TableHead className="text-gray-400 text-right">Count</TableHead>
                            <TableHead className="text-gray-400 text-right">Price</TableHead>
                            <TableHead className="text-gray-400 text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {items.map((item) => (
                            <TableRow key={item._id} className="border-gray-700 hover:bg-white/5 transition-colors">
                                <TableCell>
                                    <Badge className={getTypeColor(item.type)}>
                                        {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                                    </Badge>
                                </TableCell>
                                <TableCell className="font-medium text-white">{item.title}</TableCell>
                                <TableCell className="text-gray-300">{item.category}</TableCell>
                                <TableCell className="text-gray-300">{item.type === 'books' ? (item.author || '-') : '-'}</TableCell>
                                <TableCell className="text-right">
                                    <span className={`font-semibold ${item.count === 0 ? 'text-red-400' : 'text-white'}`}>
                                        {item.count}
                                    </span>
                                </TableCell>
                                <TableCell className="text-right">
                                    <span className={`font-semibold ${item.price === 0 ? 'text-blue-400' : 'text-white'}`}>
                                        {item.price}
                                    </span>
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex items-center justify-end gap-2 flex-wrap">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => onEdit(item)}
                                            className="rounded-full h-8 w-8 text-yellow-400 hover:text-yellow-300 hover:bg-yellow-400/10"
                                            title="Edit"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() =>
                                                setActionModal({
                                                    isOpen: true,
                                                    itemId: item._id,
                                                    itemTitle: item.title,
                                                    currentCount: item.count,
                                                    actionType: 'reduce',
                                                })
                                            }
                                            className="rounded-full h-8 w-8 text-orange-400 hover:text-orange-300 hover:bg-orange-400/10"
                                            title="Reduce"
                                        >
                                            <MinusCircle className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() =>
                                                setActionModal({
                                                    isOpen: true,
                                                    itemId: item._id,
                                                    itemTitle: item.title,
                                                    currentCount: item.count,
                                                    actionType: 'sold',
                                                })
                                            }
                                            className="rounded-full h-8 w-8 text-green-400 hover:text-green-300 hover:bg-green-400/10"
                                            title="Mark as Sold"
                                        >
                                            <PackageCheck className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() =>
                                                setActionModal({
                                                    isOpen: true,
                                                    itemId: item._id,
                                                    itemTitle: item.title,
                                                    currentCount: item.count,
                                                    actionType: 'damaged',
                                                })
                                            }
                                            className="rounded-full h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-400/10"
                                            title="Mark as Damaged"
                                        >
                                            <AlertTriangle className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() =>
                                                setDeleteDialog({ isOpen: true, itemId: item._id, itemTitle: item.title })
                                            }
                                            className="rounded-full h-8 w-8 text-gray-400 hover:text-red-400 hover:bg-red-400/10"
                                            title="Delete"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                        {items.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-gray-400">
                                    No inventory items found
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {actionModal && (
                <ActionModal
                    isOpen={actionModal.isOpen}
                    onClose={() => setActionModal(null)}
                    itemId={actionModal.itemId}
                    itemTitle={actionModal.itemTitle}
                    currentCount={actionModal.currentCount}
                    actionType={actionModal.actionType}
                    refetch={refetch}
                />
            )}

            <AlertDialog open={deleteDialog.isOpen} onOpenChange={(open) => !open && setDeleteDialog({ isOpen: false, itemId: '', itemTitle: '' })}>
                <AlertDialogContent className="bg-[#1b2e39] border-gray-700 text-white">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                            <Trash2 className="w-5 h-5 text-red-400" />
                            Delete Item
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-gray-400">
                            Are you sure you want to delete <strong className="text-yellow-400">{deleteDialog.itemTitle}</strong>?
                            This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="border-gray-700 text-gray-300 hover:bg-gray-800 rounded-full">
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-full"
                        >
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
};

export default InventoryTable;