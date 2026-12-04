import Link from "next/link";
import { Fragment } from "react";
import {
  ArrowDown,
  ArrowRight,
  Check,
  ClipboardCheck,
  Layers3,
  UsersRound,
  Workflow,
} from "lucide-react";

import PublicLandingTabs from "@/components/public/public-landing-tabs";
import PublicZohoErpSection from "@/components/public/public-zoho-erp-section";

const workflowSteps = [
  {
    icon: Layers3,
    title: "Define the Process",
    description: "Bring clarity to how every task should be performed.",
  },
  {
    icon: ClipboardCheck,
    title: "Establish SOPs",
    description: "Create standard procedures for consistent execution.",
  },
  {
    icon: Workflow,
    title: "Automate Workflows",
    description: "Connect teams, eliminate repetitive work and reduce manual dependency.",
  },
  {
    icon: UsersRound,
    title: "Build Organisational Culture",
    description: "Develop accountability, transparency and continuous improvement.",
  },
];

const factoryInvestments = [
  "Machinery",
  "Manpower",
  "Infrastructure",
  "Skills and years of experience",
];

const operationalGaps = [
  "Disconnected processes",
  "Communication gaps",
  "Manual coordination",
  "Limited operational visibility",
];

const industryVoices = [
  "Textile and apparel veterans with 30-40 years of experience",
  "Brand owners and fashion entrepreneurs",
  "CFOs and finance professionals",
  "Production managers and factory management teams",
  "Merchandising, sourcing and procurement professionals",
];

const services = [
  {
    title: "Custom apparel ERP development",
    promise: "Your ERP. Your process.",
    detail: "Custom workflows for the way your apparel business plans, buys, makes and sells.",
  },
  {
    title: "Apparel ERP audit",
    promise: "Find the gaps before they become habits.",
    detail: "Review configuration, data handoffs, reporting and day-to-day controls.",
  },
  {
    title: "SOPs and industry benchmarks",
    promise: "Make good practice repeatable.",
    detail: "Create apparel-specific procedures and practical benchmarks for the work.",
  },
  {
    title: "Employee training",
    promise: "Train the team behind the system.",
    detail: "Hands-on learning shaped around real roles, tasks and apparel workflows.",
  },
  {
    title: "System building and monitoring",
    promise: "Built with care. Kept in view.",
    detail: "Plan, configure and monitor ERP systems with clear ownership and follow-up.",
  },
  {
    title: "ERP-based SOP implementation",
    promise: "Put the SOP where the work happens.",
    detail: "Translate approved procedures into practical ERP steps, checks and handoffs.",
  },
  {
    title: "Job-profile-based ERP actions",
    promise: "The right action for every role.",
    detail: "Align responsibilities and system actions with approved job profiles.",
  },
  {
    title: "Internal and external audit support",
    promise: "Be ready before the review begins.",
    detail: "Prepare records, teams and follow-up actions for internal and external audits.",
  },
  {
    title: "Apparel-specific audits",
    promise: "Audits that understand the garment journey.",
    detail: "Review controls across product, material, factory and fulfilment workflows.",
  },
  {
    title: "Safety, sustainability and standards readiness",
    promise: "Standards in view. Evidence in order.",
    detail: "Readiness and corrective-action support for apparel safety and sustainability, including ZDHC chemical programmes, GOTS and SA8000 requirements.",
  },
];

