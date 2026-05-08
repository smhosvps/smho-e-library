import { useGetDashboardStatsQuery } from '@/redux/features/inventoryApi/inventoryApi';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    BarChart,
    Bar,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, AlertCircle, TrendingUp, BookOpen, Users, DollarSign } from 'lucide-react';

export default function DashboardStats() {
    const { data, isLoading, error } = useGetDashboardStatsQuery({});

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 text-yellow-500 animate-spin mx-auto mb-4" />
                    <p className="text-gray-400">Loading dashboard data...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center p-4">
                <Card className="max-w-md bg-[#13242e] border-gray-700">
                    <CardContent className="pt-6 text-center">
                        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-white mb-2">Failed to Load Dashboard</h3>
                        <p className="text-gray-400 mb-6">Please try again later.</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const stats = data?.data;

    // Helper to format currency
    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(value);
    };

    return (
        <div className="min-h-screen bg-[#1b2e39] py-6 px-4 lg:px-6">
            <div className="">
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-2xl md:text-3xl font-bold text-yellow-400">Admin Dashboard</h1>
                    <p className="text-gray-400">Overview of sales, users, and performance</p>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    <KpiCard
                        title="Total eBooks Sold"
                        value={stats?.totalEbooksSold?.toLocaleString() || '0'}
                        icon={<BookOpen className="w-6 h-6 text-yellow-400" />}
                    />
                    <KpiCard
                        title="Total Inventory Sold"
                        value={stats?.totalSoldInventory?.toLocaleString() || '0'}
                        icon={<TrendingUp className="w-6 h-6 text-yellow-400" />}
                    />
                    <KpiCard
                        title="Total Users"
                        value={stats?.totalUsers?.toLocaleString() || '0'}
                        icon={<Users className="w-6 h-6 text-yellow-400" />}
                    />
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    <ChartCard title="Monthly eBook Sales (₦)">
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={stats?.monthlyEbookSales || []}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                <XAxis dataKey="month" stroke="#9ca3af" />
                                <YAxis stroke="#9ca3af" tickFormatter={(value) => `₦${(value / 1000).toFixed(0)}k`} />
                                <Tooltip
                                    formatter={(value: number) => [`₦${value.toLocaleString()}`, 'Sales']}
                                    contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#f3f4f6' }}
                                />
                                <Legend wrapperStyle={{ color: '#f3f4f6' }} />
                                <Line type="monotone" dataKey="sales" stroke="#fbbf24" name="Sales (₦)" strokeWidth={2} dot={{ fill: '#fbbf24' }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </ChartCard>

                    <ChartCard title="Monthly Inventory Sales (₦)">
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={stats?.monthlyInventorySales || []}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                <XAxis dataKey="month" stroke="#9ca3af" />
                                <YAxis stroke="#9ca3af" tickFormatter={(value) => `₦${(value / 1000).toFixed(0)}k`} />
                                <Tooltip
                                    formatter={(value: number) => [`₦${value.toLocaleString()}`, 'Sales']}
                                    contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#f3f4f6' }}
                                />
                                <Legend wrapperStyle={{ color: '#f3f4f6' }} />
                                <Bar dataKey="sales" fill="#fbbf24" name="Sales (₦)" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartCard>
                </div>

                {/* Best Selling & Top Buyers */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <DataTableCard title="Best-Selling eBooks" columns={['Title', 'Author', 'Sold', 'Revenue']}>
                        {stats?.bestSellingEbooks?.map((book:any, idx:any) => (
                            <TableRow key={idx} className="hover:bg-white/5 !rounded-[10px]">
                                <TableCell className="font-medium text-white">{book.title}</TableCell>
                                <TableCell className="text-gray-300">{book.author}</TableCell>
                                <TableCell>
                                    <Badge className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20">
                                        {book.totalSold}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-white">{formatCurrency(book.revenue)}</TableCell>
                            </TableRow>
                        ))}
                    </DataTableCard>

                    <DataTableCard title="Top Buyers of eBooks" columns={['Name', 'Email', 'Total Spent', 'Orders']}>
                        {stats?.topBuyers?.map((buyer:any, idx:any) => (
                            <TableRow key={idx} className="hover:bg-white/5">
                                <TableCell className="font-medium text-white">{buyer.name}</TableCell>
                                <TableCell className="text-gray-300">{buyer.email}</TableCell>
                                <TableCell className="text-yellow-400 font-semibold">
                                    {formatCurrency(buyer.totalSpent)}
                                </TableCell>
                                <TableCell>
                                    <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20">
                                        {buyer.totalOrders}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </DataTableCard>
                </div>
            </div>
        </div>
    );
}

// Helper components
const KpiCard = ({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) => (
    <Card className="bg-[#13242e] border-gray-700 rounded-2xl">
        <CardContent className="p-6">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-gray-400 text-sm">{title}</p>
                    <p className="text-3xl font-bold text-white mt-2">{value}</p>
                </div>
                <div className="p-3 bg-yellow-500/10 rounded-full">{icon}</div>
            </div>
        </CardContent>
    </Card>
);

const ChartCard = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <Card className="bg-[#13242e] border-gray-700 ounded-2xl">
        <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-yellow-400" />
                {title}
            </CardTitle>
        </CardHeader>
        <CardContent>{children}</CardContent>
    </Card>
);

const DataTableCard = ({ title, columns, children }: { title: string; columns: string[]; children: React.ReactNode }) => (
    <Card className="bg-[#13242e] border-gray-700">
        <CardHeader>
            <CardTitle className="text-white">{title}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
            <div className="overflow-x-auto">
                <Table>
                    <TableHeader className="bg-gray-800/50">
                        <TableRow className="border-gray-700">
                            {columns.map(col => (
                                <TableHead key={col} className="text-gray-400 font-medium">{col}</TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-gray-700">
                        {children}
                    </TableBody>
                </Table>
            </div>
        </CardContent>
    </Card>
);