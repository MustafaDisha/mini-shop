import { api, getAuthHeader } from "./api";

export type Order = {
  id: string;
  status: "pending" | "processing" | "completed" | "cancelled";
  total_amount: number;
  created_at: string;
  user_id: string;
  profiles?: {
    name: string;
  };
  order_items?: Array<{
    quantity: number;
    unit_price: number;
    products: {
      name: string;
      image_url: string;
    };
  }>;
};

export async function getOrders(params?: {
  page?: number;
  limit?: number;
  status?: string;
}) {
  const headers = await getAuthHeader();
  const response = await api.get("/orders", {
    headers,
    params: {
      page: params?.page || 1,
      limit: Math.min(params?.limit || 50, 50),
      status: params?.status,
    },
  });
  return (response.data ?? []) as Order[];
}

export async function getOrderById(orderId: string) {
  const headers = await getAuthHeader();
  const response = await api.get(`/orders/${orderId}`, { headers });
  return response.data as Order;
}

export async function updateOrderStatus(
  orderId: string,
  status: Order["status"],
) {
  const headers = getAuthHeader();
  const response = await api.patch(
    `/orders/${orderId}/status`,
    { status },
    { headers },
  );
  return response.data as Order;
}

export async function getOrdersCount() {
  const headers = getAuthHeader();
  const response = await api.get("/orders/count", { headers });
  return response.data as { count: number };
}

export async function getOrdersRevenue() {
  const headers = getAuthHeader();
  const response = await api.get("/orders/revenue", { headers });
  return response.data as { total: number };
}