export default function HomeLandingPage() {
  return (
    <main className="min-h-dvh bg-[var(--erp-bg)] text-[var(--erp-text)]">
      <PublicLandingTabs
          tabs={[
            {
              value: "about",
              label: "About us",
              hash: "impact",
              children: (
                <>
        <section
          id="impact"
          className="scroll-mt-8 space-y-12 py-12 sm:space-y-16 sm:py-16"
          aria-labelledby="about-story-heading"
        >
          <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
            <div>
              <p className="erp-eyebrow">Our story</p>
              <h1
                id="about-story-heading"
                className="mt-4 text-4xl font-semibold leading-[1.04] tracking-[-0.05em] sm:text-5xl lg:text-6xl"
              >
                Born Inside Factories. Built Around{" "}
                <span className="text-[var(--erp-brand)]">How They Work.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-[var(--erp-muted)] sm:text-lg sm:leading-8">
                We didn&apos;t start by building another ERP software. We started
                by understanding the problems inside garment factories.
              </p>
            </div>
            <blockquote className="rounded-3xl border border-[var(--erp-border)] bg-[var(--erp-brand-soft)] p-6 sm:p-8">
              <p className="erp-eyebrow">What we learned</p>
              <p className="mt-4 text-2xl font-semibold leading-tight tracking-[-0.03em] sm:text-3xl">
                Every factory has its own way of working. No two factories
                operate exactly alike.
              </p>
              <p className="mt-4 text-sm leading-6 text-[var(--erp-muted)]">
                Different workflows, processes, teams, management styles and
                operational requirements mean one fixed, standardised system
                cannot fit every factory.
              </p>
            </blockquote>
          </div>

          <section
            className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center"
            aria-labelledby="operational-gap-heading"
          >
            <div>
              <p className="erp-eyebrow">Why we built CredenceCraft</p>
              <h2
                id="operational-gap-heading"
                className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl"
              >
                Great factories. Disconnected operations.
              </h2>
              <p className="mt-4 text-sm leading-7 text-[var(--erp-muted)] sm:text-base">
                Indian garment factories have invested enormous value in their
                machinery, people, infrastructure, skills and experience. Yet
                many still face communication gaps, manual coordination and
                limited operational visibility.
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-stretch">
              <div className="rounded-2xl border border-[var(--erp-border)] bg-[var(--erp-brand-soft)] p-5 sm:p-6">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--erp-brand)]">
                  What factories have built
                </h3>
                <ul className="mt-5 space-y-3">
                  {factoryInvestments.map((investment) => (
                    <li key={investment} className="flex items-center gap-3 text-sm font-medium">
                      <Check
                        size={16}
                        className="shrink-0 text-[var(--erp-brand)]"
                        aria-hidden="true"
                      />
                      {investment}
                    </li>
                  ))}
                </ul>
              </div>
              <div
                className="flex items-center justify-center text-[var(--erp-brand)]"
                aria-hidden="true"
              >
                <ArrowRight size={20} className="hidden md:block" />
                <ArrowDown size={20} className="md:hidden" />
              </div>
              <div className="rounded-2xl border border-[var(--erp-border)] bg-[var(--erp-surface-soft)] p-5 sm:p-6">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--erp-muted)]">
                  What still gets in the way
                </h3>
                <ul className="mt-5 space-y-3">
                  {operationalGaps.map((gap) => (
                    <li key={gap} className="flex items-center gap-3 text-sm font-medium">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--erp-muted)]"
                        aria-hidden="true"
                      />
                      {gap}
                    </li>
                  ))}
                </ul>
                <p className="mt-5 border-t border-[var(--erp-border)] pt-4 text-xs leading-5 text-[var(--erp-muted)]">
                  Even in the AI era, this fundamental operational gap
                  continues to exist.
                </p>
              </div>
            </div>
          </section>

          <section
            className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start"
            aria-labelledby="journey-heading"
          >
            <div>
              <p className="erp-eyebrow">Our journey</p>
              <h2
                id="journey-heading"
                className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl"
              >
                We learned from the people who know the work.
              </h2>
              <p className="mt-4 text-sm leading-7 text-[var(--erp-muted)] sm:text-base">
                We spent time inside garment factories, observing real
                operations and understanding actual challenges. We listened,
                discussed and studied how different organisations operate.
              </p>
            </div>
            <ol className="relative space-y-0">
              <span
                className="absolute bottom-4 left-4 top-4 w-px bg-[var(--erp-border)]"
                aria-hidden="true"
              />
              {industryVoices.map((voice, index) => (
                <li
                  key={voice}
                  className="relative grid grid-cols-[2rem_minmax(0,1fr)] gap-4 pb-5 last:pb-0"
                >
                  <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--erp-border)] bg-[var(--erp-surface)] text-xs font-semibold text-[var(--erp-brand)]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="pt-1 text-sm font-medium leading-6 sm:text-base">
                    {voice}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <section
            className="overflow-hidden rounded-3xl border border-[var(--erp-border)] bg-[var(--erp-surface)] shadow-[var(--erp-shadow)]"
            aria-labelledby="built-heading"
          >
            <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
              <div className="p-6 sm:p-8">
                <p className="erp-eyebrow">What we built</p>
                <h2
                  id="built-heading"
                  className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl"
                >
                  An apparel ERP foundation that leaves room for how you work.
                </h2>
                <p className="mt-4 text-sm leading-7 text-[var(--erp-muted)] sm:text-base">
                  That journey led to CredenceCraft. We developed a strong ERP
                  foundation for apparel manufacturing and business operations.
                </p>
                <p className="mt-5 text-lg font-semibold leading-7 text-[var(--erp-brand)]">
                  The foundation is structured. The implementation is customised.
                </p>
              </div>
              <div className="flex flex-col items-stretch justify-center gap-3 bg-[var(--erp-brand-soft)] p-6 sm:p-8 lg:flex-row lg:items-center">
                <div className="flex-1 rounded-2xl border border-[var(--erp-border)] bg-[var(--erp-surface)] p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--erp-muted)]">
                    Structured foundation
                  </p>
                  <p className="mt-3 text-base font-semibold leading-6">
                    Apparel manufacturing and business operations
                  </p>
                </div>
                <span
                  className="flex shrink-0 items-center justify-center text-[var(--erp-brand)]"
                  aria-hidden="true"
                >
                  <ArrowRight size={20} className="hidden lg:block" />
                  <ArrowDown size={20} className="lg:hidden" />
                </span>
                <div className="flex-1 rounded-2xl border border-[var(--erp-border)] bg-[var(--erp-surface)] p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--erp-brand)]">
                    Customer-specific implementation
                  </p>
                  <p className="mt-3 text-sm leading-6 text-[var(--erp-muted)]">
                    Workflows, processes, automation and modules shaped around
                    how each customer operates.
                  </p>
                </div>
              </div>
            </div>
            <p className="border-t border-[var(--erp-border)] bg-[var(--erp-surface-soft)] p-6 text-sm leading-7 sm:p-8 sm:text-base">
              We don&apos;t ask factories to change their entire way of working
              to fit software. We build around their operational reality while
              helping them establish better systems, stronger processes and
              greater visibility.
            </p>
          </section>

          <section
            className="rounded-3xl bg-[var(--erp-brand)] p-6 text-white sm:p-8 lg:p-10"
            aria-labelledby="belief-heading"
          >
            <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--erp-brand-soft)]">
                  Our belief
                </p>
                <h2
                  id="belief-heading"
                  className="mt-4 max-w-3xl text-2xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl"
                >
                  Technology should adapt to the business, not force the
                  business to adapt to technology.
                </h2>
              </div>
              <p className="text-sm leading-7 text-white/85 sm:text-base">
                Our goal is not simply to digitise factory operations. It is to
                help apparel organisations build connected processes, establish
                operational discipline, improve accountability and make better
                use of the resources they have already invested in.
              </p>
            </div>
            <div className="mt-8 border-t border-white/25 pt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--erp-brand-soft)]">
                Our vision for the Indian apparel industry
              </p>
              <p className="mt-3 max-w-5xl text-xl font-semibold leading-tight sm:text-3xl">
                A stronger industry, built on connected processes, operational
                discipline and the experience already inside every factory.
              </p>
            </div>
          </section>
        </section>
                </>
              ),
            },
            {
              value: "how-it-works",
              label: "How it works",
              hash: "workflow",
              children: (
                <>
        <section
          id="workflow"
          className="scroll-mt-8 py-12 sm:py-16"
          aria-labelledby="workflow-heading"
        >
          <div className="max-w-4xl">
            <p className="text-sm font-semibold text-[var(--erp-brand)] sm:text-base">
              Don&apos;t just manage people. Build systems that help people perform better.
            </p>
            <h2
              id="workflow-heading"
              className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl lg:text-5xl"
            >
              Build Systems. Automate Processes.{" "}
              <span className="text-[var(--erp-brand)]">
                Create a Stronger Organisation.
              </span>
            </h2>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--erp-muted)] sm:text-base">
              Move beyond people-dependent operations. Establish clear
              processes, standardise execution and build an organisation that
              runs with visibility, accountability and consistency.
            </p>
          </div>
          <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-stretch">
            {workflowSteps.map(({ icon: Icon, title, description }, index) => (
              <Fragment key={title}>
                <article className="min-w-0 flex-1 rounded-2xl border border-[var(--erp-border)] bg-[var(--erp-surface)] p-5 shadow-[var(--erp-shadow)]">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--erp-brand-soft)] text-[var(--erp-brand)]">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold text-[var(--erp-muted)]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-5 text-base font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--erp-muted)]">
                    {description}
                  </p>
                </article>
                {index < workflowSteps.length - 1 && (
                  <span
                    className="flex h-6 shrink-0 items-center justify-center text-[var(--erp-brand)] lg:h-auto"
                    aria-hidden="true"
                  >
                    <ArrowRight size={18} className="hidden lg:block" />
                    <ArrowDown size={18} className="lg:hidden" />
                  </span>
                )}
              </Fragment>
            ))}
          </div>
        </section>

                </>
              ),
            },
            {
              value: "services",
              label: "Services",
              hash: "services",
              children: (
                <>
        <section
          id="services"
          className="scroll-mt-8 py-12 sm:py-16"
          aria-labelledby="services-heading"
        >
          <h2
            id="services-heading"
            className="text-4xl font-semibold leading-tight tracking-[-0.04em] text-[var(--erp-brand)] sm:text-5xl lg:text-6xl"
          >
            Beyond the software
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map(({ title, promise, detail }, index) => (
              <article
                key={title}
                className={`rounded-2xl border border-[var(--erp-border)] bg-[var(--erp-surface)] p-5 shadow-[var(--erp-shadow)] ${index === services.length - 1 ? "lg:col-start-2" : ""}`}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--erp-muted)]">
                  Service {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-4 text-base font-semibold leading-6">{title}</h3>
                <p className="mt-2 text-sm font-semibold text-[var(--erp-brand)]">{promise}</p>
                <p className="mt-3 text-sm leading-6 text-[var(--erp-muted)]">{detail}</p>
              </article>
            ))}
          </div>
          <p className="mt-5 max-w-4xl text-xs leading-5 text-[var(--erp-muted)]">
            Standards support focuses on readiness, evidence and corrective
            actions. Certification and independent verification decisions
            remain with the applicable authorized bodies.
          </p>
        </section>
                </>
              ),
            },
            {
              value: "zoho-apparel-erp",
              label: "Zoho Apparel ERP",
              hash: "zoho-apparel-erp",
              wide: true,
              children: <PublicZohoErpSection />,
            },
            {
              value: "terms",
              label: "Terms",
              hash: "terms",
              children: (
                <>
        <section id="terms" className="mb-10 scroll-mt-8 rounded-3xl border border-[var(--erp-border)] bg-[var(--erp-surface)] p-6 shadow-[var(--erp-shadow)] sm:mb-14 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="erp-eyebrow">The clear version</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em]">Terms and conditions</h2>
            </div>
            <p className="text-xs text-[var(--erp-muted)]">Last updated September 20, 2026</p>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              ["Using Credence Craft", "Credence Craft is a workspace for authorized fashion and manufacturing teams. By using the service, you agree to provide accurate account information, keep your access details private, and use the workspace only for lawful business operations."],
              ["Your data and responsibility", "Your organization remains responsible for the accuracy, permissions and lawful use of the information entered into the service. You should give access only to people who need it and review permissions as your team changes."],
              ["Service use", "Do not reverse engineer, misuse, disrupt, or attempt unauthorized access to the service. We may update features to improve security and reliability, and we will communicate material changes through appropriate channels."],
              ["Questions", "For questions about these terms or your workspace, please contact the Credence Craft support team through your account."],
            ].map(([title, detail]) => (
              <article key={title} className="rounded-2xl bg-[var(--erp-surface-soft)] p-5">
                <h3 className="text-sm font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--erp-muted)]">{detail}</p>
              </article>
            ))}
          </div>
        </section>
                </>
              ),
            },
          ]}
        />

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--erp-border)] py-6 text-xs text-[var(--erp-muted)]">
          <p>Credence Craft · Apparel operations, connected.</p>
          <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer navigation">
            <a href="#impact" className="hover:text-[var(--erp-text)]">About</a>
            <Link href="/how-it-works" className="hover:text-[var(--erp-text)]">How it works</Link>
            <a href="#terms" className="hover:text-[var(--erp-text)]">Terms</a>
          </nav>
        </footer>
      </div>
    </main>
  );
}
