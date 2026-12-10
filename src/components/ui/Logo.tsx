import React from 'react';

interface LogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  /** Clases extra para el texto "EventoStock" (p. ej. ocultarlo en el menú minimizado). */
  textClassName?: string;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'light',
  size = 'md',
  textClassName = '',
}) => {
  const textColor = variant === 'light' ? 'text-white' : 'text-[#1E1B4B]';
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-11 h-11',
  };
  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  return (
    <div className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      {/* Silla formada por bloques apilados */}
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={iconSizes[size]}
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="7"
          fill={variant === 'light' ? 'rgba(255,255,255,0.08)' : '#EEF2FF'}
          stroke={variant === 'light' ? 'rgba(255,255,255,0.16)' : '#C7D2FE'}
        />
        {/* Respaldo superior (bloque ámbardestacado) */}
        <rect x="10" y="7" width="14" height="4.5" rx="1.2" fill="#F59E0B" />
        {/* Poste respaldo izquierdo */}
        <rect
          x="10"
          y="13"
          width="4.5"
          height="6"
          rx="1"
          fill={variant === 'light' ? '#E0E7FF' : '#4F46E5'}
        />
        {/* Asiento bloque ancho */}
        <rect
          x="10"
          y="20.5"
          width="17"
          height="4.5"
          rx="1.2"
          fill={variant === 'light' ? '#FFFFFF' : '#1E1B4B'}
        />
        {/* Pata izquierda */}
        <rect
          x="10"
          y="26.5"
          width="4.5"
          height="4.5"
          rx="1"
          fill={variant === 'light' ? '#A5B4FC' : '#4F46E5'}
        />
        {/* Pata derecha */}
        <rect
          x="22.5"
          y="26.5"
          width="4.5"
          height="4.5"
          rx="1"
          fill={variant === 'light' ? '#A5B4FC' : '#4F46E5'}
        />
      </svg>
      <span className={`${textSizes[size]} tracking-tight ${textColor} ${textClassName}`}>
        <span className="font-normal">Evento</span>
        <span className="font-bold">Stock</span>
      </span>
    </div>
  );
};
