import { useEffect, useMemo, useState, useCallback } from "react";
import {
  FlatList,
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  RefreshControl,
  Alert,
} from "react-native";
import { Screen } from "../components/Screen";
import { useTheme } from "../theme";
import { getProducts, type Product } from "../services/products.service";
import { getCategories, type Category } from "../services/categories.service";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import {
  faFilter,
  faPlus,
  faTrash,
  faBoxOpen,
  faExclamationTriangle,
  faArrowDown,
  faArrowUp,
} from "@fortawesome/free-solid-svg-icons";

type SortMode = "price_asc" | "price_desc";

function SkeletonCard({ palette }: { palette: any }) {
  return (
    <View
      style={{
        backgroundColor: palette.surface,
        borderColor: palette.border,
        borderWidth: 1,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        marginHorizontal: 16,
      }}
    >
      <View
        style={{
          height: 160,
          borderRadius: 12,
          backgroundColor:
            palette.skeleton ||
            (palette.mode === "dark" ? "#2D3748" : "#E2E8F0"),
          marginBottom: 12,
        }}
      />
      <View
        style={{
          height: 16,
          borderRadius: 8,
          backgroundColor:
            palette.skeleton ||
            (palette.mode === "dark" ? "#2D3748" : "#E2E8F0"),
          width: "60%",
          marginBottom: 8,
        }}
      />
      <View
        style={{
          height: 12,
          borderRadius: 8,
          backgroundColor:
            palette.skeleton ||
            (palette.mode === "dark" ? "#2D3748" : "#E2E8F0"),
          width: "90%",
          marginBottom: 4,
        }}
      />
      <View
        style={{
          height: 12,
          borderRadius: 8,
          backgroundColor:
            palette.skeleton ||
            (palette.mode === "dark" ? "#2D3748" : "#E2E8F0"),
          width: "70%",
          marginBottom: 16,
        }}
      />
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <View
          style={{
            height: 20,
            width: 60,
            borderRadius: 8,
            backgroundColor:
              palette.skeleton ||
              (palette.mode === "dark" ? "#2D3748" : "#E2E8F0"),
          }}
        />
        <View
          style={{
            height: 40,
            width: 40,
            borderRadius: 12,
            backgroundColor:
              palette.skeleton ||
              (palette.mode === "dark" ? "#2D3748" : "#E2E8F0"),
          }}
        />
      </View>
    </View>
  );
}

function ErrorState({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}) {
  const { palette } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 60,
        paddingHorizontal: 32,
      }}
    >
      <FontAwesomeIcon
        icon={faExclamationTriangle}
        size={48}
        color={palette.danger}
      />
      <Text
        style={{
          color: palette.danger,
          fontSize: 20,
          fontWeight: "700",
          marginTop: 16,
          textAlign: "center",
        }}
      >
        Failed to load products
      </Text>
      <Text
        style={{
          color: palette.mutedText,
          fontSize: 14,
          marginTop: 8,
          textAlign: "center",
        }}
      >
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

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  const { palette } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 60,
        paddingHorizontal: 32,
      }}
    >
      <FontAwesomeIcon icon={faBoxOpen} size={48} color={palette.mutedText} />
      <Text
        style={{
          color: palette.text,
          fontSize: 18,
          fontWeight: "700",
          marginTop: 16,
          textAlign: "center",
        }}
      >
        {hasFilters ? "No matches found" : "No products yet"}
      </Text>
      <Text
        style={{
          color: palette.mutedText,
          fontSize: 14,
          marginTop: 8,
          textAlign: "center",
        }}
      >
        {hasFilters
          ? "Try adjusting your search or filters"
          : "Check back later for new arrivals"}
      </Text>
    </View>
  );
}

