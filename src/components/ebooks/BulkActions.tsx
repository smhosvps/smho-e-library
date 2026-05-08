import React from 'react';
import { Trash2, X} from 'lucide-react';

interface BulkActionsProps {
  selectedCount: number;
  onBulkDelete: () => void;
  onBulkFeatured: (featured: boolean) => void;
  onClearSelection: () => void;
}

const BulkActions: React.FC<BulkActionsProps> = ({
  selectedCount,
  onBulkDelete,
  onClearSelection,
}) => {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 animate-slideDown">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <span className="text-blue-600 font-bold">{selectedCount}</span>
          </div>
          <div>
            <h3 className="font-medium text-blue-900">{selectedCount} ebooks selected</h3>
            <p className="text-sm text-blue-700">Perform actions on selected items</p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <button
            onClick={onBulkDelete}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Delete Selected
          </button>
          <button
            onClick={onClearSelection}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-2 transition-colors"
          >
            <X className="w-4 h-4" />
            Clear Selection
          </button>
        </div>
      </div>
    </div>
  );
};

export default BulkActions;