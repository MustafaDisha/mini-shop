import { useEffect, useState, useRef } from "react";
import { Button } from "../components/Button";
import { Page } from "../components/Page";
import {
  createProduct,
  getProducts,
  softDeleteProduct,
  updateProduct,
  type Product,
} from "../services/products.service";
import {
  uploadProductImage,
  deleteProductImage,
} from "../services/storage.service";
import { getCategories, type Category } from "../services/categories.service";
import { useTheme } from "../theme";
import { useToast } from "../components/ToastContainer";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUpload,
  faTrash,
  faEdit,
  faImage,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";

function SkeletonRow({ palette }: { palette: any }) {
  return (
    <tr
      className="border-b animate-pulse"
      style={{ borderColor: palette.border }}
    >
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-lg"
            style={{ backgroundColor: palette.surface || "#E2E8F0" }}
          />
          <div>
            <div
              className="h-4 w-32 rounded mb-2"
              style={{ backgroundColor: palette.surface || "#E2E8F0" }}
            />
            <div
              className="h-3 w-48 rounded"
              style={{ backgroundColor: palette.surface || "#E2E8F0" }}
            />
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <div
          className="h-4 w-16 rounded"
          style={{ backgroundColor: palette.surface || "#E2E8F0" }}
        />
      </td>
      <td className="px-4 py-3">
        <div
          className="h-4 w-24 rounded"
          style={{ backgroundColor: palette.surface || "#E2E8F0" }}
        />
      </td>
      <td className="px-4 py-3">
        <div className="flex gap-2">
          <div
            className="w-8 h-8 rounded"
            style={{ backgroundColor: palette.surface || "#E2E8F0" }}
          />
          <div
            className="w-8 h-8 rounded"
            style={{ backgroundColor: palette.surface || "#E2E8F0" }}
          />
        </div>
      </td>
    </tr>
  );
}

