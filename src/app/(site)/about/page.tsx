import type { Metadata } from "next";
import Link from "next/link";
import { ProfileAvatar } from "@/components/profile-avatar";
import {
  CertificationList,
  EducationList,
  ExperienceList,
  PortfolioSection,
  ProfileCard,
  ProjectGrid,
  ResumeCard,
  SkillGroups,
} from "@/components/portfolio-sections";
import {
  getPublicCertifications,
  getPublicEducation,
  getPublicExperiences,
  getPublicProfile,
  getPublicProjects,
  getPublicSkills,
  getResumeObjectPath,
} from "@/lib/data/portfolio";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "About" };

const sections = [
  { id: "experience", label: "Experience", href: "/experience" },
  { id: "education", label: "Education", href: "/education" },
  { id: "skills", label: "Skills", href: "/skills" },
  { id: "projects", label: "Projects", href: "/projects" },
  { id: "resume", label: "Resume", href: "/resume" },
];

function FullPageLink({ href }: { href: string }) {
  return (
    <Link href={href} className="text-primary text-sm hover:underline">
      Full page →
    </Link>
  );
}

export default async function AboutPage() {
  const [
    profile,
    experiences,
    education,
    skills,
    projects,
    certifications,
    resumePath,
  ] = await Promise.all([
    getPublicProfile(),
    getPublicExperiences(),
    getPublicEducation(),
    getPublicSkills(),
    getPublicProjects(),
    getPublicCertifications(),
    getResumeObjectPath(),
  ]);

  return (
    <div className="space-y-12">
      <header className="border-border/60 bg-card/60 relative overflow-hidden rounded-3xl border p-6 shadow-[0_28px_70px_-48px_rgba(15,23,42,0.55)] sm:p-8">
        <div
          aria-hidden="true"
          className="bg-primary/10 absolute -top-24 -right-20 h-64 w-64 rounded-full blur-3xl"
        />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-primary mb-2 text-[11px] font-semibold tracking-[0.18em] uppercase">
              About
            </p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              A little about me
            </h1>
            <p className="text-muted-foreground mt-2 max-w-xl">
              My portfolio at a glance: experience, education, skills, projects
              and resume.
            </p>
          </div>
          <ProfileAvatar
            profile={profile}
            className="h-20 w-20 shrink-0 sm:h-28 sm:w-28"
          />
        </div>
      </header>

      <ProfileCard profile={profile} />

      <nav
        aria-label="Portfolio sections"
        className="bg-card/70 ring-border/60 rounded-2xl p-4 ring-1"
      >
        <p className="text-muted-foreground mb-2 text-[11px] font-semibold tracking-[0.18em] uppercase">
          On this page
        </p>
        <ul className="flex flex-wrap gap-2 text-sm">
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="text-muted-foreground hover:border-primary/40 hover:text-primary border-border/70 bg-background/60 block rounded-full border px-3 py-1.5 font-medium transition-colors"
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <PortfolioSection
        id="experience"
        title="Experience"
        description="Roles, responsibilities and technologies."
        action={<FullPageLink href="/experience" />}
      >
        <ExperienceList experiences={experiences} />
      </PortfolioSection>

      <PortfolioSection
        id="education"
        title="Education"
        description="Academic background."
        action={<FullPageLink href="/education" />}
      >
        <EducationList items={education} />
      </PortfolioSection>

      <PortfolioSection
        id="skills"
        title="Skills"
        description="Tools and technologies I work with."
        action={<FullPageLink href="/skills" />}
      >
        <SkillGroups skills={skills} />
      </PortfolioSection>

      <PortfolioSection
        id="projects"
        title="Projects"
        description="Selected work and experiments."
        action={<FullPageLink href="/projects" />}
      >
        <ProjectGrid projects={projects} />
      </PortfolioSection>

      <PortfolioSection
        id="resume"
        title="Resume"
        description="A PDF copy of the current resume."
        action={<FullPageLink href="/resume" />}
      >
        <div className="mx-auto max-w-2xl">
          <ResumeCard profile={profile} resumePath={resumePath} />
        </div>
      </PortfolioSection>

      <PortfolioSection
        id="certifications"
        title="Certifications"
        description="Credentials behind the work."
      >
        <CertificationList certifications={certifications} />
      </PortfolioSection>
    </div>
  );
}
