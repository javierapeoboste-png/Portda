import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ParticleCatHero } from './components/ParticleCatHero';
import { ProjectImage } from './components/ProjectImage';
import { ProjectModal } from './components/ProjectModal';
import {
  PROJECTS,
  type ProjectItem,
  type ProjectStatus,
} from './data/projects';

type FilterOption = 'Todos' | ProjectStatus;

const FILTER_OPTIONS: { label: string; value: FilterOption }[] = [
  { label: 'Todos', value: 'Todos' },
  { label: 'Terminados', value: 'Terminado' },
  { label: 'En desarrollo', value: 'En desarrollo' },
  { label: 'Experimentales', value: 'Experimental' },
];

const YEARS_STORAGE_KEY = 'javiera_toledo_project_years_v1';

export default function App() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [pageProgress, setPageProgress] = useState(0);
  const [headerElevated, setHeaderElevated] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterOption>('Todos');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null,
  );

  const [projectYears, setProjectYears] = useState<Record<string, string>>(
    () => {
      const defaults: Record<string, string> = {};
      for (const p of PROJECTS) {
        defaults[p.id] = p.defaultYear;
      }
      try {
        const stored = localStorage.getItem(YEARS_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as Record<string, string>;
          return { ...defaults, ...parsed };
        }
      } catch {
        // Ignore storage errors
      }
      return defaults;
    },
  );

  useEffect(() => {
    let rafPending = false;
    const handleScroll = () => {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(() => {
        const vh = window.innerHeight || 1;
        const y = window.scrollY;
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - vh,
        );
        const heroProgress = Math.min(1, Math.max(0, y / (vh * 0.92)));
        setScrollProgress(heroProgress);
        setPageProgress(Math.min(1, Math.max(0, y / maxScroll)));
        setHeaderElevated(y > 32);
        rafPending = false;
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleUpdateYear = useCallback(
    (projectId: string, nextYear: string) => {
      setProjectYears((prev) => {
        const updated = { ...prev, [projectId]: nextYear };
        try {
          localStorage.setItem(YEARS_STORAGE_KEY, JSON.stringify(updated));
        } catch {
          // Ignore storage errors
        }
        return updated;
      });
    },
    [],
  );

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'Todos') return PROJECTS;
    return PROJECTS.filter((p) => p.status === activeFilter);
  }, [activeFilter]);

  const selectedProject: ProjectItem | null = useMemo(
    () => PROJECTS.find((p) => p.id === selectedProjectId) ?? null,
    [selectedProjectId],
  );

  const handleNavigateModal = useCallback(
    (direction: 'prev' | 'next') => {
      if (!selectedProjectId) return;
      const list = filteredProjects.length > 0 ? filteredProjects : PROJECTS;
      const currentIdx = list.findIndex((p) => p.id === selectedProjectId);
      if (currentIdx === -1) {
        setSelectedProjectId(list[0].id);
        return;
      }
      const nextIdx =
        direction === 'next'
          ? (currentIdx + 1) % list.length
          : (currentIdx - 1 + list.length) % list.length;
      setSelectedProjectId(list[nextIdx].id);
    },
    [selectedProjectId, filteredProjects],
  );

  const scrollToProjects = () => {
    const el = document.getElementById('proyectos');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Cohesive Top Scroll Hairline */}
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-40 h-[2px] bg-slate-100"
      >
        <div
          className="h-full origin-left bg-gradient-to-r from-orange-600 via-indigo-600 to-sky-500 transition-transform duration-75"
          style={{ transform: `scaleX(${pageProgress})` }}
        />
      </div>

      {/* Minimalist White Header (no backdrop-filter over WebGL canvas) */}
      <header
        className={`fixed inset-x-0 top-0 z-30 transition-colors duration-300 ${
          headerElevated
            ? 'border-b border-slate-200 bg-white/95'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4 sm:px-10">
          <a
            href="#inicio"
            className="font-display text-sm font-semibold tracking-[0.18em] uppercase text-slate-950 whitespace-nowrap shrink-0 transition-colors hover:text-orange-600 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-orange-600"
          >
            Javiera Toledo
          </a>

          <nav aria-label="Navegación principal" className="flex items-center">
            <a
              href="#proyectos"
              className="group relative py-2 text-sm font-medium text-slate-700 transition-colors hover:text-orange-600 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-orange-600"
            >
              <span>Proyectos</span>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-1 h-px origin-left scale-x-0 bg-orange-600 transition-transform duration-200 group-hover:scale-x-100"
              />
            </a>
          </nav>
        </div>
      </header>

      <main>
        {/* HERO — Crisp White Canvas + 3D Ginger-and-White Seated Particle Cat */}
        <section
          id="inicio"
          className="relative flex h-[100svh] min-h-[640px] w-full flex-col justify-between overflow-hidden bg-white pt-16 pb-5 sm:pt-20 sm:pb-8"
        >
          {/* Soft cohesive studio wash behind the 3D cat so white fur & orange stripes pop cleanly */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              background: [
                'radial-gradient(ellipse 42% 42% at 50% 49%, rgba(226, 217, 206, 0.42) 0%, rgba(234, 88, 12, 0.08) 46%, transparent 74%)',
                'radial-gradient(ellipse 60% 50% at 18% 30%, rgba(79, 70, 229, 0.06) 0%, transparent 60%)',
                'radial-gradient(ellipse 55% 45% at 84% 68%, rgba(14, 165, 233, 0.06) 0%, transparent 60%)',
              ].join(', '),
            }}
          />

          {/* Subtle Editorial Side Frame Hairlines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-20 bottom-10 z-0 mx-auto max-w-6xl border-x border-slate-200/70 sm:inset-x-10"
          />

          {/* Band 1: Top Identity Lockup (Zero Overlap) */}
          <div
            className="relative z-20 mx-auto w-full max-w-6xl shrink-0 px-6 pt-2 text-center sm:px-10 sm:pt-3"
            style={{
              opacity: Math.max(0, 1 - scrollProgress * 1.6),
            }}
          >
            <motion.div
              initial={{ y: 8 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            >
              <h1 className="font-display text-2xl font-medium tracking-[0.34em] uppercase text-slate-950 sm:text-3xl md:text-[2.15rem]">
                JAVIERA{' '}
                <span className="text-orange-600">TOLEDO</span>
              </h1>
              <p className="mt-2 text-[11px] tracking-[0.14em] text-slate-500 sm:text-xs">
                Desarrolladora digital · Creatividad · Tecnología · Inteligencia
                artificial
              </p>
            </motion.div>
          </div>

          {/* Band 2: Dedicated Central 3D Particle Cat Stage */}
          <div className="relative z-10 min-h-0 w-full flex-1">
            <ErrorBoundary
              fallback={
                <div className="flex h-full w-full items-center justify-center text-xs tracking-[0.2em] uppercase text-slate-400">
                  JAVIERA TOLEDO · ESPACIO DIGITAL
                </div>
              }
            >
              <ParticleCatHero scrollProgress={scrollProgress} />
            </ErrorBoundary>
          </div>

          {/* Band 3: Lower Editorial Manifesto & Cohesive CTA */}
          <div
            className="relative z-20 mx-auto w-full max-w-4xl shrink-0 px-6 pt-1 text-center sm:px-10"
            style={{
              opacity: Math.max(0, 1 - scrollProgress * 1.4),
            }}
          >
            <motion.div
              initial={{ y: 10 }}
              animate={{ y: 0 }}
              transition={{
                duration: 0.75,
                delay: 0.1,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <p className="font-serif text-[1.5rem] font-medium leading-tight text-slate-950 text-balance sm:text-3xl md:text-[2.35rem]">
                “Construyo <span className="text-orange-600 italic">ideas</span>
                . Creo{' '}
                <span className="text-indigo-600 italic">experiencias</span>.
                Desarrollo{' '}
                <span className="text-sky-600 italic">tecnología</span>.”
              </p>
              <p className="mx-auto mt-2.5 max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-sm">
                Un espacio donde reúno mis proyectos digitales, plataformas web,
                experimentos tecnológicos y desarrollos con inteligencia
                artificial.
              </p>

              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={scrollToProjects}
                  className="inline-flex min-h-[42px] items-center gap-2.5 bg-slate-950 px-6 py-2 text-xs font-medium tracking-wide text-white transition-colors duration-200 hover:bg-orange-600 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
                >
                  <span>Explora mis proyectos</span>
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* SELECTED PROJECTS SECTION */}
        <section
          id="proyectos"
          className="border-t border-slate-200 bg-slate-50/70"
        >
          <div className="mx-auto max-w-6xl px-6 py-24 sm:px-10 sm:py-32">
            <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <h2 className="font-display text-3xl font-medium tracking-tight text-slate-950 text-balance sm:text-4xl md:text-[3rem]">
                  Proyectos{' '}
                  <span className="text-orange-600">seleccionados.</span>
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                  Una colección de ideas, plataformas y experiencias digitales
                  que he desarrollado o estoy construyendo.
                </p>
              </div>

              {/* Interactive State Filter Controls */}
              <div
                role="tablist"
                aria-label="Filtrar proyectos por estado"
                className="flex flex-wrap items-center gap-1 border border-slate-200 bg-white p-1 self-start md:self-auto"
              >
                {FILTER_OPTIONS.map((opt) => {
                  const active = activeFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveFilter(opt.value)}
                      className={`min-h-[38px] px-3.5 py-1.5 text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-900 ${
                        active
                          ? 'bg-slate-950 text-white font-medium'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clean White + Color Editorial Grid */}
            <div className="mt-14 grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2">
              {filteredProjects.map((project, index) => {
                const year = projectYears[project.id] ?? project.defaultYear;
                return (
                  <motion.article
                    key={project.id}
                    initial={{ y: 14 }}
                    whileInView={{ y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{
                      duration: 0.45,
                      delay: Math.min(index * 0.05, 0.2),
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="group flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedProjectId(project.id)}
                      className="relative flex w-full flex-col overflow-hidden border border-slate-200 bg-white text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-900/5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-900"
                    >
                      {/* Bespoke Project Accent Top Bar */}
                      <div
                        aria-hidden="true"
                        className="h-[3px] w-full transition-opacity duration-300 opacity-85 group-hover:opacity-100"
                        style={{ backgroundColor: project.accentHex }}
                      />

                      <div className="p-4 sm:p-5">
                        {/* Protagonist Full-Color Visual */}
                        <div className="relative aspect-[16/10] w-full overflow-hidden border border-slate-200/80 bg-slate-100">
                          <ProjectImage
                            src={project.image}
                            alt={project.imageAlt}
                            title={project.name}
                            className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                          />
                        </div>

                        {/* Zero-Pill Unboxed Metadata */}
                        <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                          <span
                            className="tabular-nums font-semibold"
                            style={{ color: project.accentHex }}
                          >
                            {project.indexLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{project.category}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              project.status === 'Terminado'
                                ? 'font-medium text-emerald-700'
                                : project.status === 'En desarrollo'
                                  ? 'font-medium text-orange-700'
                                  : 'font-medium text-indigo-700 italic'
                            }
                          >
                            {project.status}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums text-slate-700">
                            {year}
                          </span>
                        </div>

                        {/* Project Title & Action */}
                        <div className="mt-2.5 flex items-baseline justify-between gap-4">
                          <h3 className="font-display text-xl font-medium tracking-tight text-slate-950 transition-colors sm:text-2xl">
                            {project.name}
                          </h3>
                          <span
                            className="inline-flex items-center gap-1.5 text-xs font-semibold transition-opacity group-hover:opacity-100 opacity-85 whitespace-nowrap shrink-0"
                            style={{ color: project.accentHex }}
                          >
                            <span>Explorar</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </div>

                        {/* Short Description */}
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                          {project.shortDescription}
                        </p>
                      </div>
                    </button>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ABOUT THIS PORTFOLIO SECTION */}
        <section
          aria-labelledby="about-heading"
          className="border-t border-slate-200 bg-white"
        >
          <div className="mx-auto max-w-6xl px-6 py-24 sm:px-10 sm:py-28">
            <div className="grid gap-8 md:grid-cols-12 md:gap-12">
              <div className="md:col-span-5">
                <h2
                  id="about-heading"
                  className="font-display text-2xl font-medium tracking-tight text-slate-950 text-balance sm:text-3xl md:text-4xl"
                >
                  Siempre construyendo{' '}
                  <span className="text-orange-600">algo nuevo.</span>
                </h2>
              </div>
              <div className="md:col-span-7">
                <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                  Me interesa explorar cómo la tecnología, el diseño y la
                  inteligencia artificial pueden convertirse en experiencias
                  digitales útiles. Este espacio reúne parte de mis ideas,
                  proyectos y experimentos.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* MINIMALIST FOOTER */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-6 py-10 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-10">
          <p>© 2026 Javiera Toledo. Creado con curiosidad.</p>
          <p className="text-slate-600">
            © 2026 — Un espacio de creación digital.
          </p>
        </div>
      </footer>

      {/* EXPANDED PROJECT PRESENTATION */}
      <ProjectModal
        project={selectedProject}
        year={
          selectedProject
            ? (projectYears[selectedProject.id] ?? selectedProject.defaultYear)
            : ''
        }
        onUpdateYear={handleUpdateYear}
        onClose={() => setSelectedProjectId(null)}
        onNavigate={handleNavigateModal}
      />
    </div>
  );
}
