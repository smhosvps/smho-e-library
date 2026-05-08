import AddInventoryModal from '@/components/inventory/AddInventoryModal';
import EditInventoryModal from '@/components/inventory/EditInventoryModal';
import InventoryTable from '@/components/inventory/InventoryTable';
import { SalesReportModal } from '@/components/inventory/SalesReportModal';
import {
  InventoryItem,
  useGetAllInventoryQuery,
  useGetSoldHistoryQuery,
  useGetSoldSummaryQuery,
} from '@/redux/features/inventoryApi/inventoryApi';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Package, Box, ShoppingCart, AlertTriangle, Plus, BarChart3 } from 'lucide-react';

export default function InventoryPage() {
  const { data: inventory = [], isLoading, error, refetch } = useGetAllInventoryQuery();
  const { data: soldHistory = [], refetch: refetchSold } = useGetSoldHistoryQuery();
  const { data: soldSummary = [], refetch: refetchSummary } = useGetSoldSummaryQuery();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [isSalesReportOpen, setIsSalesReportOpen] = useState(false);

  // Statistics
  const totalItems = inventory.length;
  const totalCount = inventory.reduce((sum, item) => sum + item.count, 0);
  const lowStockItems = inventory.filter((item) => item.count < 5).length;
  const outOfStockItems = inventory.filter((item) => item.count === 0).length;

  const handleRefetch = () => {
    refetch();
    refetchSold();
    refetchSummary();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
        <Card className="bg-[#13242e] border-gray-700 max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">Error Loading Inventory</h3>
            <Button onClick={() => refetch()} className="bg-yellow-500 text-gray-900 rounded-full">
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1b2e39] py-8 px-4 lg:px-6">
      <div className="">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-yellow-400">Inventory Management</h1>
            <p className="text-gray-400 mt-1">Track and manage all physical and digital products</p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              onClick={() => setIsSalesReportOpen(true)}
              variant="outline"
              className="border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 rounded-full"
            >
              <BarChart3 className="w-5 h-5 mr-2" />
              Sales Report
            </Button>
            <Button
              onClick={() => setIsAddModalOpen(true)}
              className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Product
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard title="Total Items" value={totalItems} icon={<Package className="w-6 h-6" />} />
          <StatCard title="Total Count" value={totalCount} icon={<Box className="w-6 h-6" />} />
          <StatCard
            title="Low Stock (<5)"
            value={lowStockItems}
            icon={<AlertTriangle className="w-6 h-6" />}
            valueClassName="text-orange-400"
          />
          <StatCard
            title="Out of Stock"
            value={outOfStockItems}
            icon={<ShoppingCart className="w-6 h-6" />}
            valueClassName="text-red-400"
          />
        </div>

        {/* Inventory Table */}
        <div className="mb-10">
          <h2 className="text-xl font-semibold text-white mb-4">All Inventory</h2>
          <InventoryTable items={inventory} onEdit={setEditingItem} refetch={handleRefetch} />
        </div>
      </div>

      {/* Modals */}
      <AddInventoryModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} refetch={handleRefetch} />
      <EditInventoryModal
        isOpen={!!editingItem}
        onClose={() => setEditingItem(null)}
        item={editingItem}
        refetch={handleRefetch}
      />
      <SalesReportModal
        isOpen={isSalesReportOpen}
        onClose={() => setIsSalesReportOpen(false)}
        soldHistory={soldHistory}
        soldSummary={soldSummary}
        onRefresh={handleRefetch}
        isLoading={isLoading}
      />
    </div>
  );
}

// Helper component for stat cards
const StatCard = ({
  title,
  value,
  icon,
  valueClassName = "text-white",
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  valueClassName?: string;
}) => (
  <Card className="bg-[#13242e] border-gray-700 rounded-[10px]">
    <CardContent className="pt-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400">{title}</p>
          <p className={`text-2xl font-bold mt-1 ${valueClassName}`}>{value}</p>
        </div>
        <div className="p-2 bg-yellow-500/10 rounded-lg">{icon}</div>
      </div>
    </CardContent>
  </Card>
);