import { useState, useCallback } from "react";
import { Text, View, RefreshControl, FlatList, TouchableOpacity, Alert } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Screen } from "../components/Screen";
import { useTheme } from "../theme";
import { getMyOrders } from "../services/orders.service";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faExclamationTriangle, faBoxOpen } from "@fortawesome/free-solid-svg-icons";

function OrderSkeleton({ palette }: { palette: any }) {
  return (
    <View
      style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      className="mb-3 rounded-2xl border p-4"
    >
      <View
        style={{ backgroundColor: palette.skeleton || "#E2E8F0" }}
        className="h-3 w-32 rounded mb-2"
      />

      <View className="flex-row justify-between items-center mb-2">
        <View
          style={{ backgroundColor: palette.skeleton || "#E2E8F0" }}
          className="h-4 w-24 rounded"
        />
        <View
          style={{ backgroundColor: palette.skeleton || "#E2E8F0" }}
          className="h-3 w-16 rounded"
        />
      </View>

      <View className="flex-row justify-between items-center mt-2">
        <View
          style={{ backgroundColor: palette.skeleton || "#E2E8F0" }}
          className="h-6 w-20 rounded"
        />
        <View
          style={{ backgroundColor: palette.skeleton || "#E2E8F0" }}
          className="h-6 w-16 rounded-full"
        />
      </View>

      <View className="items-center mt-2">
        <View
          style={{ backgroundColor: palette.skeleton || "#E2E8F0" }}
          className="h-3 w-32 rounded"
        />
      </View>
    </View>
  );
}

function ErrorState({ error, onRetry }: { error: string; onRetry: () => void }) {
  const { palette } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 60, paddingHorizontal: 32 }}>
      <FontAwesomeIcon icon={faExclamationTriangle} size={48} color={palette.danger} />
      <Text style={{ color: palette.danger, fontSize: 20, fontWeight: "700", marginTop: 16, textAlign: "center" }}>
        Failed to load orders
      </Text>
      <Text style={{ color: palette.mutedText, fontSize: 14, marginTop: 8, textAlign: "center" }}>
        {error}
      </Text>
      <TouchableOpacity
        onPress={onRetry}
        style={{
          backgroundColor: palette.primary,
          paddingHorizontal: 24,
          paddingVertical: 12,
          borderRadius: 12,
          marginTop: 24,
        }}
      >
        <Text style={{ color: palette.primaryText, fontWeight: "600" }}>
          Try Again
        </Text>
      </TouchableOpacity>
    </View>
  );
}

function EmptyState() {
  const { palette } = useTheme();
  return (
    <View className="py-10 items-center">
      <FontAwesomeIcon icon={faBoxOpen} size={48} color={palette.mutedText} />
      <Text style={{ color: palette.mutedText, textAlign: "center", marginTop: 12 }}>
        No orders yet.
      </Text>
    </View>
  );
}

