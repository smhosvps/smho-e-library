import { useMarkAsDamagedMutation, useMarkAsSoldMutation, useReduceInventoryMutation } from '@/redux/features/inventoryApi/inventoryApi';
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
import { Loader2 } from 'lucide-react';

interface ActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  itemId: string;
  itemTitle: string;
  currentCount: number;
  actionType: 'reduce' | 'sold' | 'damaged';
  refetch?: () => void;
}

export const ActionModal: React.FC<ActionModalProps> = ({
  isOpen,
  onClose,
  itemId,
  itemTitle,
  currentCount,
  actionType,
  refetch,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [reduceInventory, { isLoading: isReducing }] = useReduceInventoryMutation();
  const [markAsSold, { isLoading: isSelling }] = useMarkAsSoldMutation();
  const [markAsDamaged, { isLoading: isDamaging }] = useMarkAsDamagedMutation();

  const isLoading = isReducing || isSelling || isDamaging;

  const getActionTitle = () => {
    switch (actionType) {
      case 'reduce': return 'Reduce Inventory';
      case 'sold': return 'Mark as Sold';
      case 'damaged': return 'Mark as Damaged';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0 || quantity > currentCount) {
      alert(`Please enter a quantity between 1 and ${currentCount}`);
      return;
    }
    try {
      switch (actionType) {
        case 'reduce':
          await reduceInventory({ id: itemId, quantity }).unwrap();
          break;
        case 'sold':
          await markAsSold({ id: itemId, quantity }).unwrap();
          break;
        case 'damaged':
          await markAsDamaged({ id: itemId, quantity }).unwrap();
          break;
      }
      if (refetch) refetch();
      onClose();
      setQuantity(1);
    } catch (error) {
      console.error('Action failed:', error);
      alert('Failed to perform action');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#1b2e39] border-gray-700 text-white sm:max-w-md !rounded-xl">
        <DialogHeader>
          <DialogTitle className="text-xl text-yellow-400">{getActionTitle()}</DialogTitle>
          <DialogDescription className="text-gray-400">
            Product: <strong className="text-yellow-400">{itemTitle}</strong><br />
            Available count: <strong>{currentCount}</strong>
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="quantity" className="text-gray-300">Quantity *</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              max={currentCount}
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              className="bg-gray-800/50 border-gray-700 text-white"
              required
            />
          </div>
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
              Confirm
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};