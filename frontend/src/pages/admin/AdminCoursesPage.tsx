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

interface CourseForm {
  name: string;
  code: string;
  stream: string;
  level: string;
  duration: string;
  eligibility: string;
  feesRange: string;
  description: string;
  careerOptions: string;
  isActive: boolean;
  collegeIds: string[];
}

const emptyForm: CourseForm = {
  name: '',
  code: '',
  stream: 'Engineering',
  level: 'UG',
  duration: '4 Years',
  eligibility: '',
  feesRange: '',
  description: '',
  careerOptions: '',
  isActive: true,
  collegeIds: [],
};

export function AdminCoursesPage() {
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [colleges, setColleges] = useState<College[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CourseSummary | null>(null);
  const [form, setForm] = useState<CourseForm>(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [banner, setBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [crsRes, colRes] = await Promise.all([
        apiRequest<ApiResponse<CourseSummary[]>>('/admin/courses'),
        apiRequest<ApiResponse<College[]>>('/admin/colleges'),
      ]);
      setCourses(crsRes.data);
      setColleges(colRes.data);
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to load courses.',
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

  const openEdit = (course: CourseSummary) => {
    setEditing(course);
    setForm({
      name: course.name,
      code: course.code ?? '',
      stream: course.stream,
      level: course.level,
      duration: course.duration,
      eligibility: course.eligibility ?? '',
      feesRange: course.feesRange ?? '',
      description: course.description ?? '',
      careerOptions: course.careerOptions ?? '',
      isActive: course.isActive !== false,
      collegeIds: course.colleges?.map((c) => c.college.id) ?? [],
    });
    setModalOpen(true);
  };

  const toggleCollege = (collegeId: string) => {
    setForm((prev) => ({
      ...prev,
      collegeIds: prev.collegeIds.includes(collegeId)
        ? prev.collegeIds.filter((id) => id !== collegeId)
        : [...prev.collegeIds, collegeId],
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setIsSaving(true);
    try {
      if (editing) {
        await apiRequest(`/admin/courses/${editing.id}`, {
          method: 'PUT',
          body: form,
        });
        setBanner({ type: 'success', text: 'Course updated successfully.' });
      } else {
        await apiRequest('/admin/courses', {
          method: 'POST',
          body: form,
        });
        setBanner({ type: 'success', text: 'Course added successfully.' });
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save course.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (course: CourseSummary) => {
    if (!window.confirm(`Delete "${course.name}"?`)) return;
    setBanner(null);
    try {
      await apiRequest(`/admin/courses/${course.id}`, { method: 'DELETE' });
      setBanner({ type: 'success', text: `Deleted "${course.name}".` });
      await loadData();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete course.',
      });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-label text-label-sm text-admin-success uppercase tracking-wider">
            Academic Programs
          </span>
          <h1 className="font-headline text-display-md-mobile sm:text-display-md text-admin-primary">
            Course Management
          </h1>
          <p className="font-body text-body-md text-admin-muted">
            Manage courses and associate them with partner colleges.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-admin-gold text-admin-text font-label text-label-lg hover:brightness-95 cursor-pointer w-fit shadow-sm"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Add Course</span>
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
        ) : courses.length === 0 ? (
          <p className="p-10 text-center text-admin-muted">
            No courses added yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-admin-sidebar border-b border-admin-border text-admin-text font-label text-label-sm">
                  <th className="p-4">Course</th>
                  <th className="p-4">Stream</th>
                  <th className="p-4">Level / Duration</th>
                  <th className="p-4">Colleges</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-border text-body-sm">
                {courses.map((course) => (
                  <tr
                    key={course.id}
                    className="hover:bg-admin-bg/70"
                  >
                    <td className="p-4">
                      <p className="text-admin-text font-medium">{course.name}</p>
                      <p className="font-mono text-xs text-admin-muted">
                        {course.code || '—'}
                      </p>
                    </td>
                    <td className="p-4 text-admin-text">{course.stream}</td>
                    <td className="p-4 text-admin-text">
                      {course.level} · {course.duration}
                    </td>
                    <td className="p-4 text-admin-text tabular-nums">
                      {course._count?.colleges ?? course.colleges?.length ?? 0}
                    </td>
                    <td className="p-4">
                      <ActiveBadge
                        isActive={course.isActive !== false}
                        theme="dark"
                      />
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(course)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-admin-bg border border-admin-border text-admin-text font-label text-label-sm hover:border-admin-primary hover:text-admin-primary cursor-pointer"
                        >
                          <EditIcon className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(course)}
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
            className="w-full max-w-2xl bg-admin-card border border-admin-border rounded-lg p-6 flex flex-col gap-4 my-auto max-h-[90vh] overflow-y-auto shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-admin-border pb-3">
              <h2 className="font-headline text-headline-md text-admin-primary">
                {editing ? 'Edit Course' : 'Add Course'}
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
                  Course Name *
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
                  Code
                </span>
                <input
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  placeholder="BE-CSE"
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Stream *
                </span>
                <select
                  value={form.stream}
                  onChange={(e) => setForm({ ...form, stream: e.target.value })}
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                >
                  <option value="Engineering">Engineering</option>
                  <option value="Medical">Medical</option>
                  <option value="Allied Health">Allied Health</option>
                  <option value="Management">Management</option>
                  <option value="Arts & Science">Arts &amp; Science</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Level
                </span>
                <select
                  value={form.level}
                  onChange={(e) => setForm({ ...form, level: e.target.value })}
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                >
                  <option value="UG">UG</option>
                  <option value="PG">PG</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Duration
                </span>
                <input
                  value={form.duration}
                  onChange={(e) =>
                    setForm({ ...form, duration: e.target.value })
                  }
                  className="px-3 py-2 rounded bg-admin-bg border border-admin-border text-admin-text text-body-sm focus:border-admin-primary focus:outline-none"
                />
              </label>

              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="font-label text-label-sm text-admin-muted">
                  Eligibility
                </span>
                <input
                  value={form.eligibility}
                  onChange={(e) =>
                    setForm({ ...form, eligibility: e.target.value })
                  }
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
                  Offering Colleges
                </span>
                <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-3 rounded bg-admin-bg border border-admin-border">
                  {colleges.map((college) => {
                    const checked = form.collegeIds.includes(college.id);
                    return (
                      <label
                        key={college.id}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs cursor-pointer transition-colors ${
                          checked
                            ? 'bg-admin-primary border-admin-primary text-white'
                            : 'bg-admin-card border-admin-border text-admin-text hover:border-admin-primary'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCollege(college.id)}
                          className="accent-admin-gold"
                        />
                        {college.shortName || college.name}
                      </label>
                    );
                  })}
                </div>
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
                  {editing ? 'Save Changes' : 'Add Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