export function OrdersScreen() {
  const { palette } = useTheme();
  const [orders, setOrders] = useState<Array<{
    id: string;
    status: string;
    total_amount?: number;
    created_at?: string;
    order_items?: Array<{
      quantity: number;
      unit_price: number;
      products: {
        name: string;
        image_url: string;
      }
    }>
  }>>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>({});

  const toggleExpand = (orderId: string) => {
    setExpandedOrders(prev => ({
      ...prev,
      [orderId]: !prev[orderId]
    }));
  };

  const fetchOrders = async (showAlert = false) => {
    try {
      const rows = await getMyOrders();
      setOrders(
        (rows ?? []).map((order: any) => ({
          id: order.id,
          status: order.status,
          total_amount: order.total_amount,
          created_at: order.created_at,
          order_items: order.order_items || []
        }))
      );
      setError(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setError(errorMessage);

      if (showAlert) {
        Alert.alert("Failed to load orders", errorMessage);
      }
    }
  };

  const loadOrders = async () => {
    setLoading(true);
    setError(null);
    await fetchOrders(true);
    setLoading(false);
  };

  const refreshOrders = async () => {
    setRefreshing(true);
    setError(null);
    await fetchOrders(false);
    setRefreshing(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [])
  );

  const statusColor = (status: string) => {
    if (status === "completed") return palette.success;
    if (status === "processing") return palette.warning;
    if (status === "pending") return palette.warning;
    if (status === "cancelled") return palette.danger;
    return palette.mutedText;
  };

  const getStatusBgColor = (status: string) => {
    if (status === "completed") return "#10B98120";
    if (status === "processing") return "#F59E0B20";
    if (status === "pending") return "#F59E0B20";
    if (status === "cancelled") return "#EF444420";
    return palette.surface;
  };

  const renderOrderItem = ({ item: order }: { item: any }) => {
    const isExpanded = expandedOrders[order.id];
    const itemCount = order.order_items?.length || 0;

    return (
      <View
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
        className="mb-3 rounded-2xl border overflow-hidden"
      >
        <TouchableOpacity
          onPress={() => toggleExpand(order.id)}
          activeOpacity={0.7}
          className="p-4"
        >
          {!!order.created_at && (
            <Text style={{ color: palette.mutedText }} className="mb-2 text-xs">
              {new Date(order.created_at).toDateString()}
            </Text>
          )}

          <View className="flex-row justify-between items-center">
            <Text style={{ color: palette.text, fontSize: 14, fontWeight: "600" }}>
              #{order.id.slice(0, 8)}
            </Text>
            <Text style={{ color: palette.mutedText, fontSize: 12 }}>
              {itemCount} item{itemCount !== 1 ? 's' : ''}
            </Text>
          </View>

          <View className="mt-2 flex-row items-center justify-between">
            <Text style={{ color: palette.text, fontSize: 18, fontWeight: "700" }}>
              ${Number(order.total_amount ?? 0).toFixed(2)}
            </Text>
            <View
              style={{ backgroundColor: getStatusBgColor(order.status) }}
              className="rounded-full px-3 py-1"
            >
              <Text style={{ color: statusColor(order.status), fontSize: 12, fontWeight: "500" }} className="capitalize">
                {order.status}
              </Text>
            </View>
          </View>

          <View className="mt-2 items-center">
            <Text style={{ color: palette.mutedText, fontSize: 12 }}>
              {isExpanded ? "▲ Tap to hide items" : "▼ Tap to show items"}
            </Text>
          </View>
        </TouchableOpacity>

        {isExpanded && order.order_items && order.order_items.length > 0 && (
          <View style={{ borderTopColor: palette.border, borderTopWidth: 1, backgroundColor: palette.background }} className="p-4" >
            <Text style={{ color: palette.text, fontSize: 14, fontWeight: "600", marginBottom: 8 }}>
              Order Items:
            </Text>
            {order.order_items.map((item: any, index: number) => (
              <View
                key={index}
                style={{ borderBottomColor: palette.border, borderBottomWidth: index === order.order_items.length - 1 ? 0 : 1 }}
                className="py-2 flex-row justify-between items-center"
              >
                <View className="flex-1">
                  <Text style={{ color: palette.text, fontSize: 14, fontWeight: "500" }}>
                    {item.products?.name || "Unknown Product"}
                  </Text>
                  <Text style={{ color: palette.mutedText, fontSize: 12 }}>
                    Qty: {item.quantity} × ${Number(item.unit_price).toFixed(2)}
                  </Text>
                </View>
                <Text style={{ color: palette.text, fontSize: 14, fontWeight: "600" }}>
                  ${(item.quantity * item.unit_price).toFixed(2)}
                </Text>
              </View>
            ))}

            <View className="mt-2 pt-2 flex-row justify-between items-center">
              <Text style={{ color: palette.text, fontSize: 14, fontWeight: "600" }}>
                Total
              </Text>
              <Text style={{ color: palette.text, fontSize: 16, fontWeight: "700" }}>
                ${Number(order.total_amount ?? 0).toFixed(2)}
              </Text>
            </View>
          </View>
        )}
      </View>
    );
  };

  const renderSkeletons = () => (
    <>
      <OrderSkeleton palette={palette} />
      <OrderSkeleton palette={palette} />
      <OrderSkeleton palette={palette} />
    </>
  );

  if (error && !loading) {
    return (
      <Screen>
        <ErrorState error={error} onRetry={loadOrders} />
      </Screen>
    );
  }

  if (loading && !refreshing) {
    return (
      <Screen>
        <Text style={{ color: palette.text }} className="mb-4 text-4xl font-extrabold px-4 pt-4">
          Orders
        </Text>
        <View style={{ paddingHorizontal: 16 }}>
          {renderSkeletons()}
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={{ color: palette.text }} className="mb-4 text-4xl font-extrabold px-4 pt-4">
        Orders
      </Text>

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={renderOrderItem}
        ListEmptyComponent={EmptyState}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20, paddingHorizontal: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshOrders}
            colors={[palette.primary]}
            tintColor={palette.primary}
          />
        }
      />
    </Screen>
  );
}