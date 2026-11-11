/**
 * OrganicBackground — Formas orgánicas de fondo (SVG propio, sin imágenes externas).
 * Degradados suaves coral/ámbar/terracota sobre crema.
 * Decorativo: aria-hidden.
 */
export default function OrganicBackground({ variant = 'soft' }) {
  const isSoft = variant === 'soft';

  return (
    <div className="organic-bg" aria-hidden="true">
      <svg className="organic-blob organic-blob-a" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M310,90 C420,60 540,120 560,240 C580,360 500,470 380,500 C260,530 130,490 90,380 C50,270 90,150 190,110 C230,95 270,98 310,90 Z"
          fill="url(#gradA)"
        />
        <defs>
          <linearGradient id="gradA" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E4584C" stopOpacity={isSoft ? 0.16 : 0.3} />
            <stop offset="100%" stopColor="#E8A33D" stopOpacity={isSoft ? 0.1 : 0.22} />
          </linearGradient>
        </defs>
      </svg>

      <svg className="organic-blob organic-blob-b" viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M250,40 C340,20 440,80 460,180 C480,280 420,380 320,420 C220,460 100,430 70,330 C40,230 70,120 160,70 C190,54 220,46 250,40 Z"
          fill="url(#gradB)"
        />
        <defs>
          <linearGradient id="gradB" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C96F4A" stopOpacity={isSoft ? 0.14 : 0.26} />
            <stop offset="100%" stopColor="#E4584C" stopOpacity={isSoft ? 0.08 : 0.18} />
          </linearGradient>
        </defs>
      </svg>

      {/* Trama andina punteada, muy sutil */}
      <svg className="organic-pattern" xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
        <pattern id="andean-dots" width="120" height="120" patternUnits="userSpaceOnUse">
          <g fill="currentColor" fillOpacity="0.5">
            <circle cx="10" cy="10" r="1.6" />
            <circle cx="50" cy="10" r="1.6" />
            <circle cx="90" cy="10" r="1.6" />
            <circle cx="30" cy="30" r="1.6" />
            <circle cx="70" cy="30" r="1.6" />
            <circle cx="110" cy="30" r="1.6" />
            <circle cx="10" cy="50" r="1.6" />
            <circle cx="50" cy="50" r="1.6" />
            <circle cx="90" cy="50" r="1.6" />
            <circle cx="30" cy="70" r="1.6" />
            <circle cx="70" cy="70" r="1.6" />
            <circle cx="110" cy="70" r="1.6" />
          </g>
        </pattern>
        <rect width="120" height="120" fill="url(#andean-dots)" />
      </svg>
    </div>
  );
}
