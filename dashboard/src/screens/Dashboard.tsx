import { useEffect, useState } from "react";
import { useTheme } from "../theme";
import { api } from "../services/api";

export function Dashboard() {
  const { palette } = useTheme();
  const [stats, setStats] = useState({
    ordersToday: 0,
    revenueToday: 0,
    activeProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    loading: true,
  });

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const ordersTodayRes = await api.get("/orders/today/count");
        const revenueTodayRes = await api.get("/orders/today/revenue");
        const activeProductsRes = await api.get("/products/active/count");
        const totalOrdersRes = await api.get("/orders/count");
        const totalRevenueRes = await api.get("/orders/revenue");

        setStats({
          ordersToday: ordersTodayRes.data.count || 0,
          revenueToday: revenueTodayRes.data.total || 0,
          activeProducts: activeProductsRes.data.count || 0,
          totalOrders: totalOrdersRes.data.count || 0,
          totalRevenue: totalRevenueRes.data.total || 0,
          loading: false,
        });
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
        setStats((prev) => ({ ...prev, loading: false }));
      }
    };

    fetchDashboardStats();
  }, []);

  if (stats.loading) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold" style={{ color: palette.text }}>
          Dashboard
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-xl shadow-sm p-6 border"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border
              }}
            >
              <div className="animate-pulse">
                <div
                  className="h-4 rounded w-24 mb-4"
                  style={{ backgroundColor: palette.mutedText }}
                ></div>
                <div
                  className="h-8 rounded w-32 mb-4"
                  style={{ backgroundColor: palette.mutedText }}
                ></div>
                <div
                  className="h-3 rounded w-40"
                  style={{ backgroundColor: palette.mutedText }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold" style={{ color: palette.text }}>
        Dashboard
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div
          className="rounded-xl shadow-sm p-6 border"
          style={{
            backgroundColor: palette.surface,
            borderColor: palette.border,
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm" style={{ color: palette.mutedText }}>
                Orders Today
              </p>
              <p
                className="text-3xl font-bold mt-2"
                style={{ color: palette.text }}
              >
                {stats.ordersToday}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-2xl">
              📦
            </div>
          </div>
          <p className="text-sm mt-4" style={{ color: palette.mutedText }}>
            Total orders: {stats.totalOrders}
          </p>
        </div>

        <div
          className="rounded-xl shadow-sm p-6 border"
          style={{
            backgroundColor: palette.surface,
            borderColor: palette.border,
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm" style={{ color: palette.mutedText }}>
                Revenue Today
              </p>
              <p
                className="text-3xl font-bold mt-2"
                style={{ color: palette.text }}
              >
                ${stats.revenueToday.toLocaleString()}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-2xl">
              💰
            </div>
          </div>
          <p className="text-sm mt-4" style={{ color: palette.mutedText }}>
            Total revenue: ${stats.totalRevenue.toLocaleString()}
          </p>
        </div>

        <div
          className="rounded-xl shadow-sm p-6 border"
          style={{
            backgroundColor: palette.surface,
            borderColor: palette.border,
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm" style={{ color: palette.mutedText }}>
                Active Products
              </p>
              <p
                className="text-3xl font-bold mt-2"
                style={{ color: palette.text }}
              >
                {stats.activeProducts}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center text-2xl">
              🏷️
            </div>
          </div>
          <p className="text-sm mt-4" style={{ color: palette.mutedText }}>
            Currently available for sale
          </p>
        </div>
      </div>
    </div>
  );
}
