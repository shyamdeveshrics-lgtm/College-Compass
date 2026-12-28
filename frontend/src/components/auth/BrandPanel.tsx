import logoUrl from '../../assets/college-compass-logo.png';
import { LockIcon, SupportAgentIcon, VerifiedIcon } from '../ui/Icons';

const valuePoints = [
  {
    icon: VerifiedIcon,
    title: 'Curated Private Institutions',
    description:
      'Explore leading private universities and colleges across Engineering, Medical, Allied Health, Arts & Management.',
  },
  {
    icon: SupportAgentIcon,
    title: 'Dedicated One-on-One Counseling',
    description:
      'Submit admission inquiries and track personalized guidance from your assigned counselor.',
  },
  {
    icon: LockIcon,
    title: 'Private, Counselor-Managed Access',
    description:
      'Every student account is provisioned by College Compass administrators to protect family privacy.',
  },
];

export function BrandPanel() {
  return (
    <aside className="lg:col-span-5 bg-light-primary text-light-on-primary p-gutter-lg sm:p-gutter-xl lg:p-12 flex flex-col justify-between gap-gutter-xl">
      <div className="flex flex-col gap-gutter-xl">
        {/* Brand Lockup */}
        <div className="flex items-center gap-gutter-md">
          <div className="w-16 h-16 rounded-md bg-light-surface-bright p-1.5 flex items-center justify-center shrink-0 border border-accent/40">
            <img
              src={logoUrl}
              alt="College Compass official emblem"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-headline text-headline-md text-light-on-primary tracking-tight">
              College Compass
            </span>
            <span className="font-label text-label-md text-accent">
              Tamil Nadu Admission Counseling
            </span>
          </div>
        </div>

        {/* Editorial Headline & Copy */}
        <div className="flex flex-col gap-gutter-md pt-gutter-md border-t border-light-on-primary/15">
          <h1 className="font-display text-display-md-mobile lg:text-display-md text-light-on-primary text-balance">
            Guiding Students Towards the Right College, Course &amp; Future.
          </h1>
          <p className="font-body text-body-lg text-warm-cream/90 text-pretty max-w-prose">
            A trusted private college admission and counseling platform for
            12th-grade graduates and their families across Tamil Nadu.
          </p>
        </div>

        {/* Structured Value Points */}
        <ul className="flex flex-col gap-gutter-md pt-gutter-sm">
          {valuePoints.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex items-start gap-gutter-sm">
              <Icon className="w-5 h-5 text-accent mt-0.5 shrink-0" />
              <div className="flex flex-col gap-0.5">
                <span className="font-title text-title-md text-light-on-primary">
                  {title}
                </span>
                <span className="font-body text-body-sm text-warm-cream/80">
                  {description}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Footer Attribution */}
      <footer className="pt-gutter-lg border-t border-light-on-primary/15 flex flex-wrap items-center justify-between gap-gutter-sm">
        <span className="font-body text-body-sm text-warm-cream/80">
          www.mycollegecompass.in
        </span>
        <span className="font-label text-label-sm text-accent">
          Academic Year 2026–27
        </span>
      </footer>
    </aside>
  );
}
