import { useCallback, useEffect, useState } from 'react';
import { FiEdit2, FiLayers, FiPlus, FiTrash2 } from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { categoryApi } from '../../services/api';
import { validateCategoryForm } from '../../utils/validators';
import { showConfirm, showError, showSuccess } from '../../utils/alerts';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', description: '' });
  const [errors, setErrors] = useState({});
  const [editingCategory, setEditingCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await categoryApi.list();
      setCategories(data.categories || []);
    } catch (err) {
      setError(err.message || 'Failed to load categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const validationErrors = validateCategoryForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    try {
      const res = await categoryApi.create(form);
      setForm({ name: '', description: '' });
      setErrors({});
      showSuccess('Category Added', res.message);
      loadCategories();
    } catch (err) {
      showError('Create Failed', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const validationErrors = validateCategoryForm(editingCategory);
    if (Object.keys(validationErrors).length > 0) {
      showError('Validation Error', validationErrors.name);
      return;
    }
    try {
      const res = await categoryApi.update(editingCategory._id, {
        name: editingCategory.name,
        description: editingCategory.description,
      });
      setEditingCategory(null);
      showSuccess('Category Updated', res.message);
      loadCategories();
    } catch (err) {
      showError('Update Failed', err.message);
    }
  };

  const handleDelete = async (cat) => {
    const confirmed = await showConfirm({
      title: 'Delete Category?',
      text: `Delete "${cat.name}"?`,
      confirmText: 'Delete',
      danger: true,
    });
    if (!confirmed) return;

    try {
      const res = await categoryApi.remove(cat._id);
      showSuccess('Deleted', res.message);
      loadCategories();
    } catch (err) {
      showError('Cannot Delete Category', err.message);
    }
  };

  return (
    <DashboardLayout
      title="Project Categories"
      subtitle="Create and manage innovation tracks for the expo"
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="card-surface p-6 lg:col-span-4">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
            <FiPlus className="h-5 w-5 text-brand-600" />
            Add Category
          </h2>
          <form onSubmit={handleCreate} className="mt-4 space-y-4">
            <div>
              <label className="input-label">Category Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g., Artificial Intelligence & ML"
                className="input-field"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-rose-600">{errors.name}</p>
              )}
            </div>
            <div>
              <label className="input-label">Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Short track description..."
                className="input-field"
              />
            </div>
            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? 'Creating...' : 'Create Category'}
            </button>
          </form>
        </section>

        <section className="lg:col-span-8">
          <ErrorMessage message={error} onRetry={loadCategories} />

          {loading ? (
            <LoadingSpinner message="Loading categories..." />
          ) : categories.length === 0 ? (
            <div className="card-surface p-8 text-center text-sm text-slate-500">
              No categories configured yet.
            </div>
          ) : (
            <div className="space-y-3">
              {categories.map((cat) => (
                <div
                  key={cat._id}
                  className="card-surface flex flex-wrap items-center justify-between gap-4 p-5"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                      <FiLayers className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-base font-bold text-slate-900">
                          {cat.name}
                        </h3>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                          {cat.projectCount || 0} projects
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">
                        {cat.description || 'No description'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingCategory(cat)}
                      className="btn-secondary py-1.5 text-xs"
                    >
                      <FiEdit2 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat)}
                      className="rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <FiTrash2 className="inline h-3.5 w-3.5 mr-1" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <Modal
        isOpen={Boolean(editingCategory)}
        onClose={() => setEditingCategory(null)}
        title="Edit Category"
        size="md"
      >
        {editingCategory && (
          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className="input-label">Category Name</label>
              <input
                value={editingCategory.name}
                onChange={(e) =>
                  setEditingCategory((p) => ({ ...p, name: e.target.value }))
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="input-label">Description</label>
              <textarea
                rows={3}
                value={editingCategory.description || ''}
                onChange={(e) =>
                  setEditingCategory((p) => ({ ...p, description: e.target.value }))
                }
                className="input-field"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingCategory(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Save Changes
              </button>
            </div>
          </form>
        )}
      </Modal>
    </DashboardLayout>
  );
}
