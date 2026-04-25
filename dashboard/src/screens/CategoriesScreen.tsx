import { useEffect, useState } from "react";
import { Button } from "../components/Button";
import { Page } from "../components/Page";
import {
  createCategory,
  getCategories,
  updateCategory,
  type Category,
} from "../services/categories.service";
import { useTheme } from "../theme";
import { useToast } from "../components/ToastContainer";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEdit,
  faPlus,
  faFolder,
  faTag,
} from "@fortawesome/free-solid-svg-icons";

function SkeletonRow({ palette }: { palette: any }) {
  return (
    <tr
      className="border-b animate-pulse"
      style={{ borderColor: palette.border }}
    >
      <td className="px-4 py-3">
        <div
          className="h-4 w-32 rounded"
          style={{ backgroundColor: palette.surface || "#E2E8F0" }}
        />
        <div
          className="h-3 w-24 rounded mt-2"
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

export function CategoriesScreen() {
  const { palette } = useTheme();
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const { showToast } = useToast();

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to fetch categories";
      showToast(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const resetForm = () => {
    setName("");
    setSlug("");
    setEditingId("");
    setShowModal(false);
  };

  const handleSubmit = async () => {
    if (!name || !slug) {
      showToast("Please fill in all fields", "error");
      return;
    }
    try {
      setLoading(true);
      if (editingId) {
        await updateCategory(editingId, { name, slug });
        showToast("Category updated successfully!", "success");
      } else {
        await createCategory({ name, slug });
        showToast("Category created successfully!", "success");
      }
      resetForm();
      await loadCategories();
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to submit category";
      showToast(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (category: Category) => {
    setEditingId(category.id);
    setName(category.name);
    setSlug(category.slug);
    setShowModal(true);
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const generateSlug = (value: string) => {
    const slugValue = value
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
    setSlug(slugValue);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: palette.text }}>
            Categories
          </h2>
          <p className="text-sm mt-1" style={{ color: palette.mutedText }}>
            Manage your product categories
          </p>
        </div>
        <Button
          label="+ Add New Category"
          onClick={openCreateModal}
          style={{ backgroundColor: palette.primary }}
        />
      </div>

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
                  <FontAwesomeIcon icon={faFolder} className="mr-2" />
                  Category Name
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
              ) : categories.length === 0 ? (
                <tr>
                  <td
                    colSpan={2}
                    className="text-center py-8"
                    style={{ color: palette.mutedText }}
                  >
                    No categories found
                  </td>
                </tr>
              ) : (
                categories.map((category) => (
                  <tr
                    key={category.id}
                    className="border-b transition-colors hover:bg-opacity-50"
                    style={{ borderColor: palette.border }}
                  >
                    <td className="px-4 py-3">
                      <p
                        className="font-medium"
                        style={{ color: palette.text }}
                      >
                        <FontAwesomeIcon icon={faTag} className="mr-2" />
                        {category.name}
                      </p>
                      <p
                        className="text-xs mt-1"
                        style={{ color: palette.mutedText }}
                      >
                        {category.slug}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEditModal(category)}
                          className="p-1.5 transition-colors hover:text-blue-600"
                          style={{ color: palette.mutedText }}
                          title="Edit"
                        >
                          <FontAwesomeIcon icon={faEdit} />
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

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div
            className="rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto"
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
                <FontAwesomeIcon
                  icon={editingId ? faEdit : faPlus}
                  className="mr-2"
                />
                {editingId ? "Edit Category" : "Create New Category"}
              </h3>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label
                  className="block text-sm font-medium mb-1"
                  style={{ color: palette.text }}
                >
                  Category Name *
                </label>
                <input
                  className="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  style={{
                    borderColor: palette.border,
                    backgroundColor: palette.surface,
                    color: palette.text,
                  }}
                  placeholder="Enter category name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!editingId) generateSlug(e.target.value);
                  }}
                />
              </div>

              <div>
                <label
                  className="block text-sm font-medium mb-1"
                  style={{ color: palette.text }}
                >
                  Category Slug *
                </label>
                <input
                  className="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  style={{
                    borderColor: palette.border,
                    backgroundColor: palette.surface,
                    color: palette.text,
                  }}
                  placeholder="category-slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                />
                <p
                  className="text-xs mt-1"
                  style={{ color: palette.mutedText }}
                >
                  URL-friendly version of the category name (e.g.,
                  "electronics")
                </p>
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
                onClick={handleSubmit}
                className="px-4 py-2 rounded-lg text-white transition-colors"
                style={{ backgroundColor: palette.primary }}
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : editingId
                    ? "Update Category"
                    : "Create Category"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
