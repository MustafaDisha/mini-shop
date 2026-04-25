import { useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Button } from "../components/Button";
import { Screen } from "../components/Screen";
import { useTheme } from "../theme";
import { createOrder } from "../services/orders.service";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import {
  faCartShopping,
  faCircleCheck,
} from "@fortawesome/free-solid-svg-icons";

type CartItem = {
  product_id: string;
  name: string;
  price: number;
  image_url: string;
  quantity: number;
};

export function CartScreen({
  items,
  onCheckoutSuccess,
  onIncrease,
  onDecrease,
}: {
  items: CartItem[];
  onCheckoutSuccess: () => void;
  onIncrease: (productId: string) => void;
  onDecrease: (productId: string) => void;
}) {
  const { palette } = useTheme();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const handleCheckout = async () => {
    if (!items.length) return;
    try {
      setLoading(true);
      await createOrder(
        items.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
        })),
      );
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onCheckoutSuccess();
      }, 2500);
    } catch (err) {
      Alert.alert(
        "Checkout failed",
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <Screen>
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 32,
          }}
        >
          <FontAwesomeIcon
            icon={faCircleCheck}
            size={72}
            color={palette.success}
          />
          <Text
            style={{
              color: palette.text,
              fontSize: 24,
              fontWeight: "800",
              marginTop: 20,
              textAlign: "center",
            }}
          >
            Order Placed!
          </Text>
          <Text
            style={{
              color: palette.mutedText,
              fontSize: 15,
              marginTop: 8,
              textAlign: "center",
            }}
          >
            Your order has been confirmed. You can track it in the Orders tab.
          </Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <Text
        style={{ color: palette.text, fontSize: 32, fontWeight: "800" }}
        className="mb-2 font-extrabold px-4 pt-4"
      >
        Cart
      </Text>
      <View
        style={{
          backgroundColor: palette.surface,
          borderColor: palette.border,
        }}
        className="rounded-3xl border p-4"
      >
        {items.length === 0 ? (
          <View className="items-center justify-center py-6 gap-2">
            <FontAwesomeIcon
              icon={faCartShopping}
              size={30}
              color={palette.mutedText}
            />
            <Text style={{ color: palette.mutedText }} className="text-center">
              Your cart is waiting...
            </Text>
          </View>
        ) : (
          <ScrollView className="max-h-80">
            {items.map((item) => (
              <View
                key={item.product_id}
                className="mb-3 flex-row items-center"
              >
                <Image
                  source={{ uri: item.image_url }}
                  className="h-14 w-14 rounded-xl"
                />
                <View className="ml-3 flex-1">
                  <Text
                    style={{ color: palette.text }}
                    className="font-semibold"
                  >
                    {item.name}
                  </Text>
                  <Text style={{ color: palette.mutedText }}>
                    ${item.price.toFixed(2)}
                  </Text>
                </View>
                <View
                  style={{ backgroundColor: palette.qntBG }}
                  className="flex-row items-center gap-3 rounded-xl px-2 py-1"
                >
                  <TouchableOpacity
                    onPress={() => onDecrease(item.product_id)}
                    style={{ backgroundColor: palette.primary }}
                    className="h-7 w-7 items-center justify-center rounded-lg"
                  >
                    <Text
                      style={{ color: palette.primaryText }}
                      className="font-bold"
                    >
                      -
                    </Text>
                  </TouchableOpacity>
                  <Text style={{ color: palette.text }}>{item.quantity}</Text>
                  <TouchableOpacity
                    onPress={() => onIncrease(item.product_id)}
                    style={{ backgroundColor: palette.primary }}
                    className="h-7 w-7 items-center justify-center rounded-lg"
                  >
                    <Text
                      style={{ color: palette.primaryText }}
                      className="font-bold"
                    >
                      +
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            <View
              style={{
                borderTopColor: palette.border,
                borderTopWidth: 1,
                marginTop: 8,
                paddingTop: 8,
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <Text style={{ color: palette.mutedText }}>Subtotal</Text>
              <Text style={{ color: palette.text, fontWeight: "700" }}>
                ${subtotal.toFixed(2)}
              </Text>
            </View>
          </ScrollView>
        )}
      </View>
      <Button
        label="Checkout"
        disabled={!items.length}
        loading={loading}
        onPress={handleCheckout}
        style={{ marginTop: 16, borderRadius: 999 }}
      />
    </Screen>
  );
}