export function ProductsScreen({
  onAddToCart,
  cartItems,
  onRemoveFromCart,
}: {
  onAddToCart: (product: Product) => void;
  cartItems: Record<string, number>;
  onRemoveFromCart: (productId: string) => void;
}) {
  const { palette } = useTheme();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<string>("all");
  const [sortMode, setSortMode] = useState<SortMode>("price_asc");
  const [showSortMenu, setShowSortMenu] = useState(false);

  const loadData = useCallback(
    async (isRefresh = false, showErrorAlert = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setError(null);

        const [productsData, categoriesData] = await Promise.all([
          getProducts(),
          getCategories(),
        ]);
        setProducts(productsData);
        setCategories(categoriesData);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to load products";
        setError(errorMessage);

        if (showErrorAlert || !isRefresh) {
          Alert.alert(
            "Error",
            `Failed to load products. Please check your connection and try again.\n\n${errorMessage}`,
            [{ text: "OK" }],
          );
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    loadData(false, true);
  }, []);

  const hasFilters = search.trim().length > 0 || categoryId !== "all";

  const filteredProducts = useMemo(() => {
    if (error) return [];

    let next = [...products];
    if (search.trim()) {
      const q = search.toLowerCase();
      next = next.filter((p) => p.name.toLowerCase().includes(q));
    }
    if (categoryId !== "all") {
      next = next.filter((p) => p.category_id === categoryId);
    }
    next.sort((a, b) =>
      sortMode === "price_asc"
        ? Number(a.price) - Number(b.price)
        : Number(b.price) - Number(a.price),
    );
    return next;
  }, [products, search, categoryId, sortMode, error]);

  const getQuantityInCart = useCallback(
    (productId: string) => {
      return cartItems[productId] || 0;
    },
    [cartItems],
  );

  const renderProductItem = useCallback(
    ({ item: product }: { item: Product }) => {
      const quantityInCart = getQuantityInCart(product.id);
      const isInCart = quantityInCart > 0;

      return (
        <View
          key={product.id}
          style={{
            backgroundColor: palette.surface,
            borderColor: isInCart ? palette.primary : palette.border,
            borderWidth: 1,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.05,
            shadowRadius: 3,
            elevation: 2,
            borderRadius: 16,
            padding: 16,
            marginBottom: 12,
            marginHorizontal: 16,
          }}
        >
          <Image
            source={{ uri: product.image_url }}
            style={{
              height: 160,
              width: "100%",
              borderRadius: 12,
              marginBottom: 12,
            }}
            resizeMode="cover"
          />
          <Text
            style={{ color: palette.text, fontSize: 16, fontWeight: "600" }}
          >
            {product.name}
          </Text>
          <Text
            style={{ color: palette.mutedText, fontSize: 13, marginTop: 4 }}
          >
            {product.description}
          </Text>
          <View
            style={{
              marginTop: 12,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text
              style={{ color: palette.text, fontSize: 20, fontWeight: "700" }}
            >
              ${Number(product.price).toFixed(2)}
            </Text>
            {!isInCart ? (
              <TouchableOpacity
                onPress={() => onAddToCart(product)}
                style={{
                  backgroundColor: palette.primary,
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <FontAwesomeIcon
                  icon={faPlus}
                  size={18}
                  color={palette.primaryText}
                />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={() => onRemoveFromCart(product.id)}
                style={{
                  backgroundColor: palette.danger,
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <FontAwesomeIcon
                  icon={faTrash}
                  size={18}
                  color={palette.primaryText}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>
      );
    },
    [palette, getQuantityInCart, onAddToCart, onRemoveFromCart],
  );

  const handleRefresh = async () => {
    if (!error) {
      await loadData(true, false);
    } else {
      await loadData(true, false);
    }
  };

  if (error && !loading) {
    return (
      <Screen>
        <ErrorState error={error} onRetry={() => loadData(false, true)} />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={{ flex: 1 }}>
        <View style={{ backgroundColor: palette.background }}>
          <Text
            style={{
              color: palette.text,
              fontSize: 32,
              fontWeight: "800",
              paddingHorizontal: 16,
              paddingTop: 16,
              marginBottom: 8,
            }}
          >
            Products
          </Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              paddingHorizontal: 16,
              marginBottom: 12,
            }}
          >
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search by name"
              placeholderTextColor={palette.mutedText}
              style={{
                color: palette.text,
                borderColor: palette.border,
                backgroundColor: palette.surface,
                flex: 1,
                borderWidth: 1,
                borderRadius: 16,
                paddingHorizontal: 16,
                paddingVertical: 12,
              }}
            />
            <TouchableOpacity
              onPress={() => setShowSortMenu((prev) => !prev)}
              style={{
                backgroundColor: showSortMenu
                  ? palette.primary
                  : palette.surface,
                borderColor: palette.border,
                borderWidth: 1,
                borderRadius: 16,
                padding: 12,
              }}
            >
              <FontAwesomeIcon
                icon={faFilter}
                size={18}
                color={showSortMenu ? palette.primaryText : palette.text}
              />
            </TouchableOpacity>
          </View>

          {showSortMenu && (
            <View
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
                borderWidth: 1,
                marginHorizontal: 16,
                marginBottom: 12,
                borderRadius: 12,
                padding: 8,
              }}
            >
              {(["price_asc", "price_desc"] as SortMode[]).map((mode) => (
                <TouchableOpacity
                  key={mode}
                  onPress={() => {
                    setSortMode(mode);
                    setShowSortMenu(false);
                  }}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    borderRadius: 8,
                    backgroundColor:
                      sortMode === mode
                        ? palette.primary + "22"
                        : "transparent",
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={{
                      color: sortMode === mode ? palette.primary : palette.text,
                      fontWeight: sortMode === mode ? "600" : "400",
                    }}>
                      Price:
                    </Text>
                    <FontAwesomeIcon
                      icon={mode === "price_asc" ? faArrowUp : faArrowDown}
                      color={sortMode === mode ? palette.primary : palette.text}
                      size={12}
                    />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={categories}
            keyExtractor={(item) => item.id}
            style={{ marginBottom: 12 }}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
            ListHeaderComponent={
              <TouchableOpacity
                onPress={() => setCategoryId("all")}
                style={{
                  backgroundColor:
                    categoryId === "all" ? palette.primary : palette.surface,
                  borderColor: palette.border,
                  borderWidth: 1,
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 999,
                  marginRight: 8,
                }}
              >
                <Text
                  style={{
                    color:
                      categoryId === "all" ? palette.primaryText : palette.text,
                    fontWeight: categoryId === "all" ? "600" : "400",
                    fontSize: 14,
                  }}
                >
                  All
                </Text>
              </TouchableOpacity>
            }
            renderItem={({ item: category }) => (
              <TouchableOpacity
                onPress={() => setCategoryId(category.id)}
                style={{
                  backgroundColor:
                    categoryId === category.id
                      ? palette.primary
                      : palette.surface,
                  borderColor: palette.border,
                  borderWidth: 1,
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 999,
                }}
              >
                <Text
                  style={{
                    color:
                      categoryId === category.id
                        ? palette.primaryText
                        : palette.text,
                    fontWeight: categoryId === category.id ? "600" : "400",
                    fontSize: 14,
                  }}
                >
                  {category.name}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>

        {loading ? (
          <FlatList
            data={[1, 2, 3, 4]}
            keyExtractor={(item) => String(item)}
            renderItem={() => <SkeletonCard palette={palette} />}
            scrollEnabled={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        ) : (
          <FlatList
            data={filteredProducts}
            keyExtractor={(item) => item.id}
            renderItem={renderProductItem}
            ListEmptyComponent={<EmptyState hasFilters={hasFilters} />}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20, flexGrow: 1 }}
            initialNumToRender={10}
            maxToRenderPerBatch={10}
            windowSize={5}
            removeClippedSubviews={true}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={palette.primary}
                colors={[palette.primary]}
              />
            }
          />
        )}
      </View>
    </Screen>
  );
}
