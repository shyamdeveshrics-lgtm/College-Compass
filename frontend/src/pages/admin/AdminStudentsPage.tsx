import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  CloseIcon,
  EditIcon,
  PlusIcon,
  SearchIcon,
  SpinnerIcon,
} from '../../components/ui/Icons';
import { ActiveBadge } from '../../components/ui/StatusBadge';
import { apiRequest, formatDate } from '../../lib/api';
import type { ApiResponse, StudentRecord } from '../../types/models';

interface StudentFormState {
  username: string;
  password: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  currentEducation: string;
  graduationYear: string;
  preferredStream: string;
  parentName: string;
  parentPhone: string;
}

const emptyForm: StudentFormState = {
  username: '',
  password: '',
  fullName: '',
  email: '',
  phone: '',
  city: '',
  currentEducation: '',
  graduationYear: '2026',
  preferredStream: 'Engineering',
  parentName: '',
  parentPhone: '',
};

export function AdminStudentsPage() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StudentRecord | null>(null);
  const [form, setForm] = useState<StudentFormState>(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [banner, setBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const loadStudents = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter) params.set('status', statusFilter);
      const q = params.toString() ? `?${params.toString()}` : '';
      const res = await apiRequest<ApiResponse<StudentRecord[]>>(
        `/admin/students${q}`
      );
      setStudents(res.data);
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to load students.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const t = window.setTimeout(() => void loadStudents(), 200);
    return () => window.clearTimeout(t);
  }, [loadStudents]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (student: StudentRecord) => {
    setEditing(student);
    const p = student.studentProfile;
    setForm({
      username: student.username,
      password: '',
      fullName: p?.fullName ?? student.fullName ?? '',
      email: p?.email ?? student.email ?? '',
      phone: p?.phone ?? '',
      city: p?.city ?? '',
      currentEducation: p?.currentEducation ?? '',
      graduationYear: p?.graduationYear ? String(p.graduationYear) : '',
      preferredStream: p?.preferredStream ?? '',
      parentName: p?.parentName ?? '',
      parentPhone: p?.parentPhone ?? '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);
    setIsSaving(true);

    try {
      if (editing) {
        await apiRequest(`/admin/students/${editing.id}`, {
          method: 'PUT',
          body: {
            fullName: form.fullName,
            email: form.email || null,
            phone: form.phone || null,
            city: form.city || null,
            currentEducation: form.currentEducation || null,
            graduationYear: form.graduationYear
              ? Number(form.graduationYear)
              : null,
            preferredStream: form.preferredStream || null,
            parentName: form.parentName || null,
            parentPhone: form.parentPhone || null,
            newPassword: form.password || undefined,
          },
        });
        setBanner({ type: 'success', text: 'Student account updated.' });
      } else {
        await apiRequest('/admin/students', {
          method: 'POST',
          body: {
            ...form,
            graduationYear: form.graduationYear
              ? Number(form.graduationYear)
              : null,
          },
        });
        setBanner({
          type: 'success',
          text: `Student account "${form.username}" created successfully.`,
        });
      }
      setModalOpen(false);
      await loadStudents();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save student.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (student: StudentRecord) => {
    setBanner(null);
    try {
      await apiRequest(`/admin/students/${student.id}/status`, {
        method: 'PATCH',
        body: { isActive: !student.isActive },
      });
      setBanner({
        type: 'success',
        text: `Account "${student.username}" ${
          student.isActive ? 'deactivated' : 'activated'
        }.`,
      });
      await loadStudents();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update status.',
      });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-label text-label-sm text-admin-success uppercase tracking-wider">
            Account Provisioning
          </span>
          <h1 className="font-headline text-display-md-mobile sm:text-display-md text-admin-primary">
            Student Management
          </h1>
          <p className="font-body text-body-md text-admin-muted">
            Create private student accounts, update details, and manage access.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-admin-gold text-admin-text font-label text-label-lg hover:brightness-95 cursor-pointer transition w-fit shadow-sm"
        >
          <PlusIcon className="w-4 h-4" />
          <span>New Student Account</span>
        </button>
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

      {/* Search & Filter */}
      <div className="bg-admin-card border border-admin-border rounded-lg p-4 grid grid-cols-1 md:grid-cols-12 gap-3 shadow-[0_2px_10px_rgba(51,33,38,0.03)]">
        <div className="md:col-span-9 relative flex items-center">
          <SearchIcon className="w-4 h-4 text-admin-muted absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, username, city, or phone..."
            className="w-full pl-9 pr-3 py-2.5 rounded bg-admin-bg border border-admin-border text-admin-text placeholder:text-admin-muted focus:border-admin-primary focus:outline-none text-body-md"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="md:col-span-3 px-3 py-2.5 rounded bg-admin-bg border border-admin-border text-admin-text text-body-md focus:border-admin-primary focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <section className="bg-admin-card border border-admin-border rounded-lg overflow-hidden shadow-[0_2px_10px_rgba(51,33,38,0.03)]">
        {isLoading ? (
          <div className="py-16 flex justify-center">
            <SpinnerIcon className="w-7 h-7 text-admin-primary animate-spin" />
          </div>
        ) : students.length === 0 ? (
          <p className="p-10 text-center text-admin-muted font-body text-body-md">
            No student accounts found. Click &ldquo;New Student Account&rdquo;
            to create one.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-admin-sidebar border-b border-admin-border text-admin-text font-label text-label-sm">
                  <th className="p-4">Student</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4">Stream / City</th>
                  <th className="p-4">Inquiries</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Created</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-border text-body-sm">
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-admin-bg/70">
                    <td className="p-4">
                      <p className="text-admin-text font-medium">
                        {s.studentProfile?.fullName || s.fullName || s.username}
                      </p>
                      <p className="font-mono text-xs text-admin-muted">
                        {s.username}
                      </p>
                    </td>
                    <td className="p-4 text-admin-text">
                      <p>{s.studentProfile?.phone || '—'}</p>
                      <p className="text-xs text-admin-muted">
                        {s.studentProfile?.email || s.email || '—'}
                      </p>
                    </td>
                    <td className="p-4 text-admin-text">
                      <p>{s.studentProfile?.preferredStream || '—'}</p>
                      <p className="text-xs text-admin-muted">
                        {s.studentProfile?.city || '—'}
                      </p>
                    </td>
                    <td className="p-4 text-admin-text tabular-nums">
                      {s._count?.inquiries ?? 0}
                    </td>
                    <td className="p-4">
                      <ActiveBadge isActive={s.isActive} theme="dark" />
                    </td>
                    <td className="p-4 text-admin-muted whitespace-nowrap">
                      {formatDate(s.createdAt)}
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(s)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-admin-bg border border-admin-border text-admin-text font-label text-label-sm hover:border-admin-primary hover:text-admin-primary cursor-pointer"
                        >
                          <EditIcon className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleStatus(s)}
                          className={`px-2.5 py-1.5 rounded font-label text-label-sm cursor-pointer border ${
                            s.isActive
                              ? 'border-light-error/40 text-light-error hover:bg-light-error-container'
                              : 'border-admin-success/40 text-admin-success hover:bg-admin-success/10'
                          }`}
                        >
                          {s.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-admin-text/50 p-4 flex items-center justify-center overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-admin-card border border-admin-border rounded-lg p-6 flex flex-col gap-5 my-auto shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-admin-border pb-3">
              <h2 className="font-headline text-headline-md text-admin-primary">
                {editing
                  ? `Edit Student: ${editing.username}`
                  : 'Create Student Account'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded text-admin-muted hover:text-admin-primary cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {!editing && (
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-admin-muted">
                    Username *
                  </span>
                  <input
                    required
                    value={form.username}
                    onChange={(e) =>
                      setForm({ ...form, username: e.target.value })
                    }
                    placeholder="cc_stu_2026_001"
                    className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                  />
                </label>
              )}

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  {editing ? 'Reset Password (optional)' : 'Temporary Password *'}
                </span>
                <input
                  type="password"
                  required={!editing}
                  minLength={6}
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder={editing ? 'Leave blank to keep current' : 'Min 6 characters'}
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Full Name *
                </span>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) =>
                    setForm({ ...form, fullName: e.target.value })
                  }
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Email
                </span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Phone
                </span>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  City
                </span>
                <input
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Preferred Stream
                </span>
                <select
                  value={form.preferredStream}
                  onChange={(e) =>
                    setForm({ ...form, preferredStream: e.target.value })
                  }
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                >
                  <option value="">Select</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Medical">Medical</option>
                  <option value="Allied Health">Allied Health</option>
                  <option value="Management">Management</option>
                  <option value="Arts & Science">Arts &amp; Science</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Graduation Year
                </span>
                <input
                  type="number"
                  value={form.graduationYear}
                  onChange={(e) =>
                    setForm({ ...form, graduationYear: e.target.value })
                  }
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Parent Name
                </span>
                <input
                  value={form.parentName}
                  onChange={(e) =>
                    setForm({ ...form, parentName: e.target.value })
                  }
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Parent Phone
                </span>
                <input
                  value={form.parentPhone}
                  onChange={(e) =>
                    setForm({ ...form, parentPhone: e.target.value })
                  }
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-admin-border">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded border border-admin-border text-admin-text hover:bg-admin-bg font-label text-label-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded bg-admin-primary text-white font-label text-label-md hover:bg-admin-primary-hover disabled:opacity-60 cursor-pointer transition-colors"
                >
                  {isSaving && <SpinnerIcon className="w-4 h-4 animate-spin" />}
                  <span>
                    {editing ? 'Save Changes' : 'Create Student'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
