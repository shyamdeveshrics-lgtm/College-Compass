import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { CloseIcon, SearchIcon, SpinnerIcon } from '../../components/ui/Icons';
import { InquiryStatusBadge } from '../../components/ui/StatusBadge';
import { apiRequest, formatDate } from '../../lib/api';
import type { ApiResponse, Inquiry, InquiryStatus } from '../../types/models';

const statuses: InquiryStatus[] = [
  'PENDING',
  'UNDER_REVIEW',
  'COUNSELOR_ASSIGNED',
  'WAITING_LIST',
  'JOINED',
  'CLOSED',
];

export function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState<Inquiry | null>(null);
  const [status, setStatus] = useState<InquiryStatus>('PENDING');
  const [assignedCounselor, setAssignedCounselor] = useState('');
  const [adminResponse, setAdminResponse] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [banner, setBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const loadInquiries = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter) params.set('status', statusFilter);
      const q = params.toString() ? `?${params.toString()}` : '';
      const res = await apiRequest<ApiResponse<Inquiry[]>>(
        `/admin/inquiries${q}`
      );
      setInquiries(res.data);
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to load inquiries.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const t = window.setTimeout(() => void loadInquiries(), 200);
    return () => window.clearTimeout(t);
  }, [loadInquiries]);

  const openManage = (inq: Inquiry) => {
    setSelected(inq);
    setStatus(inq.status);
    setAssignedCounselor(inq.assignedCounselor ?? '');
    setAdminResponse(inq.adminResponse ?? '');
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setIsSaving(true);
    setBanner(null);
    try {
      await apiRequest(`/admin/inquiries/${selected.id}`, {
        method: 'PATCH',
        body: {
          status,
          assignedCounselor: assignedCounselor.trim() || null,
          adminResponse: adminResponse.trim() || null,
        },
      });
      setSelected(null);
      setBanner({
        type: 'success',
        text: `Inquiry ${selected.referenceCode} updated.`,
      });
      await loadInquiries();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update inquiry.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header>
        <span className="font-label text-label-sm text-admin-success uppercase tracking-wider">
          Admission Pipeline
        </span>
        <h1 className="font-headline text-display-md-mobile sm:text-display-md text-admin-primary">
          Inquiry Management
        </h1>
        <p className="font-body text-body-md text-admin-muted">
          Review student inquiries, assign counselors, update statuses, and send
          responses.
        </p>
      </header>

      {banner && (
        <div
          className={`p-4 rounded-md border font-body text-body-sm ${
            banner.type === 'success'
              ? 'bg-admin-success/10 border-admin-success/30 text-admin-success'
              : 'bg-light-error-container border-light-error/30 text-light-on-error-container'
          }`}
        >
          {banner.text}
        </div>
      )}

      <div className="bg-admin-card border border-admin-border rounded-lg p-4 grid grid-cols-1 md:grid-cols-12 gap-3 shadow-[0_2px_10px_rgba(51,33,38,0.03)]">
        <div className="md:col-span-8 relative flex items-center">
          <SearchIcon className="w-4 h-4 text-admin-muted absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference ID, student, college, or course..."
            className="w-full pl-9 pr-3 py-2.5 rounded bg-admin-bg border border-admin-border text-admin-text placeholder:text-admin-muted focus:border-admin-primary focus:outline-none text-body-md"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="md:col-span-4 px-3 py-2.5 rounded bg-admin-bg border border-admin-border text-admin-text text-body-md focus:border-admin-primary focus:outline-none"
        >
          <option value="">All Statuses</option>
          {statuses.map((st) => (
            <option key={st} value={st}>
              {st.replace('_', ' ')}
            </option>
          ))}
        </select>
      </div>

      <section className="bg-admin-card border border-admin-border rounded-lg overflow-hidden shadow-[0_2px_10px_rgba(51,33,38,0.03)]">
        {isLoading ? (
          <div className="py-16 flex justify-center">
            <SpinnerIcon className="w-7 h-7 text-admin-primary animate-spin" />
          </div>
        ) : inquiries.length === 0 ? (
          <p className="p-10 text-center text-admin-muted">
            No inquiries match your filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-admin-sidebar border-b border-admin-border text-admin-text font-label text-label-sm">
                  <th className="p-4">Student</th>
                  <th className="p-4">College / Course</th>
                  <th className="p-4">Counselor</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-border text-body-sm">
                {inquiries.map((inq) => (
                  <tr
                    key={inq.id}
                    className="hover:bg-admin-bg/70"
                  >
                    <td className="p-4">
                      <p className="text-admin-text font-medium">
                        {inq.student?.studentProfile?.fullName ||
                          inq.student?.fullName ||
                          inq.student?.username}
                      </p>
                      <p className="font-mono text-xs text-admin-muted">
                        {inq.referenceCode}
                      </p>
                    </td>
                    <td className="p-4">
                      <p className="text-admin-text">
                        {inq.college?.shortName ||
                          inq.college?.name ||
                          inq.preferredCollegeText}
                      </p>
                      <p className="text-xs text-admin-muted">
                        {inq.course?.name || inq.preferredCourseText}
                      </p>
                    </td>
                    <td className="p-4 text-admin-muted">
                      {inq.assignedCounselor || 'Unassigned'}
                    </td>
                    <td className="p-4 text-admin-muted whitespace-nowrap">
                      {formatDate(inq.createdAt)}
                    </td>
                    <td className="p-4">
                      <InquiryStatusBadge status={inq.status} theme="dark" />
                    </td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() => openManage(inq)}
                        className="px-3 py-1.5 rounded bg-admin-primary text-white font-label text-label-sm hover:bg-admin-primary-hover cursor-pointer transition-colors"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 bg-admin-text/50 p-4 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-admin-card border border-admin-border rounded-lg p-6 flex flex-col gap-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-admin-border pb-3">
              <div>
                <h2 className="font-headline text-headline-md text-admin-primary">
                  Update Inquiry
                </h2>
                <p className="font-mono text-xs text-admin-muted">
                  {selected.referenceCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1 text-admin-muted hover:text-admin-primary cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            {selected.message && (
              <div className="p-3 rounded bg-admin-bg border border-admin-border text-body-sm text-admin-text">
                <p className="font-label text-label-sm text-admin-muted mb-1">
                  Student Message
                </p>
                {selected.message}
              </div>
            )}

            <form onSubmit={handleSave} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Status
                </span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as InquiryStatus)}
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                >
                  {statuses.map((st) => (
                    <option key={st} value={st}>
                      {st.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Assigned Counselor
                </span>
                <input
                  value={assignedCounselor}
                  onChange={(e) => setAssignedCounselor(e.target.value)}
                  placeholder="e.g. Ms. Revathi Nair"
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Administrative Response (visible to student)
                </span>
                <textarea
                  rows={3}
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.target.value)}
                  placeholder="Share next steps, fee info, or counseling instructions..."
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <div className="flex justify-end gap-3 pt-2 border-t border-admin-border">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded border border-admin-border text-admin-text hover:bg-admin-bg font-label text-label-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded bg-admin-primary text-white hover:bg-admin-primary-hover font-label text-label-md cursor-pointer disabled:opacity-60 transition-colors"
                >
                  {isSaving && <SpinnerIcon className="w-4 h-4 animate-spin" />}
                  Save Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
