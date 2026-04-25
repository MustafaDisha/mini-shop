import { View, Text } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faStore, faShoppingCart, faClipboardList, faUser } from "@fortawesome/free-solid-svg-icons";
import { useTheme } from "../theme";
import { useAppState } from "../state/AppState";
import { ProductsScreen } from "../screens/ProductsScreen";
import { CartScreen } from "../screens/CartScreen";
import { OrdersScreen } from "../screens/OrdersScreen";
import { ProfileScreen } from "../screens/ProfileScreen";

const Tab = createBottomTabNavigator();

function ProductsIcon({ color }: { color: string }) {
  return <FontAwesomeIcon icon={faStore} size={24} color={color} />;
}

function CartIcon({ color, cartCount }: { color: string; cartCount?: number }) {
  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      <FontAwesomeIcon icon={faShoppingCart} size={24} color={color} />
      {cartCount && cartCount > 0 ? (
        <View
          style={{
            position: "absolute",
            right: -8,
            top: -4,
            backgroundColor: "#FF3B30",
            borderRadius: 10,
            minWidth: 18,
            height: 18,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 4,
          }}
        >
          <Text style={{ color: "white", fontSize: 10, fontWeight: "bold" }}>
            {cartCount > 99 ? "99+" : cartCount}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

function OrdersIcon({ color }: { color: string }) {
  return <FontAwesomeIcon icon={faClipboardList} size={24} color={color} />;
}

function ProfileIcon({ color }: { color: string }) {
  return <FontAwesomeIcon icon={faUser} size={24} color={color} />;
}

export function TabNavigator() {
  const { palette, mode, toggleMode } = useTheme();
  const { cart, addToCart, increaseQty, decreaseQty, clearCart, logout } = useAppState();

  const isDarkMode = mode === "dark";
  const cartItemCount = cart.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0);
  const cartMap = cart.reduce((acc: Record<string, number>, item: any) => {
    acc[item.product_id] = item.quantity;
    return acc;
  }, {});

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: palette.surface,
          borderTopColor: palette.border,
          height: 90,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: isDarkMode ? "#FFFFFF" : "#000000",
        tabBarInactiveTintColor: palette.mutedText,
        tabBarIcon: ({ color }) => {
          if (route.name === "Products") return <ProductsIcon color={color} />;
          if (route.name === "Cart") return <CartIcon color={color} cartCount={cartItemCount} />;
          if (route.name === "Orders") return <OrdersIcon color={color} />;
          if (route.name === "Profile") return <ProfileIcon color={color} />;
          return null;
        },
        tabBarLabel: ({ focused, color }) => {
          const labels: Record<string, string> = {
            Products: "Products",
            Cart: "Cart",
            Orders: "Orders",
            Profile: "Profile",
          };
          return (
            <Text style={{ color, fontSize: 11, marginTop: 4, fontWeight: focused ? "600" : "400" }}>
              {labels[route.name] ?? ""}
            </Text>
          );
        },
      })}
    >
      <Tab.Screen name="Products">
        {() => (
          <ProductsScreen
            onAddToCart={addToCart}
            cartItems={cartMap}
            onRemoveFromCart={(productId: string) => decreaseQty(productId)}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="Cart">
        {() => (
          <CartScreen
            items={cart}
            onCheckoutSuccess={clearCart}
            onIncrease={increaseQty}
            onDecrease={decreaseQty}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="Orders" component={OrdersScreen} />
      <Tab.Screen name="Profile">
        {() => <ProfileScreen onToggleTheme={toggleMode} onLogout={logout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}