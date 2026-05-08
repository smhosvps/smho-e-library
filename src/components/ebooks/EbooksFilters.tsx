import React from 'react';
import { Search, X } from 'lucide-react';

interface EbooksFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  statusFilter: string;
  onStatusChange: (status: string) => void;
}

const categories = [
  { value: 'all', label: 'All Categories' },
  { value: 'Parenting', label: 'Parenting' },
  { value: 'Marriage', label: 'Marriage' },
  { value: 'Devotional', label: 'Devotional' },
  { value: 'Biblical Studies', label: 'Biblical Studies' },
  { value: 'Leadership', label: 'Leadership' },
  { value: 'Prayer', label: 'Prayer' },
  { value: 'Worship', label: 'Worship' },
  { value: 'Christian Living', label: 'Christian Living' },
  { value: 'Theology', label: 'Theology' },
  { value: 'Children', label: 'Children' },
  { value: 'Youth', label: 'Youth' },
  { value: 'Family', label: 'Family' },
];

const statusOptions = [
  { value: 'all', label: 'All Status' },
  { value: 'featured', label: 'Featured' },
  { value: 'popular', label: 'Popular' },
  { value: 'free', label: 'Free' },
  { value: 'paid', label: 'Paid' },
];

const EbooksFilters: React.FC<EbooksFiltersProps> = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  statusFilter,
  onStatusChange,
}) => {
  return (
    <div className="flex flex-col md:flex-row gap-4">
      {/* Search Input */}
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search ebooks by title, author, ISBN..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Filter */}
      <select
        value={selectedCategory}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        {categories.map((cat) => (
          <option key={cat.value} value={cat.value}>
            {cat.label}
          </option>
        ))}
      </select>

      {/* Status Filter */}
      <select
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value)}
        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        {statusOptions.map((status) => (
          <option key={status.value} value={status.value}>
            {status.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default EbooksFilters;