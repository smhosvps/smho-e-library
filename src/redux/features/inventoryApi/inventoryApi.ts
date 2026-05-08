import { api } from "@/redux/api/apiSlice";

export interface InventoryItem {
  _id: string;
  type: 'mp3' | 'books' | 'banner' | 'sticker';
  title: string;
  category: string;
  price: number;          // new
  count: number;
  author?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SoldItem {
  _id: string;
  productId: string;
  productTitle: string;
  quantity: number;
  price: number;          // new
  soldAt: string;
}

export interface CreateInventoryData {
  type: string;
  title: string;
  category: string;
  count: number;
  author?: string;
}

export interface UpdateInventoryData {
  type: string;
  title: string;
  category: string;
  count: number;
  author?: string;
}

export interface SoldItem {
  _id: string;
  productId: string;
  productTitle: string;
  quantity: number;
  priceAtSale: number;
  totalValue: number;
  soldAt: string;
}

export interface SoldSummary {
  _id: string;
  productTitle: string;
  totalQuantity: number;
  totalValue: number;
}


export const inventoryApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAllInventory: builder.query<InventoryItem[], void>({
      query: () => 'get-all-inventory',
    }),
    getSoldHistory: builder.query<SoldItem[], void>({
      query: () => 'inventory/sold/history',
    }),
    createInventory: builder.mutation<InventoryItem, CreateInventoryData>({
      query: (data) => ({
        url: 'create-inventory',
        method: 'POST',
        body: data,
      }),
    }),
    updateInventory: builder.mutation<InventoryItem, { id: string; data: UpdateInventoryData }>({
      query: ({ id, data }) => ({
        url: `update-inventory/${id}`,
        method: 'PUT',
        body: data,
      }),
    }),
    deleteInventory: builder.mutation<void, string>({
      query: (id) => ({
        url: `delete-inventory/${id}`,
        method: 'DELETE',
      }),
    }),
    reduceInventory: builder.mutation<InventoryItem, { id: string; quantity: number }>({
      query: ({ id, quantity }) => ({
        url: `inventory/${id}/reduce`,
        method: 'POST',
        body: { quantity },
      }),
    }),
    markAsSold: builder.mutation<{ item: InventoryItem; soldRecord: SoldItem }, { id: string; quantity: number }>({
      query: ({ id, quantity }) => ({
        url: `inventory/${id}/sold`,
        method: 'POST',
        body: { quantity },
      }),
    }),
    markAsDamaged: builder.mutation<InventoryItem, { id: string; quantity: number }>({
      query: ({ id, quantity }) => ({
        url: `inventory/${id}/damaged`,
        method: 'POST',
        body: { quantity },
      }),
    }),
    getSoldSummary: builder.query<SoldSummary[], void>({
      query: () => 'inventory/sold/summary',
    }),
      getDashboardStats: builder.query({
      query: () => 'inventory-stats',
    }),
  }),
});

export const {
  useGetAllInventoryQuery,
  useGetSoldHistoryQuery,
  useCreateInventoryMutation,
  useUpdateInventoryMutation,
  useDeleteInventoryMutation,
  useReduceInventoryMutation,
  useMarkAsSoldMutation,
  useMarkAsDamagedMutation,
  useGetSoldSummaryQuery,
  useGetDashboardStatsQuery 
} = inventoryApi;