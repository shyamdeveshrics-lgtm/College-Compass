import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  CloseIcon,
  EditIcon,
  PlusIcon,
  SpinnerIcon,
  TrashIcon,
} from '../../components/ui/Icons';
import { ActiveBadge } from '../../components/ui/StatusBadge';
import { apiRequest } from '../../lib/api';
import type { ApiResponse, College, CourseSummary } from '../../types/models';

interface CollegeForm {
  name: string;
  shortName: string;
  city: string;
  state: string;
  type: string;
  category: string;
  accreditation: string;
  establishedYear: string;
  feesRange: string;
  website: string;
  email: string;
  phone: string;
  address: string;
  description: string;
  admissionCriteria: string;
  isFeatured: boolean;
  isActive: boolean;
  courseIds: string[];
}

const emptyForm: CollegeForm = {
  name: '',
  shortName: '',
  city: '',
  state: 'Tamil Nadu',
  type: 'Deemed University',
  category: 'Engineering',
  accreditation: '',
  establishedYear: '',
  feesRange: '',
  website: '',
  email: '',
  phone: '',
  address: '',
  description: '',
  admissionCriteria: '',
  isFeatured: false,
  isActive: true,
  courseIds: [],
};

export function AdminCollegesPage() {
  const [colleges, setColleges] = useState<College[]>([]);
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<College | null>(null);
  const [form, setForm] = useState<CollegeForm>(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [banner, setBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [colRes, crsRes] = await Promise.all([
        apiRequest<ApiResponse<College[]>>('/admin/colleges'),
        apiRequest<ApiResponse<CourseSummary[]>>('/admin/courses'),
      ]);
      setColleges(colRes.data);
      setCourses(crsRes.data);
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to load colleges.',
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadData(), 0);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (college: College) => {
    setEditing(college);
    setForm({
      name: college.name,
      shortName: college.shortName ?? '',
      city: college.city,
      state: college.state,
      type: college.type,
      category: college.category,
      accreditation: college.accreditation ?? '',
      establishedYear: college.establishedYear
        ? String(college.establishedYear)
        : '',
      feesRange: college.feesRange ?? '',
      website: college.website ?? '',
      email: college.email ?? '',
      phone: college.phone ?? '',
      address: college.address ?? '',
      description: college.description ?? '',
      admissionCriteria: college.admissionCriteria ?? '',
      isFeatured: college.isFeatured,
      isActive: college.isActive,
      courseIds: college.courses?.map((c) => c.course.id) ?? [],
    });
    setModalOpen(true);
  };

  const toggleCourse = (courseId: string) => {
    setForm((prev) => ({
      ...prev,
      courseIds: prev.courseIds.includes(courseId)
        ? prev.courseIds.filter((id) => id !== courseId)
        : [...prev.courseIds, courseId],
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setIsSaving(true);
    try {
      const payload = {
        ...form,
        establishedYear: form.establishedYear
          ? Number(form.establishedYear)
          : null,
      };
      if (editing) {
        await apiRequest(`/admin/colleges/${editing.id}`, {
          method: 'PUT',
          body: payload,
        });
        setBanner({ type: 'success', text: 'College updated successfully.' });
      } else {
        await apiRequest('/admin/colleges', {
          method: 'POST',
          body: payload,
        });
        setBanner({ type: 'success', text: 'College added successfully.' });
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save college.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (college: College) => {
    if (
      !window.confirm(
        `Delete "${college.name}"? This action cannot be undone.`
      )
    ) {
      return;
    }
    setBanner(null);
    try {
      await apiRequest(`/admin/colleges/${college.id}`, { method: 'DELETE' });
      setBanner({ type: 'success', text: `Deleted "${college.name}".` });
      await loadData();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete college.',
      });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-label text-label-sm text-admin-success uppercase tracking-wider">
            Institution Catalog
          </span>
          <h1 className="font-headline text-display-md-mobile sm:text-display-md text-admin-primary">
            College Management
          </h1>
          <p className="font-body text-body-md text-admin-muted">
            Add, update, and link courses for private colleges across Tamil
            Nadu.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-admin-gold text-admin-text font-label text-label-lg hover:brightness-95 cursor-pointer w-fit shadow-sm"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Add College</span>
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

      <section className="bg-admin-card border border-admin-border rounded-lg overflow-hidden shadow-[0_2px_10px_rgba(51,33,38,0.03)]">
        {isLoading ? (
          <div className="py-16 flex justify-center">
            <SpinnerIcon className="w-7 h-7 text-admin-primary animate-spin" />
          </div>
        ) : colleges.length === 0 ? (
          <p className="p-10 text-center text-admin-muted">
            No colleges listed yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-admin-sidebar border-b border-admin-border text-admin-text font-label text-label-sm">
                  <th className="p-4">College</th>
                  <th className="p-4">City</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Courses</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-border text-body-sm">
                {colleges.map((c) => (
                  <tr key={c.id} className="hover:bg-admin-bg/70">
                    <td className="p-4">
                      <p className="text-admin-text font-medium">{c.name}</p>
                      <p className="text-xs text-admin-muted">{c.type}</p>
                    </td>
                    <td className="p-4 text-admin-text">{c.city}</td>
                    <td className="p-4 text-admin-text">{c.category}</td>
                    <td className="p-4 text-admin-text tabular-nums">
                      {c._count?.courses ?? c.courses?.length ?? 0}
                    </td>
                    <td className="p-4">
                      <ActiveBadge isActive={c.isActive} theme="dark" />
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(c)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-admin-bg border border-admin-border text-admin-text font-label text-label-sm hover:border-admin-primary hover:text-admin-primary cursor-pointer"
                        >
                          <EditIcon className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(c)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-error/40 text-light-error font-label text-label-sm hover:bg-light-error-container cursor-pointer"
                        >
                          <TrashIcon className="w-3.5 h-3.5" /> Delete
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

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 bg-admin-text/50 p-4 flex items-center justify-center overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-admin-card border border-admin-border rounded-lg p-6 flex flex-col gap-4 my-auto max-h-[90vh] overflow-y-auto shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-admin-border pb-3">
              <h2 className="font-headline text-headline-md text-admin-primary">
                {editing ? 'Edit College' : 'Add College'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-admin-muted hover:text-admin-primary cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  College Name *
                </span>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Short Name
                </span>
                <input
                  value={form.shortName}
                  onChange={(e) =>
                    setForm({ ...form, shortName: e.target.value })
                  }
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  City *
                </span>
                <input
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Type
                </span>
                <input
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Category
                </span>
                <input
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Fees Range
                </span>
                <input
                  value={form.feesRange}
                  onChange={(e) =>
                    setForm({ ...form, feesRange: e.target.value })
                  }
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Accreditation
                </span>
                <input
                  value={form.accreditation}
                  onChange={(e) =>
                    setForm({ ...form, accreditation: e.target.value })
                  }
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
                  Email
                </span>
                <input
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Description
                </span>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <div className="sm:col-span-2 flex flex-col gap-2">
                <span className="font-label text-label-sm text-admin-muted">
                  Linked Courses
                </span>
                <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-3 rounded bg-admin-bg border border-admin-border">
                  {courses.map((course) => {
                    const checked = form.courseIds.includes(course.id);
                    return (
                      <label
                        key={course.id}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs cursor-pointer transition-colors ${
                          checked
                            ? 'bg-admin-primary border-admin-primary text-white'
                            : 'bg-admin-card border-admin-border text-admin-text hover:border-admin-primary'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCourse(course.id)}
                          className="accent-admin-gold"
                        />
                        {course.code || course.name}
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-5 sm:col-span-2">
                <label className="inline-flex items-center gap-2 text-body-sm text-admin-text cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) =>
                      setForm({ ...form, isFeatured: e.target.checked })
                    }
                    className="accent-admin-gold"
                  />
                  Featured on Student Dashboard
                </label>
                <label className="inline-flex items-center gap-2 text-body-sm text-admin-text cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) =>
                      setForm({ ...form, isActive: e.target.checked })
                    }
                    className="accent-admin-success"
                  />
                  Active
                </label>
              </div>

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
                  className="inline-flex items-center gap-2 px-5 py-2 rounded bg-admin-primary text-white hover:bg-admin-primary-hover font-label text-label-md cursor-pointer disabled:opacity-60 transition-colors"
                >
                  {isSaving && <SpinnerIcon className="w-4 h-4 animate-spin" />}
                  {editing ? 'Save Changes' : 'Add College'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
