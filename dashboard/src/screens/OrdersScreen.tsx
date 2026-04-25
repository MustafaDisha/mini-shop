import { Page } from "../components/Page";
import { useEffect, useState } from "react";
import {
  getOrders,
  updateOrderStatus,
  type Order,
} from "../services/orders.service";
import { useTheme } from "../theme";
import { useToast } from "../components/ToastContainer";

function SkeletonRow({ palette }: { palette: any }) {
  return (
    <tr
      className="border-b animate-pulse"
      style={{ borderColor: palette.border }}
    >
      <td className="px-4 py-3">
        <div
          className="h-4 w-24 rounded"
          style={{ backgroundColor: palette.surface || "#E2E8F0" }}
        />
      </td>
      <td className="px-4 py-3">
        <div
          className="h-4 w-32 rounded"
          style={{ backgroundColor: palette.surface || "#E2E8F0" }}
        />
      </td>
      <td className="px-4 py-3">
        <div
          className="h-4 w-28 rounded"
          style={{ backgroundColor: palette.surface || "#E2E8F0" }}
        />
      </td>
      <td className="px-4 py-3">
        <div
          className="h-4 w-16 rounded"
          style={{ backgroundColor: palette.surface || "#E2E8F0" }}
        />
      </td>
      <td className="px-4 py-3">
        <div
          className="h-6 w-20 rounded-full"
          style={{ backgroundColor: palette.surface || "#E2E8F0" }}
        />
      </td>
      <td className="px-4 py-3">
        <div className="flex gap-2">
          <div
            className="w-20 h-8 rounded"
            style={{ backgroundColor: palette.surface || "#E2E8F0" }}
          />
          <div
            className="w-24 h-8 rounded"
            style={{ backgroundColor: palette.surface || "#E2E8F0" }}
          />
        </div>
      </td>
    </tr>
  );
}

