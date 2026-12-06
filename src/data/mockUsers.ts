import { User } from '../types';

export const initialUsers: User[] = [
  {
    id: 'usr-1',
    nombre: 'Camila Mendoza',
    username: 'admin',
    password: '123',
    correo: 'camila.mendoza@eventostock.demo',
    rol: 'administrador',
    activo: true,
    ultimoAcceso: '2026-12-05T08:15:22',
  },
  {
    id: 'usr-2',
    nombre: 'Mateo Villalobos',
    username: 'operador',
    password: '123',
    correo: 'mateo.villalobos@eventostock.demo',
    rol: 'operador',
    activo: true,
    ultimoAcceso: '2026-12-05T09:42:10',
  },
  {
    id: 'usr-3',
    nombre: 'Valeria Quintero',
    username: 'vquintero',
    password: '123',
    correo: 'valeria.quintero@eventostock.demo',
    rol: 'operador',
    activo: true,
    ultimoAcceso: '2026-12-04T18:05:49',
  },
  {
    id: 'usr-4',
    nombre: 'Sebastián Paredes',
    username: 'sparedes',
    password: '123',
    correo: 'sebastian.paredes@eventostock.demo',
    rol: 'administrador',
    activo: true,
    ultimoAcceso: '2026-12-03T16:30:05',
  },
];