export function ProductsScreen() {
  const { palette } = useTheme();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"price_asc" | "price_desc">("price_asc");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    id: "",
    name: "",
    description: "",
    price: "",
    image_url: "",
    category_id: "",
  });
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [productsData, categoriesData] = await Promise.all([
        getProducts(),
        getCategories(),
      ]);
      setProducts(productsData);
      setCategories(categoriesData);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to load products";
      showToast(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (file: File) => {
    try {
      setUploadingImage(true);
      const imageUrl = await uploadProductImage(file);
      setForm((prev) => ({ ...prev, image_url: imageUrl }));
      showToast("Image uploaded successfully!", "success");
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to upload image";
      showToast(errorMessage, "error");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Please select an image file", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("Image size should be less than 5MB", "error");
      return;
    }
    handleImageUpload(file);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const submitProduct = async () => {
    if (
      !form.name ||
      !form.description ||
      !form.price ||
      !form.image_url ||
      !form.category_id
    ) {
      showToast("Please fill in all fields", "error");
      return;
    }
    try {
      if (form.id) {
        setUpdatingId(form.id);
        await updateProduct(form.id, {
          name: form.name,
          description: form.description,
          price: Number(form.price),
          image_url: form.image_url,
          category_id: form.category_id,
        });
        showToast("Product updated successfully!", "success");
      } else {
        setLoading(true);
        await createProduct({
          name: form.name,
          description: form.description,
          price: Number(form.price),
          image_url: form.image_url,
          category_id: form.category_id,
        });
        showToast("Product created successfully!", "success");
      }
      resetForm();
      await loadData();
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to submit product";
      showToast(errorMessage, "error");
    } finally {
      setUpdatingId(null);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = [...products]
    .filter((product) =>
      product.name.toLowerCase().includes(search.toLowerCase()),
    )
    .filter(
      (product) =>
        categoryFilter === "all" || product.category_id === categoryFilter,
    )
    .sort((a, b) =>
      sortBy === "price_asc"
        ? Number(a.price) - Number(b.price)
        : Number(b.price) - Number(a.price),
    );

  const getCategoryName = (categoryId: string) => {
    const category = categories.find((c) => c.id === categoryId);
    return category?.name || "Unknown";
  };

  const handleDelete = async (productId: string) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        setDeletingId(productId);
        const product = products.find((p) => p.id === productId);
        if (product?.image_url) {
          await deleteProductImage(product.image_url);
        }
        await softDeleteProduct(productId);
        await loadData();
        showToast("Product deleted successfully!", "success");
      } catch (err) {
        showToast("Failed to delete product", "error");
      } finally {
        setDeletingId(null);
      }
    }
  };

  const resetForm = () => {
    setForm({
      id: "",
      name: "",
      description: "",
      price: "",
      image_url: "",
      category_id: "",
    });
    setEditingProduct(null);
    setShowCreateModal(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setForm({
      id: product.id,
      name: product.name,
      description: product.description,
      price: String(product.price),
      image_url: product.image_url,
      category_id: product.category_id,
    });
    setShowCreateModal(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: palette.text }}>
            Product Catalog
          </h2>
          <p className="text-sm mt-1" style={{ color: palette.mutedText }}>
            Manage your product inventory
          </p>
        </div>
        <Button
          label="+ Add New Product"
          onClick={() => setShowCreateModal(true)}
          style={{ backgroundColor: palette.primary }}
        />
      </div>

      <Page style={{ backgroundColor: palette.surface }}>
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[200px]">
            <label
              className="block text-sm font-medium mb-1"
              style={{ color: palette.text }}
            >
              Filter by name
            </label>
            <input
              className="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              style={{
                borderColor: palette.border,
                backgroundColor: palette.surface,
                color: palette.text,
              }}
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label
              className="block text-sm font-medium mb-1"
              style={{ color: palette.text }}
            >
              Category
            </label>
            <select
              className="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              style={{
                borderColor: palette.border,
                backgroundColor: palette.surface,
                color: palette.text,
              }}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              className="block text-sm font-medium mb-1"
              style={{ color: palette.text }}
            >
              Sort by
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setSortBy("price_asc")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${sortBy === "price_asc" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
              >
                Price ↑
              </button>
              <button
                onClick={() => setSortBy("price_desc")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${sortBy === "price_desc" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
              >
                Price ↓
              </button>
            </div>
          </div>
        </div>
      </Page>

      <Page>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead
              className="border-b"
              style={{
                borderColor: palette.border,
                backgroundColor: palette.surface,
              }}
            >
              <tr>
                <th
                  className="text-left px-4 py-3 text-sm font-semibold"
                  style={{ color: palette.text }}
                >
                  Product
                </th>
                <th
                  className="text-left px-4 py-3 text-sm font-semibold"
                  style={{ color: palette.text }}
                >
                  Price
                </th>
                <th
                  className="text-left px-4 py-3 text-sm font-semibold"
                  style={{ color: palette.text }}
                >
                  Category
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
                </>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="text-center py-8"
                    style={{ color: palette.mutedText }}
                  >
                    No products found
                  </td>
                </tr>
              ) : (
                filtered.map((product) => (
                  <tr
                    key={product.id}
                    className="border-b transition-colors hover:bg-opacity-50"
                    style={{ borderColor: palette.border }}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-12 h-12 rounded-lg object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                "https://placehold.co/100x100?text=No+Image";
                            }}
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center">
                            <FontAwesomeIcon
                              icon={faImage}
                              style={{ color: "#9CA3AF" }}
                            />
                          </div>
                        )}
                        <div>
                          <p
                            className="font-medium"
                            style={{ color: palette.text }}
                          >
                            {product.name}
                          </p>
                          <p
                            className="text-xs mt-1"
                            style={{ color: palette.mutedText }}
                          >
                            {product.description.substring(0, 50)}...
                          </p>
                        </div>
                      </div>
                    </td>
                    <td
                      className="px-4 py-3 text-sm font-medium"
                      style={{ color: palette.text }}
                    >
                      ${Number(product.price).toFixed(2)}
                    </td>
                    <td
                      className="px-4 py-3 text-sm"
                      style={{ color: palette.mutedText }}
                    >
                      {getCategoryName(product.category_id)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEditModal(product)}
                          className="p-1.5 transition-colors hover:text-blue-600 disabled:opacity-40"
                          style={{ color: palette.mutedText }}
                          title="Edit"
                          disabled={
                            deletingId === product.id ||
                            updatingId === product.id
                          }
                        >
                          {updatingId === product.id ? (
                            <FontAwesomeIcon icon={faSpinner} spin />
                          ) : (
                            <FontAwesomeIcon icon={faEdit} />
                          )}
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-1.5 transition-colors hover:text-red-600 disabled:opacity-40"
                          style={{ color: palette.mutedText }}
                          title="Delete"
                          disabled={
                            deletingId === product.id ||
                            updatingId === product.id
                          }
                        >
                          {deletingId === product.id ? (
                            <FontAwesomeIcon icon={faSpinner} spin />
                          ) : (
                            <FontAwesomeIcon icon={faTrash} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Page>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div
            className="rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            style={{ backgroundColor: palette.surface }}
          >
            <div
              className="sticky top-0 border-b px-6 py-4"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
              }}
            >
              <h3 className="text-xl font-bold" style={{ color: palette.text }}>
                {editingProduct ? "Edit Product" : "Create New Product"}
              </h3>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label
                    className="block text-sm font-medium mb-1"
                    style={{ color: palette.text }}
                  >
                    Product Name *
                  </label>
                  <input
                    className="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    style={{
                      borderColor: palette.border,
                      backgroundColor: palette.surface,
                      color: palette.text,
                    }}
                    placeholder="Enter product name"
                    value={form.name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, name: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label
                    className="block text-sm font-medium mb-1"
                    style={{ color: palette.text }}
                  >
                    Price *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    className="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    style={{
                      borderColor: palette.border,
                      backgroundColor: palette.surface,
                      color: palette.text,
                    }}
                    placeholder="0.00"
                    value={form.price}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, price: e.target.value }))
                    }
                  />
                </div>
                <div className="md:col-span-2">
                  <label
                    className="block text-sm font-medium mb-1"
                    style={{ color: palette.text }}
                  >
                    Description *
                  </label>
                  <textarea
                    className="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    style={{
                      borderColor: palette.border,
                      backgroundColor: palette.surface,
                      color: palette.text,
                    }}
                    placeholder="Enter product description"
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, description: e.target.value }))
                    }
                  />
                </div>
                <div className="md:col-span-2">
                  <label
                    className="block text-sm font-medium mb-1"
                    style={{ color: palette.text }}
                  >
                    Product Image *
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={triggerFileInput}
                      className="px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
                      style={{
                        backgroundColor: palette.primary,
                        color: palette.primaryText,
                      }}
                      disabled={uploadingImage}
                    >
                      {uploadingImage ? (
                        <>
                          <FontAwesomeIcon icon={faSpinner} spin /> Uploading...
                        </>
                      ) : (
                        <>
                          <FontAwesomeIcon icon={faUpload} /> Upload Image
                        </>
                      )}
                    </button>
                    {form.image_url && (
                      <div className="relative">
                        <img
                          src={form.image_url}
                          alt="Preview"
                          className="w-16 h-16 rounded-lg object-cover border"
                          style={{ borderColor: palette.border }}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({ ...p, image_url: "" }))
                          }
                          className="absolute -top-2 -right-2 p-1 rounded-full bg-red-500 text-white hover:bg-red-600"
                        >
                          <FontAwesomeIcon icon={faTrash} size="xs" />
                        </button>
                      </div>
                    )}
                  </div>
                  <p
                    className="text-xs mt-2"
                    style={{ color: palette.mutedText }}
                  >
                    Supported formats: JPEG, PNG, GIF, WebP (Max 5MB)
                  </p>
                </div>
                <div>
                  <label
                    className="block text-sm font-medium mb-1"
                    style={{ color: palette.text }}
                  >
                    Category *
                  </label>
                  <select
                    className="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    style={{
                      borderColor: palette.border,
                      backgroundColor: palette.surface,
                      color: palette.text,
                    }}
                    value={form.category_id}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, category_id: e.target.value }))
                    }
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div
              className="sticky bottom-0 border-t px-6 py-4 flex justify-end gap-3"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
              }}
            >
              <button
                onClick={resetForm}
                className="px-4 py-2 rounded-lg transition-colors"
                style={{ color: palette.text }}
              >
                Cancel
              </button>
              <button
                onClick={submitProduct}
                className="px-4 py-2 rounded-lg text-white transition-colors flex items-center gap-2 disabled:opacity-50"
                style={{ backgroundColor: palette.primary }}
                disabled={loading || uploadingImage || !!updatingId}
              >
                {loading || !!updatingId ? (
                  <>
                    <FontAwesomeIcon icon={faSpinner} spin /> Saving...
                  </>
                ) : editingProduct ? (
                  "Update Product"
                ) : (
                  "Create Product"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
