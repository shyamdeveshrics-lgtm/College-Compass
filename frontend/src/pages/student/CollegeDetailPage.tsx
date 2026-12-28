import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  MapPinIcon,
  SpinnerIcon,
  VerifiedIcon,
} from '../../components/ui/Icons';
import { apiRequest } from '../../lib/api';
import type { ApiResponse, College } from '../../types/models';

export function CollegeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [college, setCollege] = useState<College | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    void apiRequest<ApiResponse<College>>(`/catalog/colleges/${id}`)
      .then((res) => {
        if (active) setCollege(res.data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load college.'
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <div className="py-20 flex justify-center">
        <SpinnerIcon className="w-8 h-8 text-light-primary animate-spin" />
      </div>
    );
  }

  if (error || !college) {
    return (
      <div className="flex flex-col gap-4">
        <div className="p-6 rounded-lg bg-light-error-container text-light-on-error-container border border-light-error/30">
          {error || 'College not found.'}
        </div>
        <Link
          to="/student/colleges"
          className="font-label text-label-md text-light-primary hover:underline"
        >
          ← Back to Explore Colleges
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Link
        to="/student/colleges"
        className="font-label text-label-md text-light-primary hover:underline w-fit"
      >
        ← Back to Explore Colleges
      </Link>

      {/* Hero Card */}
      <section className="bg-light-primary text-white rounded-lg p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col gap-2 max-w-3xl">
          <div className="flex flex-wrap gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-accent text-on-accent font-label text-label-sm">
              {college.category}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-white font-label text-label-sm">
              {college.type}
            </span>
            {college.accreditation && (
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-warm-cream font-label text-label-sm">
                {college.accreditation}
              </span>
            )}
          </div>
          <h1 className="font-display text-display-md-mobile sm:text-display-md">
            {college.name}
          </h1>
          <p className="inline-flex items-center gap-1.5 text-warm-cream/90 font-body text-body-md">
            <MapPinIcon className="w-4 h-4 shrink-0" />
            {college.address || `${college.city}, ${college.state}`}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            navigate(`/student/inquiries?collegeId=${college.id}`)
          }
          className="px-6 py-3 rounded bg-accent text-on-accent font-label text-label-lg hover:brightness-95 cursor-pointer shrink-0 transition"
        >
          Submit Admission Inquiry
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Overview */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <section className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              About the Institution
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {college.description ||
                'Contact your College Compass counselor for a detailed brochure and admission briefing.'}
            </p>

            {college.highlights?.length > 0 && (
              <ul className="mt-2 flex flex-col gap-2">
                {college.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 font-body text-body-sm text-light-on-surface"
                  >
                    <VerifiedIcon className="w-4 h-4 text-light-primary mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Available Courses ({college.courses?.length ?? 0})
            </h2>

            {!college.courses || college.courses.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Course mappings are being updated. Submit an inquiry for the
                latest course list.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {college.courses.map(({ id: linkId, course }) => (
                  <div
                    key={linkId}
                    className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1"
                  >
                    <span className="font-label text-label-sm text-light-primary">
                      {course.stream} · {course.level} · {course.duration}
                    </span>
                    <span className="font-title text-title-md text-light-on-surface">
                      {course.name}
                    </span>
                    {course.eligibility && (
                      <span className="font-body text-xs text-light-on-surface-variant">
                        {course.eligibility}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/student/inquiries?collegeId=${college.id}&courseId=${course.id}`
                        )
                      }
                      className="mt-2 w-fit font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                    >
                      Inquire for this course →
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sidebar Details */}
        <aside className="flex flex-col gap-4">
          <section className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3">
            <h3 className="font-headline text-headline-md text-light-on-surface">
              Quick Facts
            </h3>
            <dl className="flex flex-col gap-2.5 text-body-sm">
              <div>
                <dt className="text-light-on-surface-variant font-label text-label-sm">
                  Established
                </dt>
                <dd className="text-light-on-surface font-medium">
                  {college.establishedYear || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant font-label text-label-sm">
                  Estimated Fees
                </dt>
                <dd className="text-light-on-surface font-medium">
                  {college.feesRange || 'Contact counselor'}
                </dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant font-label text-label-sm">
                  Admission Criteria
                </dt>
                <dd className="text-light-on-surface">
                  {college.admissionCriteria || '10+2 merit & counseling'}
                </dd>
              </div>
            </dl>
          </section>

          <section className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col gap-2.5">
            <h3 className="font-headline text-headline-md text-light-on-surface">
              Contact Information
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Phone: {college.phone || '—'}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant break-all">
              Email: {college.email || '—'}
            </p>
            {college.website && (
              <a
                href={college.website}
                target="_blank"
                rel="noreferrer"
                className="font-label text-label-md text-light-primary hover:underline"
              >
                Visit official website →
              </a>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
