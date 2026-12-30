
import { apiRequest } from "@/lib/api";

// ==========================================
// TYPES
// ==========================================

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type PaymentStatus =
  | "unpaid"
  | "paid"
  | "failed"
  | "refunded";

export interface OrderListing {
  _id: string;
  title: string;
  price: number;
  images?: string[];
  location?: string;
}

export interface Order {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress: string;
  createdAt: string;
  updatedAt: string;
  listing?: OrderListing;
}

export interface CreateOrderData {
  listingId: string;
  shippingAddress: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// ==========================================
// CREATE ORDER
// ==========================================

export async function createOrder(
  data: CreateOrderData
): Promise<ApiResponse<Order>> {
  return apiRequest<ApiResponse<Order>>(
    "/api/orders",
    {
      method: "POST",
      requiresAuth: true,
      body: JSON.stringify(data),
    }
  );
}

// ==========================================
// GET MY ORDERS
// ==========================================

export async function getMyOrders(): Promise<
  ApiResponse<Order[]>
> {
  return apiRequest<ApiResponse<Order[]>>(
    "/api/orders/my",
    {
      requiresAuth: true,
    }
  );
}

// ==========================================
// GET SELLER ORDERS
// ==========================================

export async function getSellerOrders(): Promise<
  ApiResponse<Order[]>
> {
  return apiRequest<ApiResponse<Order[]>>(
    "/api/orders/seller",
    {
      requiresAuth: true,
    }
  );
}

// ==========================================
// GET ALL ORDERS (ADMIN)
// ==========================================

export async function getAllOrders(): Promise<
  ApiResponse<Order[]>
> {
  return apiRequest<ApiResponse<Order[]>>(
    "/api/orders/admin",
    {
      requiresAuth: true,
    }
  );
}

// ==========================================
// UPDATE ORDER STATUS
// ==========================================

export async function updateOrderStatus(
  orderId: string,
  status: "shipped" | "delivered"
): Promise<ApiResponse<null>> {
  return apiRequest<ApiResponse<null>>(
    `/api/orders/${encodeURIComponent(orderId)}/status`,
    {
      method: "PATCH",
      requiresAuth: true,
      body: JSON.stringify({ status }),
    }
  );
}
