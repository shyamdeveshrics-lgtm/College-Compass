import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SearchIcon, SpinnerIcon } from '../../components/ui/Icons';
import { apiRequest } from '../../lib/api';
import type { ApiResponse, CourseSummary } from '../../types/models';

export function ExploreCoursesPage() {
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [streams, setStreams] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [stream, setStream] = useState('');
  const [level, setLevel] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiRequest<
      ApiResponse<{ cities: string[]; categories: string[]; streams: string[] }>
    >('/catalog/meta')
      .then((res) => setStreams(res.data.streams))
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
        if (stream) params.set('stream', stream);
        if (level) params.set('level', level);
        const query = params.toString() ? `?${params.toString()}` : '';
        const res = await apiRequest<ApiResponse<CourseSummary[]>>(
          `/catalog/courses${query}`
        );
        if (active) setCourses(res.data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load courses.'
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
  }, [search, stream, level]);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
          Academic Programs
        </span>
        <h1 className="font-headline text-display-md-mobile sm:text-display-md text-light-on-surface">
          Explore Courses
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Compare eligibility, duration, career pathways, and offering colleges.
        </p>
      </header>

      <div className="bg-white border border-light-outline-variant rounded-lg p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative flex items-center">
          <SearchIcon className="w-4 h-4 text-light-on-surface-variant absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses (e.g. Computer Science, MBBS, BBA)..."
            className="w-full pl-9 pr-3 py-2.5 rounded border border-light-outline-variant bg-white text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
          />
        </div>
        <select
          value={stream}
          onChange={(e) => setStream(e.target.value)}
          className="md:col-span-3 px-3 py-2.5 rounded border border-light-outline-variant bg-white text-body-md focus:border-light-primary focus:outline-none"
        >
          <option value="">All Streams</option>
          {streams.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="md:col-span-3 px-3 py-2.5 rounded border border-light-outline-variant bg-white text-body-md focus:border-light-primary focus:outline-none"
        >
          <option value="">All Levels</option>
          <option value="UG">Undergraduate (UG)</option>
          <option value="PG">Postgraduate (PG)</option>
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
      ) : courses.length === 0 ? (
        <div className="p-10 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-center">
          <p className="font-title text-title-md text-light-on-surface">
            No matching courses found
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {courses.map((course) => (
            <article
              key={course.id}
              className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low text-light-primary font-label text-label-sm">
                  {course.stream}
                </span>
                <span className="font-mono text-xs text-light-on-surface-variant">
                  {course.level} · {course.duration}
                  {course.code ? ` · ${course.code}` : ''}
                </span>
              </div>

              <h2 className="font-headline text-headline-md text-light-on-surface">
                {course.name}
              </h2>

              {course.description && (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {course.description}
                </p>
              )}

              <div className="bg-light-surface-container-low p-3.5 rounded-md border border-light-outline-variant flex flex-col gap-1.5 text-body-sm">
                <div>
                  <span className="font-label text-label-sm text-light-on-surface">
                    Eligibility:{' '}
                  </span>
                  <span className="text-light-on-surface-variant">
                    {course.eligibility || 'Contact counselor for details'}
                  </span>
                </div>
                {course.feesRange && (
                  <div>
                    <span className="font-label text-label-sm text-light-on-surface">
                      Estimated Fees:{' '}
                    </span>
                    <span className="text-light-on-surface-variant">
                      {course.feesRange}
                    </span>
                  </div>
                )}
                {course.careerOptions && (
                  <div>
                    <span className="font-label text-label-sm text-light-on-surface">
                      Career Paths:{' '}
                    </span>
                    <span className="text-light-on-surface-variant">
                      {course.careerOptions}
                    </span>
                  </div>
                )}
              </div>

              {course.colleges && course.colleges.length > 0 && (
                <div className="flex flex-col gap-1.5 pt-1">
                  <span className="font-label text-label-sm text-light-on-surface">
                    Offered at:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {course.colleges.map((item) => (
                      <Link
                        key={item.id}
                        to={`/student/colleges/${item.college.id}`}
                        className="px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface text-light-primary font-label text-label-sm hover:border-light-primary transition-colors"
                      >
                        {item.college.shortName || item.college.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-auto pt-3 border-t border-light-outline-variant flex justify-end">
                <Link
                  to={`/student/inquiries?courseId=${course.id}`}
                  className="px-4 py-2 rounded bg-light-primary text-white font-label text-label-sm hover:bg-light-primary-container transition-colors"
                >
                  Inquire About Course
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
