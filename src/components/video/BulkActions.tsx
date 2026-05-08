import React from 'react';
import { Trash2, CheckSquare, Square } from 'lucide-react';

interface BulkActionsProps {
  selectedCount: number;
  totalCount: number;
  selectAll: boolean;
  onSelectAll: () => void;
  onBulkDelete: () => void;
}

const BulkActions: React.FC<BulkActionsProps> = ({
  selectedCount,
  totalCount,
  selectAll,
  onSelectAll,
  onBulkDelete,
}) => {
  if (selectedCount === 0) {
    return null;
  }

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={onSelectAll}
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 transition-colors"
          >
            {selectAll ? (
              <CheckSquare className="w-5 h-5" />
            ) : (
              <Square className="w-5 h-5" />
            )}
            <span className="font-medium">
              {selectedCount} of {totalCount} selected
            </span>
          </button>
          <span className="text-sm text-blue-600">
            {selectedCount} video{selectedCount !== 1 ? 's' : ''} selected
          </span>
        </div>

        <button
          onClick={onBulkDelete}
          className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
        >
          <Trash2 className="w-4 h-4" />
          <span>Delete Selected</span>
        </button>
      </div>
    </div>
  );
};

export default BulkActions;