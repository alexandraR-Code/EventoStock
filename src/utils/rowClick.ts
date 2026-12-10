import type React from 'react';

const INTERACTIVE_SELECTOR =
  'button, a, input, select, textarea, label, [role="button"], [data-no-row-click]';

/**
 * Devuelve true si el clic (o tecla) en una fila debe abrir su detalle:
 * se ignora cuando viene de un botón u otro control dentro de la fila
 * (columna de acciones) o cuando el usuario está seleccionando texto.
 */
export function shouldOpenRowDetail(
  event: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>
): boolean {
  const target = event.target as HTMLElement;
  const interactive = target.closest(INTERACTIVE_SELECTOR);
  if (interactive && interactive !== event.currentTarget) return false;
  if (event.type === 'click' && window.getSelection()?.toString()) return false;
  return true;
}

/** Props para que una fila <tr> abra su detalle con clic, Enter o Espacio. */
export function getClickableRowProps(onOpen: () => void, label: string) {
  return {
    tabIndex: 0,
    title: label,
    onClick: (e: React.MouseEvent<HTMLTableRowElement>) => {
      if (shouldOpenRowDetail(e)) onOpen();
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLTableRowElement>) => {
      if (e.target !== e.currentTarget) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onOpen();
      }
    },
  };
}
