import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { AuthAlert } from '../../components/auth/AuthAlert';
import { SpinnerIcon } from '../../components/ui/Icons';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../lib/api';
import type { ApiResponse, StudentProfile } from '../../types/models';

const initialForm: StudentProfile = {
  fullName: '',
  email: '',
  phone: '',
  city: '',
  state: 'Tamil Nadu',
  currentEducation: '',
  graduationYear: 2026,
  boardOfStudy: '',
  percentage: '',
  preferredStream: '',
  preferredCity: '',
  parentName: '',
  parentPhone: '',
};

export function StudentProfilePage() {
  const { refreshUser } = useAuth();
  const [form, setForm] = useState<StudentProfile>(initialForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    void apiRequest<ApiResponse<StudentProfile>>('/student/profile')
      .then((res) => {
        if (!active) return;
        const p = res.data;
        setForm({
          fullName: p.fullName ?? '',
          email: p.email ?? '',
          phone: p.phone ?? '',
          city: p.city ?? '',
          state: p.state ?? 'Tamil Nadu',
          currentEducation: p.currentEducation ?? '',
          graduationYear: p.graduationYear ?? null,
          boardOfStudy: p.boardOfStudy ?? '',
          percentage: p.percentage ?? '',
          preferredStream: p.preferredStream ?? '',
          preferredCity: p.preferredCity ?? '',
          parentName: p.parentName ?? '',
          parentPhone: p.parentPhone ?? '',
        });
      })
      .catch((err) => {
        if (active) {
          setFeedback({
            variant: 'error',
            title: 'Failed to load profile',
            message: err instanceof Error ? err.message : 'Try again later.',
          });
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    setIsSaving(true);

    try {
      await apiRequest<ApiResponse<StudentProfile>>('/student/profile', {
        method: 'PUT',
        body: {
          ...form,
          graduationYear: form.graduationYear || null,
        },
      });
      await refreshUser();
      setFeedback({
        variant: 'success',
        title: 'Profile Saved',
        message: 'Your personal and academic details have been updated.',
      });
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Update Failed',
        message:
          err instanceof Error ? err.message : 'Unable to save profile.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 flex justify-center">
        <SpinnerIcon className="w-8 h-8 text-light-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <header className="flex flex-col gap-1">
        <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
          Account Information
        </span>
        <h1 className="font-headline text-display-md-mobile sm:text-display-md text-light-on-surface">
          My Profile
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Keep your academic and family contact details current so counselors
          can recommend the best colleges.
        </p>
      </header>

      {feedback && <AuthAlert alert={feedback} />}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col gap-6"
      >
        {/* Personal */}
        <section className="flex flex-col gap-4">
          <h2 className="font-headline text-headline-md text-light-on-surface pb-2 border-b border-light-outline-variant">
            Personal &amp; Contact Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">Full Name *</span>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="px-3 py-2.5 rounded border border-light-outline-variant text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">Email Address</span>
              <input
                type="email"
                value={form.email ?? ''}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="px-3 py-2.5 rounded border border-light-outline-variant text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">Phone Number</span>
              <input
                type="tel"
                value={form.phone ?? ''}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98401 XXXXX"
                className="px-3 py-2.5 rounded border border-light-outline-variant text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">City</span>
              <input
                type="text"
                value={form.city ?? ''}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Chennai"
                className="px-3 py-2.5 rounded border border-light-outline-variant text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">State</span>
              <input
                type="text"
                value={form.state ?? ''}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="px-3 py-2.5 rounded border border-light-outline-variant text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
          </div>
        </section>

        {/* Academic */}
        <section className="flex flex-col gap-4">
          <h2 className="font-headline text-headline-md text-light-on-surface pb-2 border-b border-light-outline-variant">
            Academic Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">Current Education</span>
              <input
                type="text"
                value={form.currentEducation ?? ''}
                onChange={(e) =>
                  setForm({ ...form, currentEducation: e.target.value })
                }
                placeholder="12th Grade — Bio-Maths"
                className="px-3 py-2.5 rounded border border-light-outline-variant text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">Board of Study</span>
              <input
                type="text"
                value={form.boardOfStudy ?? ''}
                onChange={(e) =>
                  setForm({ ...form, boardOfStudy: e.target.value })
                }
                placeholder="TN State Board / CBSE"
                className="px-3 py-2.5 rounded border border-light-outline-variant text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">Graduation Year</span>
              <input
                type="number"
                value={form.graduationYear ?? ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    graduationYear: e.target.value
                      ? Number(e.target.value)
                      : null,
                  })
                }
                placeholder="2026"
                className="px-3 py-2.5 rounded border border-light-outline-variant text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">
                Percentage / Cutoff
              </span>
              <input
                type="text"
                value={form.percentage ?? ''}
                onChange={(e) =>
                  setForm({ ...form, percentage: e.target.value })
                }
                placeholder="e.g. 91% / 184 Cutoff"
                className="px-3 py-2.5 rounded border border-light-outline-variant text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">Preferred Stream</span>
              <select
                value={form.preferredStream ?? ''}
                onChange={(e) =>
                  setForm({ ...form, preferredStream: e.target.value })
                }
                className="px-3 py-2.5 rounded border border-light-outline-variant bg-white text-body-md focus:border-light-primary focus:outline-none"
              >
                <option value="">Select stream</option>
                <option value="Engineering">Engineering</option>
                <option value="Medical">Medical</option>
                <option value="Allied Health">Allied Health</option>
                <option value="Management">Management</option>
                <option value="Arts & Science">Arts &amp; Science</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">Preferred City</span>
              <input
                type="text"
                value={form.preferredCity ?? ''}
                onChange={(e) =>
                  setForm({ ...form, preferredCity: e.target.value })
                }
                placeholder="Chennai, Coimbatore, Vellore..."
                className="px-3 py-2.5 rounded border border-light-outline-variant text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
          </div>
        </section>

        {/* Guardian */}
        <section className="flex flex-col gap-4">
          <h2 className="font-headline text-headline-md text-light-on-surface pb-2 border-b border-light-outline-variant">
            Parent / Guardian Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">Parent Name</span>
              <input
                type="text"
                value={form.parentName ?? ''}
                onChange={(e) =>
                  setForm({ ...form, parentName: e.target.value })
                }
                className="px-3 py-2.5 rounded border border-light-outline-variant text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">Parent Phone</span>
              <input
                type="tel"
                value={form.parentPhone ?? ''}
                onChange={(e) =>
                  setForm({ ...form, parentPhone: e.target.value })
                }
                className="px-3 py-2.5 rounded border border-light-outline-variant text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
          </div>
        </section>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-light-primary text-white font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 cursor-pointer transition-colors"
          >
            {isSaving && <SpinnerIcon className="w-4 h-4 animate-spin" />}
            <span>{isSaving ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
