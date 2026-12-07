import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Pencil, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ProjectItem } from '../data/projects';
import { ProjectImage } from './ProjectImage';

interface ProjectModalProps {
  project: ProjectItem | null;
  year: string;
  onUpdateYear: (projectId: string, nextYear: string) => void;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
}

export function ProjectModal({
  project,
  year,
  onUpdateYear,
  onClose,
  onNavigate,
}: ProjectModalProps) {
  const [isEditingYear, setIsEditingYear] = useState(false);
  const [draftYear, setDraftYear] = useState(year);
  const [activeVisual, setActiveVisual] = useState<0 | 1>(0);

  useEffect(() => {
    setDraftYear(year);
    setIsEditingYear(false);
    setActiveVisual(0);
  }, [project?.id, year]);

  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isEditingYear) {
          setIsEditingYear(false);
          setDraftYear(year);
        } else {
          onClose();
        }
      } else if (!isEditingYear && e.key === 'ArrowRight') {
        onNavigate('next');
      } else if (!isEditingYear && e.key === 'ArrowLeft') {
        onNavigate('prev');
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, isEditingYear, year, onClose, onNavigate]);

  const commitYear = () => {
    if (!project) return;
    const cleaned = draftYear.trim().slice(0, 12);
    if (cleaned.length > 0) {
      onUpdateYear(project.id, cleaned);
    } else {
      setDraftYear(year);
    }
    setIsEditingYear(false);
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={onClose}
        >
          <div className="min-h-full px-5 py-6 sm:px-8 sm:py-10 md:px-12">
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="mx-auto w-full max-w-5xl overflow-hidden border border-slate-200 bg-white text-slate-900 shadow-2xl"
            >
              {/* Chromatic top accent bar */}
              <div
                aria-hidden="true"
                className="h-1 w-full"
                style={{ backgroundColor: project.accentHex }}
              />

              {/* Top Modal Bar */}
              <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4 sm:px-10">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                  <span
                    className="tabular-nums font-semibold"
                    style={{ color: project.accentHex }}
                  >
                    {project.indexLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-slate-900">
                    {project.status}
                  </span>
                  <span aria-hidden="true">·</span>

                  {isEditingYear ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        commitYear();
                      }}
                      className="inline-flex items-center gap-1.5"
                    >
                      <label htmlFor="editable-project-year" className="sr-only">
                        Editar año del proyecto
                      </label>
                      <input
                        id="editable-project-year"
                        type="text"
                        value={draftYear}
                        onChange={(e) => setDraftYear(e.target.value)}
                        onBlur={commitYear}
                        autoFocus
                        maxLength={12}
                        className="w-16 border border-slate-300 bg-slate-50 px-2 py-0.5 text-xs tabular-nums text-slate-900 focus:border-slate-900 focus:outline-none"
                      />
                      <button
                        type="submit"
                        aria-label="Guardar año"
                        className="inline-flex h-6 w-6 items-center justify-center text-slate-600 transition-colors hover:text-slate-950"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsEditingYear(true)}
                      title="Editar año"
                      className="group inline-flex items-center gap-1.5 tabular-nums text-slate-700 transition-colors hover:text-slate-950 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-900"
                    >
                      <span>{year}</span>
                      <Pencil className="h-3 w-3 text-slate-400 transition-colors group-hover:text-slate-800" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar presentación del proyecto"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-slate-200 text-slate-600 transition-colors hover:border-slate-400 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Header & Lead */}
              <div className="px-6 pt-8 pb-8 sm:px-10 sm:pt-12">
                <h2
                  id="project-modal-title"
                  className="font-display text-3xl font-medium tracking-tight text-slate-950 text-balance sm:text-4xl md:text-5xl"
                >
                  {project.name}
                </h2>
                <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
                  {project.shortDescription}
                </p>
              </div>

              {/* Capturas Visuales Protagonistas */}
              <div className="px-6 sm:px-10">
                <div className="relative aspect-[16/10] w-full overflow-hidden border border-slate-200 bg-slate-50">
                  <ProjectImage
                    src={project.image}
                    alt={project.imageAlt}
                    title={project.name}
                    className={`h-full w-full object-cover object-top transition-transform duration-500 ease-out ${
                      activeVisual === 1
                        ? 'scale-[1.12] contrast-105'
                        : 'scale-100'
                    }`}
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent px-5 py-4">
                    <p className="text-xs text-white">
                      {project.visualNotes[activeVisual].caption}
                    </p>
                  </div>
                </div>

                {/* Visual View Selector */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
                  <div className="flex items-center gap-2">
                    {project.visualNotes.map((note, idx) => {
                      const isActive = activeVisual === idx;
                      return (
                        <button
                          key={note.detailLabel}
                          type="button"
                          onClick={() => setActiveVisual(idx as 0 | 1)}
                          style={
                            isActive
                              ? {
                                  backgroundColor: project.accentHex,
                                  color: '#ffffff',
                                }
                              : undefined
                          }
                          className={`px-3.5 py-2 text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-900 ${
                            isActive
                              ? 'font-medium'
                              : 'border border-slate-200 text-slate-600 hover:border-slate-400 hover:text-slate-950'
                          }`}
                        >
                          {note.detailLabel}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-xs text-slate-500">
                    Capturas del proyecto
                  </span>
                </div>
              </div>

              {/* Editorial Case Breakdown */}
              <div className="grid gap-10 px-6 py-10 sm:px-10 md:grid-cols-2 md:gap-x-12 md:gap-y-10">
                <section>
                  <h3
                    className="text-xs font-semibold tracking-[0.14em] uppercase"
                    style={{ color: project.accentHex }}
                  >
                    De qué trata
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                    {project.about}
                  </p>
                </section>

                <section>
                  <h3
                    className="text-xs font-semibold tracking-[0.14em] uppercase"
                    style={{ color: project.accentHex }}
                  >
                    Qué problema busca resolver
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                    {project.problem}
                  </p>
                </section>

                <section>
                  <h3
                    className="text-xs font-semibold tracking-[0.14em] uppercase"
                    style={{ color: project.accentHex }}
                  >
                    Qué desarrollé
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                    {project.whatIDeveloped}
                  </p>
                </section>

                <section>
                  <h3
                    className="text-xs font-semibold tracking-[0.14em] uppercase"
                    style={{ color: project.accentHex }}
                  >
                    Características principales
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                    {project.keyFeatures.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-3 border-b border-slate-100 pb-2.5 last:border-b-0 last:pb-0"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0"
                          style={{ backgroundColor: project.accentHex }}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              {/* Bottom Navigation (No external links) */}
              <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/70 px-6 py-5 sm:px-10">
                <button
                  type="button"
                  onClick={() => onNavigate('prev')}
                  className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-slate-600 transition-colors hover:text-slate-950 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-900"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Proyecto anterior</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('next')}
                  className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-slate-600 transition-colors hover:text-slate-950 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-900"
                >
                  <span>Siguiente proyecto</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.article>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
