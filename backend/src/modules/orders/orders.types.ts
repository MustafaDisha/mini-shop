export type OrderStatus = "pending" | "processing" | "completed" | "cancelled";

export interface OrderItem {
  product_id: string;
  quantity: number;
}

export interface Order {
  id: string;
  user_id: string;
  status: OrderStatus;
  total_amount: number;
  created_at: string;
  order_items?: {
    quantity: number;
    unit_price: number;
    products: {
      name: string;
      image_url: string;
    };
  }[];
  profiles?: {
    name: string;
  };
}

export interface CreateOrderRequest {
  items: OrderItem[];
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
}

export interface OrdersQuery {
  page: number;
  limit: number;
}
