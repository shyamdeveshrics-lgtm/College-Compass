import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPinIcon,
  SearchIcon,
  SpinnerIcon,
} from '../../components/ui/Icons';
import { apiRequest } from '../../lib/api';
import type { ApiResponse, College } from '../../types/models';

export function ExploreCollegesPage() {
  const [colleges, setColleges] = useState<College[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiRequest<
      ApiResponse<{ cities: string[]; categories: string[]; streams: string[] }>
    >('/catalog/meta')
      .then((res) => {
        setCities(res.data.cities);
        setCategories(res.data.categories);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        if (city) params.set('city', city);
        if (category) params.set('category', category);
        const query = params.toString() ? `?${params.toString()}` : '';
        const res = await apiRequest<ApiResponse<College[]>>(
          `/catalog/colleges${query}`
        );
        if (active) setColleges(res.data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load colleges.'
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }, 200);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search, city, category]);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
          Curated Private Institutions
        </span>
        <h1 className="font-headline text-display-md-mobile sm:text-display-md text-light-on-surface">
          Explore Colleges
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Discover leading private universities and autonomous colleges across
          Tamil Nadu.
        </p>
      </header>

      {/* Filters */}
      <div className="bg-white border border-light-outline-variant rounded-lg p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative flex items-center">
          <SearchIcon className="w-4 h-4 text-light-on-surface-variant absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by college name, city, or stream..."
            className="w-full pl-9 pr-3 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
          />
        </div>
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="md:col-span-3 px-3 py-2.5 rounded border border-light-outline-variant bg-white text-body-md focus:border-light-primary focus:outline-none"
        >
          <option value="">All Cities</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="md:col-span-3 px-3 py-2.5 rounded border border-light-outline-variant bg-white text-body-md focus:border-light-primary focus:outline-none"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="p-4 rounded-md bg-light-error-container text-light-on-error-container border border-light-error/30 font-body text-body-sm">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="py-16 flex justify-center">
          <SpinnerIcon className="w-7 h-7 text-light-primary animate-spin" />
        </div>
      ) : colleges.length === 0 ? (
        <div className="p-10 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-center">
          <p className="font-title text-title-md text-light-on-surface">
            No matching colleges found
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
            Try clearing your search or changing the filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {colleges.map((college) => (
            <article
              key={college.id}
              className="bg-white border border-light-outline-variant rounded-lg p-5 flex flex-col gap-3 hover:border-light-primary transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low text-light-primary font-label text-label-sm">
                  {college.category}
                </span>
                {college.isFeatured && (
                  <span className="px-2.5 py-0.5 rounded-full bg-accent text-on-accent font-label text-label-sm">
                    Featured
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {college.name}
                </h2>
                <p className="inline-flex items-center gap-1.5 font-body text-body-sm text-light-on-surface-variant">
                  <MapPinIcon className="w-4 h-4 shrink-0" />
                  <span>
                    {college.city}, {college.state} · {college.type}
                  </span>
                </p>
              </div>

              {college.description && (
                <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-3">
                  {college.description}
                </p>
              )}

              <div className="flex flex-wrap gap-1.5">
                {college.courses?.slice(0, 3).map((item) => (
                  <span
                    key={item.id}
                    className="px-2 py-0.5 rounded bg-light-surface-container text-light-on-surface font-body text-xs"
                  >
                    {item.course.code || item.course.name}
                  </span>
                ))}
                {(college.courses?.length ?? 0) > 3 && (
                  <span className="px-2 py-0.5 rounded bg-light-surface-container text-light-on-surface-variant font-body text-xs">
                    +{(college.courses?.length ?? 0) - 3} more
                  </span>
                )}
              </div>

              <div className="mt-auto pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {college.feesRange || 'Fee details on inquiry'}
                </span>
                <Link
                  to={`/student/colleges/${college.id}`}
                  className="px-3.5 py-1.5 rounded bg-light-primary text-white font-label text-label-sm hover:bg-light-primary-container transition-colors"
                >
                  View Details
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
