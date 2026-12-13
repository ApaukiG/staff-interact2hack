import type { Tarea, Usuario } from './tipos'

// Datos de prueba del Avance 3. Sin base de datos: todo vive en memoria.

export const LUGARES = [
  'Casa Blanca',
  'Salón Azul',
  'Da Vinci',
  'Teatro Calderón de la Barca',
  'Teatro Shakespeare',
] // P-26

export const USUARIOS: Usuario[] = [
  { id: 'u-admin', nombre: 'Andrés Parra', correo: 'aparra@usfq.edu.ec', telefono: '0991111111', perfil: 'admin', disponibilidad: { desde: 0, hasta: 24 } },
  { id: 'u-apauki', nombre: 'Apauki Guandinango', correo: 'pguandinango@estud.usfq.edu.ec', telefono: '0992222222', perfil: 'staff', disponibilidad: { desde: 8, hasta: 18 } },
  { id: 'u-ana', nombre: 'Ana Torres', correo: 'atorres@estud.usfq.edu.ec', telefono: '0993333333', perfil: 'staff', disponibilidad: { desde: 8, hasta: 14 } },
  { id: 'u-luis', nombre: 'Luis Paredes', correo: 'lparedes@estud.usfq.edu.ec', telefono: '0994444444', perfil: 'staff', disponibilidad: { desde: 12, hasta: 20 } },
  { id: 'u-sofia', nombre: 'Sofía Cevallos', correo: 'scevallos@estud.usfq.edu.ec', telefono: '0995555555', perfil: 'staff', disponibilidad: { desde: 10, hasta: 16 } },
]

export const usuarioPorId = (id: string) => USUARIOS.find((u) => u.id === id)

const enMinutos = (min: number) => new Date(Date.now() + min * 60_000).toISOString()

let n = 0
const pasos = (...textos: string[]) => textos.map((texto) => ({ id: `p-${++n}`, texto, hecho: false }))

export function tareasDemo(): Tarea[] {
  return [
    {
      id: 't-1', titulo: 'Revisar sonido y proyector', lugar: 'Teatro Calderón de la Barca', vence: enMinutos(38),
      responsables: ['u-apauki', 'u-ana'], urgente: false,
      observacionesAdmin: 'El control del proyector está en la bodega del segundo piso; pide la llave en seguridad.',
      checklist: pasos('Encender el proyector y probar la imagen', 'Probar los dos micrófonos inalámbricos', 'Revisar el cable HDMI del atril', 'Avisar al organizador que todo está listo'),
    },
    {
      id: 't-2', titulo: 'Guiar a los jurados al Salón Azul', lugar: 'Casa Blanca', vence: enMinutos(150),
      responsables: ['u-apauki'], urgente: false,
      checklist: pasos('Recibir a los jurados en la entrada', 'Entregar credenciales', 'Acompañarlos al Salón Azul'),
    },
    {
      id: 't-3', titulo: 'Reponer agua en las mesas', lugar: 'Da Vinci', vence: enMinutos(25),
      responsables: [], urgente: true,
      checklist: pasos('Retirar botellas vacías', 'Colocar dos botellas por mesa'),
    },
    {
      id: 't-4', titulo: 'Armar el registro de equipos', lugar: 'Casa Blanca', vence: enMinutos(-20),
      responsables: ['u-luis'], urgente: false,
      checklist: pasos('Colocar la mesa de registro', 'Imprimir la lista de equipos', 'Preparar las pulseras'),
    },
    {
      id: 't-5', titulo: 'Preparar el almuerzo de los jurados', lugar: 'Salón Azul', vence: enMinutos(240),
      responsables: [], urgente: false,
      checklist: pasos('Confirmar el pedido con catering', 'Montar la mesa'),
    },
    {
      id: 't-6', titulo: 'Colocar señalética de baños', lugar: 'Teatro Shakespeare', vence: enMinutos(-90),
      responsables: ['u-apauki'], urgente: false,
      observacionesAdmin: 'Los carteles están impresos en la mesa de registro.',
      checklist: pasos('Pegar carteles en el pasillo', 'Pegar carteles en las puertas').map((p) => ({ ...p, hecho: true })),
      iniciadaEn: enMinutos(-115), completadaPor: 'u-apauki', completadaEn: enMinutos(-110), observaciones: 'Faltó un cartel en el segundo piso.',
    },
    {
      id: 't-7', titulo: 'Probar el internet del Da Vinci', lugar: 'Da Vinci', vence: enMinutos(300),
      responsables: ['u-sofia'], urgente: false,
      checklist: pasos('Conectarse a la red del evento', 'Hacer una prueba de velocidad'),
    },
  ]
}