export function OrdersScreen() {
  const { palette } = useTheme();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const { showToast } = useToast();

  const loadOrders = async (resetPage = true) => {
    try {
      setLoading(true);
      const currentPage = resetPage ? 1 : page;
      const status = statusFilter === "all" ? undefined : statusFilter;

      const data = await getOrders({
        page: currentPage,
        limit: 20,
        status,
      });

      if (resetPage) {
        setOrders(data);
        setPage(2);
      } else {
        setOrders((prev) => [...prev, ...data]);
        setPage(currentPage + 1);
      }
      setHasMore(data.length === 20);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to fetch orders";
      showToast(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (
    orderId: string,
    newStatus: Order["status"],
  ) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      await loadOrders(true);
      showToast("Order status updated successfully!", "success");
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to update status";
      showToast(errorMessage, "error");
    }
  };

  useEffect(() => {
    loadOrders(true);
  }, [statusFilter]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredOrders(orders);
    } else {
      const filtered = orders.filter((order) =>
        order.id.toLowerCase().includes(searchTerm.toLowerCase()),
      );
      setFilteredOrders(filtered);
    }
  }, [searchTerm, orders]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-green-600 bg-green-100";
      case "processing":
        return "text-yellow-600 bg-yellow-100";
      case "pending":
        return "text-blue-600 bg-blue-100";
      case "cancelled":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const displayedOrders = searchTerm.trim() ? filteredOrders : orders;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h2 className="text-2xl font-bold" style={{ color: palette.text }}>
          Orders
        </h2>

        <div className="flex gap-3 items-center">
          <div className="relative">
            <input
              type="text"
              placeholder="Search by order ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="rounded-lg border pl-4 pr-4 py-2 w-64 focus:outline-none focus:ring-2"
              style={{
                borderColor: palette.border,
                backgroundColor: palette.surface,
                color: palette.text,
              }}
            />
          </div>

          <select
            className="rounded-lg border px-3 py-2"
            style={{
              borderColor: palette.border,
              backgroundColor: palette.surface,
              color: palette.text,
            }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Orders</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {searchTerm.trim() && (
        <div className="text-sm" style={{ color: palette.mutedText }}>
          Found {filteredOrders.length} order(s) matching "{searchTerm}"
          <button
            onClick={() => setSearchTerm("")}
            className="ml-2 underline hover:no-underline"
            style={{ color: palette.primary }}
          >
            Clear
          </button>
        </div>
      )}

      <Page>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b" style={{ borderColor: palette.border }}>
              <tr>
                <th
                  className="text-left px-4 py-3 text-sm font-semibold"
                  style={{ color: palette.text }}
                >
                  Order ID
                </th>
                <th
                  className="text-left px-4 py-3 text-sm font-semibold"
                  style={{ color: palette.text }}
                >
                  Customer
                </th>
                <th
                  className="text-left px-4 py-3 text-sm font-semibold"
                  style={{ color: palette.text }}
                >
                  Date
                </th>
                <th
                  className="text-left px-4 py-3 text-sm font-semibold"
                  style={{ color: palette.text }}
                >
                  Total
                </th>
                <th
                  className="text-left px-4 py-3 text-sm font-semibold"
                  style={{ color: palette.text }}
                >
                  Status
                </th>
                <th
                  className="text-left px-4 py-3 text-sm font-semibold"
                  style={{ color: palette.text }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <>
                  <SkeletonRow palette={palette} />
                  <SkeletonRow palette={palette} />
                  <SkeletonRow palette={palette} />
                  <SkeletonRow palette={palette} />
                  <SkeletonRow palette={palette} />
                </>
              ) : displayedOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center py-8"
                    style={{ color: palette.mutedText }}
                  >
                    {searchTerm.trim()
                      ? "No orders match your search"
                      : "No orders found"}
                  </td>
                </tr>
              ) : (
                displayedOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b hover:bg-opacity-50"
                    style={{ borderColor: palette.border }}
                  >
                    <td
                      className="px-4 py-3 text-sm font-mono"
                      style={{ color: palette.text }}
                    >
                      #{order.id.slice(0, 8)}
                    </td>
                    <td
                      className="px-4 py-3 text-sm"
                      style={{ color: palette.text }}
                    >
                      {order.profiles?.name || "Customer"}
                    </td>
                    <td
                      className="px-4 py-3 text-sm"
                      style={{ color: palette.mutedText }}
                    >
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td
                      className="px-4 py-3 text-sm font-medium"
                      style={{ color: palette.text }}
                    >
                      ${Number(order.total_amount).toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="px-3 py-1 rounded-lg text-sm transition-colors"
                          style={{
                            backgroundColor: palette.primary,
                            color: palette.primaryText,
                          }}
                        >
                          View Details
                        </button>
                        <select
                          className="rounded-lg border px-2 py-1 text-sm"
                          style={{
                            borderColor: palette.border,
                            backgroundColor: palette.surface,
                            color: palette.text,
                          }}
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(
                              order.id,
                              e.target.value as Order["status"],
                            )
                          }
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {hasMore && orders.length > 0 && !searchTerm.trim() && !loading && (
          <div className="flex justify-center mt-4">
            <button
              onClick={() => loadOrders(false)}
              disabled={loading}
              className="px-4 py-2 rounded-lg text-sm transition-colors"
              style={{
                backgroundColor: palette.primary,
                color: palette.primaryText,
              }}
            >
              Load More
            </button>
          </div>
        )}
      </Page>

      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div
            className="rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            style={{ backgroundColor: palette.surface }}
          >
            <div
              className="sticky top-0 border-b px-6 py-4 flex justify-between items-center"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
              }}
            >
              <h3 className="text-xl font-bold" style={{ color: palette.text }}>
                Order Details
              </h3>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-2xl hover:text-gray-500"
                style={{ color: palette.mutedText }}
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm" style={{ color: palette.mutedText }}>
                    Order ID
                  </p>
                  <p className="font-mono" style={{ color: palette.text }}>
                    {selectedOrder.id}
                  </p>
                </div>
                <div>
                  <p className="text-sm" style={{ color: palette.mutedText }}>
                    Customer
                  </p>
                  <p style={{ color: palette.text }}>
                    {selectedOrder.profiles?.name || "Customer"}
                  </p>
                </div>
                <div>
                  <p className="text-sm" style={{ color: palette.mutedText }}>
                    Date
                  </p>
                  <p style={{ color: palette.text }}>
                    {new Date(selectedOrder.created_at).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm" style={{ color: palette.mutedText }}>
                    Status
                  </p>
                  <select
                    className="rounded-lg border px-2 py-1"
                    style={{
                      borderColor: palette.border,
                      backgroundColor: palette.surface,
                      color: palette.text,
                    }}
                    value={selectedOrder.status}
                    onChange={async (e) => {
                      await handleStatusChange(
                        selectedOrder.id,
                        e.target.value as Order["status"],
                      );
                      setSelectedOrder(null);
                    }}
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {selectedOrder.order_items &&
                selectedOrder.order_items.length > 0 && (
                  <div>
                    <h4
                      className="font-semibold mb-2"
                      style={{ color: palette.text }}
                    >
                      Items
                    </h4>
                    <div className="space-y-2">
                      {selectedOrder.order_items.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex justify-between items-center p-2 rounded-lg"
                          style={{ backgroundColor: palette.background }}
                        >
                          <div>
                            <p
                              className="font-medium"
                              style={{ color: palette.text }}
                            >
                              {item.products?.name || "Unknown Product"}
                            </p>
                            <p
                              className="text-sm"
                              style={{ color: palette.mutedText }}
                            >
                              Qty: {item.quantity} × $
                              {Number(item.unit_price).toFixed(2)}
                            </p>
                          </div>
                          <p
                            className="font-semibold"
                            style={{ color: palette.text }}
                          >
                            ${(item.quantity * item.unit_price).toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              <div
                className="border-t pt-4 flex justify-between items-center"
                style={{ borderColor: palette.border }}
              >
                <p
                  className="text-lg font-bold"
                  style={{ color: palette.text }}
                >
                  Total
                </p>
                <p
                  className="text-2xl font-bold"
                  style={{ color: palette.primary }}
                >
                  ${Number(selectedOrder.total_amount).toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
