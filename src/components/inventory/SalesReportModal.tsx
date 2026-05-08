import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { RefreshCw, TrendingUp, History } from 'lucide-react';

interface SalesReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  soldHistory: any[];
  soldSummary: any[];
  onRefresh?: () => void;
  isLoading?: boolean;
}

export function SalesReportModal({
  isOpen,
  onClose,
  soldHistory,
  soldSummary,
  onRefresh,
  isLoading,
}: SalesReportModalProps) {
  const [activeTab, setActiveTab] = useState<'history' | 'summary'>('history');

  const grandTotal = soldSummary.reduce((sum: number, item: any) => sum + (item.totalValue || 0), 0);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#1b2e39] border-gray-700 text-white sm:max-w-4xl max-h-[90vh] overflow-y-auto !rounded-xl">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-2xl text-yellow-400">Sales Report</DialogTitle>
              <DialogDescription className="text-gray-400">
                View detailed sales history and revenue summary
              </DialogDescription>
            </div>
            {onRefresh && (
              <Button
                variant="outline"
                size="icon"
                onClick={onRefresh}
                disabled={isLoading}
                className="border-gray-700 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10 rounded-full"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </Button>
            )}
          </div>
        </DialogHeader>

        <Tabs defaultValue="history" value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-[#13242e] border border-gray-700 rounded-xl p-1">
            <TabsTrigger
              value="history"
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-gray-900 rounded-lg"
            >
              <History className="w-4 h-4 mr-2" />
              Sold History
            </TabsTrigger>
            <TabsTrigger
              value="summary"
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-gray-900 rounded-lg"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Sales Summary
            </TabsTrigger>
          </TabsList>

          {/* Sold History Tab */}
          <TabsContent value="history" className="mt-4 space-y-4">
            <div className="rounded-xl border border-gray-700 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-700 bg-gray-800/50 hover:bg-transparent">
                    <TableHead className="text-gray-400">Product</TableHead>
                    <TableHead className="text-gray-400">Quantity</TableHead>
                    <TableHead className="text-gray-400">Sold Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {soldHistory.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8 text-gray-400">
                        No sales recorded yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    soldHistory.map((sale: any) => (
                      <TableRow key={sale._id} className="border-gray-700 hover:bg-white/5">
                        <TableCell className="text-white">{sale.productTitle}</TableCell>
                        <TableCell className="text-gray-300">{sale.quantity}</TableCell>
                        <TableCell className="text-gray-300">
                          {new Date(sale.soldAt).toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* Sales Summary Tab */}
          <TabsContent value="summary" className="mt-4 space-y-4">
            <div className="rounded-xl border border-gray-700 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-700 bg-gray-800/50 hover:bg-transparent">
                    <TableHead className="text-gray-400">Product</TableHead>
                    <TableHead className="text-gray-400 text-right">Total Quantity Sold</TableHead>
                    <TableHead className="text-gray-400 text-right">Total Value (₦)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {soldSummary.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8 text-gray-400">
                        No sales summary available
                      </TableCell>
                    </TableRow>
                  ) : (
                    soldSummary.map((item: any) => (
                      <TableRow key={item._id} className="border-gray-700 hover:bg-white/5">
                        <TableCell className="text-white font-medium">{item.productTitle}</TableCell>
                        <TableCell className="text-gray-300 text-right">{item.totalQuantity}</TableCell>
                        <TableCell className="text-gray-300 text-right">₦{item.totalValue.toLocaleString()}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
                {soldSummary.length > 0 && (
                  <tfoot>
                    <TableRow className="border-t border-gray-700 bg-gray-800/30">
                      <TableCell colSpan={2} className="text-right font-semibold text-white">Grand Total</TableCell>
                      <TableCell className="text-right font-bold text-yellow-400 text-lg">
                        ₦{grandTotal.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  </tfoot>
                )}
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}