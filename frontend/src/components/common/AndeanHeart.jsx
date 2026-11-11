/**
 * AndeanHeart ❤️ — Motivo visual propio de Sumac Sonqo
 * Corazón estilizado con motivos andinos geométricos sutiles
 * (líneas escalonadas inspiradas en textiles andinos).
 *
 * Props:
 *  - size: número en px (default 48)
 *  - animated: latido sutil (default false)
 *  - variant: 'solid' | 'outline' | 'duotone'
 */

const TERRACOTA = '#C96F4A';
const CORAL = '#E4584C';
const AMBAR = '#E8A33D';
const CREMA = '#FBF7F0';

export default function AndeanHeart({ size = 48, animated = false, variant = 'duotone', title = 'Sumac Sonqo', ...rest }) {
  const scale = size / 100; // viewBox base 100x100

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      className={animated ? 'andean-heart-beat' : undefined}
      style={{ transform: `scale(${scale})`, transformOrigin: 'center', ...rest.style }}
      {...rest}
    >
      {/* Contorno del corazón con orgánica suave */}
      <path
        d="M50 88
           C 30 72, 12 58, 12 39
           C 12 24, 24 14, 37 14
           C 44 14, 48 17, 50 22
           C 52 17, 56 14, 63 14
           C 76 14, 88 24, 88 39
           C 88 58, 70 72, 50 88 Z"
        fill={variant === 'outline' ? 'none' : variant === 'duotone' ? CORAL : CORAL}
        fillOpacity={variant === 'duotone' ? 0.16 : 1}
        stroke={CORAL}
        strokeWidth={variant === 'outline' ? 3.5 : 0}
      />

      {/* Mitad derecha sólida en degradado cálido (solo duotone) */}
      {variant === 'duotone' && (
        <path
          d="M50 88
             C 70 72, 88 58, 88 39
             C 88 24, 76 14, 63 14
             C 56 14, 52 17, 50 22
             Z"
          fill={TERRACOTA}
          fillOpacity={0.55}
        />
      )}

      {/* Rayos escalonados andinos (greca simplificada) */}
      <g stroke={variant === 'outline' ? CORAL : variant === 'duotone' ? TERRACOTA : CREMA} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* Línea central escalonada */}
        <path d="M50 30 v6" />
        <path d="M44 40 h12" />
        <path d="M44 46 h12" />
        <path d="M50 46 v10" />
        <path d="M44 58 h12" />
        {/* Escalones laterales (chakana) */}
        <path d="M32 42 h6 v6" />
        <path d="M68 42 h-6 v6" />
        <path d="M34 62 h5" />
        <path d="M66 62 h-5" />
        <path d="M38 70 h24" />
      </g>

      {/* Puntos de textile */}
      <g fill={variant === 'outline' ? CORAL : AMBAR}>
        <circle cx="38" cy="35" r="2.2" />
        <circle cx="62" cy="35" r="2.2" />
        <circle cx="50" cy="74" r="2.2" />
      </g>
    </svg>
  );
}
