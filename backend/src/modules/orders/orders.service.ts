import { admin } from "../../config/supabase.js";
import { httpError } from "../../utils/errors.js";
import { getAuthedUser } from "../auth/auth.service.js";
import type {
  Order,
  CreateOrderRequest,
  UpdateOrderStatusRequest,
  OrdersQuery,
} from "./orders.types.js";

export async function createOrder(
  userId: string,
  body: CreateOrderRequest,
): Promise<Order> {
  const ids = body.items.map((i) => i.product_id);
  const { data: products, error: productsError } = await admin
    .from("products")
    .select("id,price")
    .in("id", ids);
  if (productsError) throw httpError(400, productsError.message, "BadRequest");
  const priceMap = new Map(products?.map((p) => [p.id, p.price]) ?? []);
  const total = body.items.reduce(
    (sum, i) => sum + (priceMap.get(i.product_id) ?? 0) * i.quantity,
    0,
  );
  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({ user_id: userId, status: "pending", total_amount: total })
    .select()
    .single();
  if (orderError) throw httpError(400, orderError.message, "BadRequest");
  const orderItems = body.items.map((i) => ({
    order_id: order.id,
    product_id: i.product_id,
    quantity: i.quantity,
    unit_price: priceMap.get(i.product_id) ?? 0,
  }));
  const { error: itemError } = await admin
    .from("order_items")
    .insert(orderItems);
  if (itemError) throw httpError(400, itemError.message, "BadRequest");
  return order;
}

export async function getMyOrders(userId: string): Promise<Order[]> {
  const { data, error } = await admin
    .from("orders")
    .select("*,order_items(quantity,unit_price,products(name,image_url))")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw httpError(400, error.message, "BadRequest");
  return data || [];
}

export async function getOrders(query: OrdersQuery): Promise<Order[]> {
  const from = (query.page - 1) * query.limit;
  const to = from + query.limit - 1;

  const { data, error } = await admin
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) throw httpError(400, error.message, "BadRequest");

  return data || [];
}

export async function updateOrderStatus(
  orderId: string,
  status: UpdateOrderStatusRequest["status"],
): Promise<Order> {
  const { data, error } = await admin
    .from("orders")
    .update({ status })
    .eq("id", orderId)
    .select()
    .single();
  if (error) throw httpError(400, error.message, "BadRequest");
  return data;
}

export async function getOrdersTodayCount(): Promise<{ count: number }> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const { count, error } = await admin
    .from("orders")
    .select("*", { count: "exact", head: true })
    .gte("created_at", today.toISOString())
    .lt("created_at", tomorrow.toISOString());

  if (error) throw httpError(400, error.message, "BadRequest");
  return { count: count || 0 };
}

export async function getOrdersTodayRevenue(): Promise<{ total: number }> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const { data, error } = await admin
    .from("orders")
    .select("total_amount")
    .gte("created_at", today.toISOString())
    .lt("created_at", tomorrow.toISOString());

  if (error) throw httpError(400, error.message, "BadRequest");
  const total =
    data?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0;
  return { total };
}

export async function getOrdersCount(): Promise<{ count: number }> {
  const { count, error } = await admin
    .from("orders")
    .select("*", { count: "exact", head: true });

  if (error) throw httpError(400, error.message, "BadRequest");
  return { count: count || 0 };
}

export async function getOrdersRevenue(): Promise<{ total: number }> {
  const { data, error } = await admin.from("orders").select("total_amount");

  if (error) throw httpError(400, error.message, "BadRequest");
  const total =
    data?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0;
  return { total };
}
