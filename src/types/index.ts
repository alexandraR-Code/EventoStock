export type UserRole = 'administrador' | 'operador';

export interface User {
  id: string;
  nombre: string;
  username: string;
  password: string;
  correo: string;
  rol: UserRole;
  activo: boolean;
  ultimoAcceso: string;
}

export type InventoryCategory =
  | 'Sillas'
  | 'Mesas'
  | 'Mantelería'
  | 'Decoración'
  | 'Iluminación';

export interface InventoryItem {
  id: string;
  codigo: string;
  nombre: string;
  categoria: InventoryCategory;
  costo: number;
  ubicacion: string;
  stockTotal: number;
  stockComprometido: number;
}

export type RentalDurationUnit = 'horas' | 'dias';

export interface ProformaItem {
  itemId: string;
  codigo: string;
  nombre: string;
  cantidadSolicitada: number;
  cantidadEntregada: number;
  precioUnitario: number;
  arregloDecorativo?: string;
}

export type ProformaUnifiedStatus =
  | 'Pendiente de retiro y pago'
  | 'Pendiente de retiro, pagado'
  | 'Retirado, pendiente de pago'
  | 'Retirado y pagado'
  | 'Cumplida';

export interface PaymentRecord {
  id: string;
  fecha: string;
  monto: number;
  metodo: 'Efectivo' | 'Transferencia' | 'Tarjeta';
  referencia: string;
  usuario: string;
}

export interface Proforma {
  id: string;
  numero: string;
  clienteNombre: string;
  clienteTelefono: string;
  clienteCorreo: string;
  fechaEvento: string;
  fechaCreacion: string;
  unidadAlquiler: RentalDurationUnit;
  duracion: number;
  precioGlobalPorUnidad?: number;
  items: ProformaItem[];
  pagado: number;
  pagos: PaymentRecord[];
  retirado: boolean;
  fechaSalida?: string;
  notasSalida?: string;
  cumplida: boolean;
  fechaRecepcion?: string;
}

export type MovementType = 'entrada' | 'salida';

export interface MovementRecord {
  id: string;
  tipo: MovementType;
  itemId: string;
  itemCodigo: string;
  itemNombre: string;
  cantidad: number;
  motivo: string;
  nota: string;
  usuario: string;
  fechaHora: string; // ISO string rendered with HH:mm:ss
}

export type ReceptionItemStatus =
  | 'completo'
  | 'parcial'
  | 'faltante'
  | 'devuelto'
  | 'perdido';

export interface ReceptionItemDetail {
  itemId: string;
  codigo: string;
  nombre: string;
  cantidadEntregada: number;
  cantidadRecibida: number;
  estado: ReceptionItemStatus;
  nota: string;
}

export interface ReceptionRecord {
  id: string;
  proformaId: string;
  proformaNumero: string;
  clienteNombre: string;
  fechaRecepcion: string;
  usuario: string;
  notasGenerales: string;
  estadoGeneral: 'Completa' | 'Con novedades';
  items: ReceptionItemDetail[];
}

export type ToastType = 'exito' | 'error' | 'aviso' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}

export type NavSection =
  | 'dashboard'
  | 'inventario'
  | 'proformas'
  | 'salidas'
  | 'recepciones'
  | 'pagos'
  | 'movimientos'
  | 'reportes'
  | 'usuarios';
