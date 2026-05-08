import React from 'react';
import { BookOpen, Star, TrendingUp, Users, } from 'lucide-react';

interface EbooksStatsProps {
  stats: {
    total: number;
    featured: number;
    popular: number;
    free: number;
  };
}

const EbooksStats: React.FC<EbooksStatsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Total Ebooks</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</h3>
          </div>
          <div className="p-3 bg-blue-100 rounded-lg">
            <BookOpen className="w-6 h-6 text-blue-600" />
          </div>
        </div>
        <div className="mt-4 flex items-center text-sm text-green-600">
          <TrendingUp className="w-4 h-4 mr-1" />
          <span>+12.5% from last month</span>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Featured Ebooks</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.featured}</h3>
          </div>
          <div className="p-3 bg-purple-100 rounded-lg">
            <Star className="w-6 h-6 text-purple-600" />
          </div>
        </div>
        <div className="mt-4 text-sm text-gray-600">
          <span className="text-purple-600 font-medium">{((stats.featured / stats.total) * 100 || 0).toFixed(1)}%</span> of total
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Free Ebooks</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.free}</h3>
          </div>
          <div className="p-3 bg-green-100 rounded-lg">
            <Users className="w-6 h-6 text-green-600" />
          </div>
        </div>
        <div className="mt-4 text-sm text-gray-600">
          <span className="text-green-600 font-medium">{((stats.free / stats.total) * 100 || 0).toFixed(1)}%</span> of total
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Popular Ebooks</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.popular}</h3>
          </div>
          <div className="p-3 bg-yellow-100 rounded-lg">
            <TrendingUp className="w-6 h-6 text-yellow-600" />
          </div>
        </div>
        <div className="mt-4 text-sm text-gray-600">
          <span className="text-yellow-600 font-medium">{((stats.popular / stats.total) * 100 || 0).toFixed(1)}%</span> of total
        </div>
      </div>
    </div>
  );
};

export default EbooksStats;