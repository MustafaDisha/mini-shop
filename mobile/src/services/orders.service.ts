import { api, getAuthHeader } from "./api";

export async function createOrder(
  items: Array<{ product_id: string; quantity: number }>,
) {
  try {
    const headers = await getAuthHeader();
    console.log("CreateOrder - Headers:", headers);
    console.log("CreateOrder - Items:", items);

    const response = await api.post("/orders", { items }, { headers });
    console.log("CreateOrder - Response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error(
      "CreateOrder - Error:",
      error.response?.data || error.message,
    );
    throw error;
  }
}

export async function getMyOrders() {
  try {
    const headers = await getAuthHeader();
    console.log("GetMyOrders - Headers:", headers);

    const response = await api.get("/orders/my", { headers });
    console.log("GetMyOrders - Response:", response.data);
    return response.data ?? [];
  } catch (error: any) {
    console.error(
      "GetMyOrders - Error:",
      error.response?.data || error.message,
    );
    throw error;
  }
}
