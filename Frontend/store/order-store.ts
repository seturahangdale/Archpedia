import { create } from 'zustand';
import * as ordersApi from '@/lib/api/orders';
import { Order, OrderCreateData } from '@/lib/api/orders';
import toast from 'react-hot-toast';

interface OrderState {
    orders: Order[];
    loading: boolean;
    error: string | null;

    // Actions
    fetchOrders: () => Promise<void>;
    submitOrder: (data: OrderCreateData) => Promise<Order>;
    updateStatus: (id: string, status: string) => Promise<void>;
    getOrderById: (id: string) => Order | undefined;
}

export const useOrderStore = create<OrderState>((set, get) => ({
    orders: [],
    loading: false,
    error: null,

    fetchOrders: async () => {
        set({ loading: true, error: null });
        try {
            const orders = await ordersApi.getOrders();
            set({ orders, loading: false });
        } catch (error) {
            set({ error: (error as Error).message, loading: false });
        }
    },

    submitOrder: async (data: OrderCreateData) => {
        set({ loading: true, error: null });
        try {
            const newOrder = await ordersApi.createOrder(data);
            set((state) => ({
                orders: [newOrder, ...state.orders],
                loading: false
            }));
            toast.success('Order placed successfully!'); // Note: checkout-form also has a toast, but this covers other potential paths
            return newOrder;
        } catch (error) {
            const message = (error as Error).message;
            set({ error: message, loading: false });
            toast.error(`Order failed: ${message}`);
            throw error;
        }
    },

    updateStatus: async (id: string, status: string) => {
        set({ loading: true, error: null });
        try {
            await ordersApi.updateOrderStatus(id, status);
            set((state) => ({
                orders: state.orders.map(o => o.id === id ? { ...o, status } : o),
                loading: false
            }));
            toast.success(`Order status updated to ${status}`);
        } catch (error) {
            const message = (error as Error).message;
            set({ error: message, loading: false });
            toast.error('Failed to update order status');
            throw error;
        }
    },

    getOrderById: (id: string) => {
        return get().orders.find(o => o.id === id);
    }
}));
