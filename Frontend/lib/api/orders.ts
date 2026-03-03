import { API_BASE_URL } from './config';

export interface OrderCreateData {
    name: string;
    phone: string;
    email: string;
    city: string;
    packId: string;
    notes?: string;
}

export interface Order {
    id: string;
    name: string;
    phone: string;
    email: string;
    city: string;
    packId: string;
    packName: string;
    notes?: string;
    createdAt: string;
    status: string;
}

/**
 * Submit a new order
 */
export async function createOrder(data: OrderCreateData): Promise<Order> {
    const response = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        let message = 'Failed to submit order';
        try {
            const errorData = await response.json();
            message = errorData.message || message;
            if (errorData.errors) {
                // Handle FluentValidation errors if they are returned as an object
                const firstError = Object.values(errorData.errors)[0];
                if (Array.isArray(firstError)) {
                    message = firstError[0];
                }
            }
        } catch (e) {
            // If json parsing fails, use default message
        }
        throw new Error(message);
    }

    const result = await response.json();
    return result.data || result; // Backend might return { data: ... } or just the object
}

/**
 * Fetch all orders (Admin only)
 */
export async function getOrders(): Promise<Order[]> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/admin/orders`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) throw new Error('Failed to fetch orders');
    return response.json();
}

/**
 * Fetch order by ID (Admin only)
 */
export async function getOrderById(id: string): Promise<Order> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/admin/orders/${id}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) throw new Error('Failed to fetch order details');
    return response.json();
}

/**
 * Update order status (Admin only)
 */
export async function updateOrderStatus(id: string, status: string): Promise<void> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/admin/orders/${id}/status`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update order status');
    }
}
