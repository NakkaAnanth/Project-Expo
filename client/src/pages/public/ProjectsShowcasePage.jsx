import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiFilter, FiSearch } from 'react-icons/fi';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import ProjectCard from '../../components/ProjectCard';
import Pagination from '../../components/Pagination';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { categoryApi, projectApi } from '../../services/api';

export default function ProjectsShowcasePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [featuredOnly, setFeaturedOnly] = useState(
    searchParams.get('featured') === 'true'
  );
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    categoryApi
      .list()
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setSearch(searchParams.get('search') || '');
    setCategory(searchParams.get('category') || '');
    setFeaturedOnly(searchParams.get('featured') === 'true');
    setPage(Number(searchParams.get('page')) || 1);
  }, [searchParams]);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await projectApi.listPublic({
        search: search.trim(),
        category,
        featured: featuredOnly ? 'true' : '',
        page,
        limit: 9,
      });
      setProjects(data.projects || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message || 'Failed to load published projects.');
    } finally {
      setLoading(false);
    }
  }, [search, category, featuredOnly, page]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const applyFilters = (nextPage = 1, overrides = {}) => {
    const nextSearch = overrides.search !== undefined ? overrides.search : search;
    const nextCategory =
      overrides.category !== undefined ? overrides.category : category;
    const nextFeatured =
      overrides.featured !== undefined ? overrides.featured : featuredOnly;

    setPage(nextPage);
    const params = {};
    if (nextSearch.trim()) params.search = nextSearch.trim();
    if (nextCategory) params.category = nextCategory;
    if (nextFeatured) params.featured = 'true';
    if (nextPage > 1) params.page = String(nextPage);
    setSearchParams(params);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
              Expo Directory
            </span>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900">
              Published Project Showcase
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Showing {pagination.total} published project
              {pagination.total === 1 ? '' : 's'} approved for public exhibition.
            </p>
          </div>
        </div>

        <div className="card-surface mt-6 p-4">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <FiSearch className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  applyFilters(1, { search: e.target.value });
                }}
                placeholder="Search by project title, abstract, or technology..."
                className="input-field pl-10"
              />
            </div>

            <div className="relative md:col-span-4">
              <FiFilter className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  applyFilters(1, { category: e.target.value });
                }}
                className="input-field pl-10"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center md:col-span-2">
              <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
                <input
                  type="checkbox"
                  checked={featuredOnly}
                  onChange={(e) => {
                    setFeaturedOnly(e.target.checked);
                    applyFilters(1, { featured: e.target.checked });
                  }}
                  className="h-4 w-4 rounded accent-brand-600"
                />
                Featured Only
              </label>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <ErrorMessage message={error} onRetry={fetchProjects} />
        </div>

        {loading ? (
          <LoadingSpinner message="Loading showcase projects..." />
        ) : projects.length === 0 ? (
          <div className="card-surface mt-8 p-12 text-center">
            <p className="text-base font-semibold text-slate-800">
              No matching published projects found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your search or selecting a different category filter.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <ProjectCard key={project._id} project={project} />
              ))}
            </div>
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={(next) => applyFilters(next)}
            />
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
