import { useState } from 'react';

interface ProjectImageProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
}

export function ProjectImage({
  src,
  alt,
  title,
  className = '',
}: ProjectImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-white p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="mb-3 h-7 w-7 text-slate-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 15l5-5 4 4 3-3 6 6" />
        </svg>
        <span className="font-display text-xs tracking-[0.2em] uppercase text-slate-500">
          {title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
