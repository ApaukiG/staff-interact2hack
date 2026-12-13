import type { Lugar, Tarea, Usuario } from './tipos'

// Datos de prueba del Avance 3. Sin base de datos: todo vive en memoria.

// Lista precargada de P-26. El administrador puede agregar y renombrar (R31).
export const lugaresDemo = (): Lugar[] => [
  { id: 'l-casa-blanca', nombre: 'Casa Blanca' },
  { id: 'l-salon-azul', nombre: 'Salón Azul' },
  { id: 'l-da-vinci', nombre: 'Da Vinci' },
  { id: 'l-calderon', nombre: 'Teatro Calderón de la Barca' },
  { id: 'l-shakespeare', nombre: 'Teatro Shakespeare' },
]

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
      id: 't-1', titulo: 'Revisar sonido y proyector', lugarId: 'l-calderon', vence: enMinutos(38),
      responsables: ['u-apauki', 'u-ana'], urgente: false,
      observacionesAdmin: 'El control del proyector está en la bodega del segundo piso; pide la llave en seguridad.',
      checklist: pasos('Encender el proyector y probar la imagen', 'Probar los dos micrófonos inalámbricos', 'Revisar el cable HDMI del atril', 'Avisar al organizador que todo está listo'),
    },
    {
      id: 't-2', titulo: 'Guiar a los jurados al Salón Azul', lugarId: 'l-casa-blanca', vence: enMinutos(150),
      responsables: ['u-apauki'], urgente: false,
      checklist: pasos('Recibir a los jurados en la entrada', 'Entregar credenciales', 'Acompañarlos al Salón Azul'),
    },
    {
      id: 't-3', titulo: 'Reponer agua en las mesas', lugarId: 'l-da-vinci', vence: enMinutos(25),
      responsables: [], urgente: true,
      checklist: pasos('Retirar botellas vacías', 'Colocar dos botellas por mesa'),
    },
    {
      id: 't-4', titulo: 'Armar el registro de equipos', lugarId: 'l-casa-blanca', vence: enMinutos(-20),
      responsables: ['u-luis'], urgente: false,
      checklist: pasos('Colocar la mesa de registro', 'Imprimir la lista de equipos', 'Preparar las pulseras'),
    },
    {
      id: 't-5', titulo: 'Preparar el almuerzo de los jurados', lugarId: 'l-salon-azul', vence: enMinutos(240),
      responsables: [], urgente: false,
      checklist: pasos('Confirmar el pedido con catering', 'Montar la mesa'),
    },
    {
      id: 't-6', titulo: 'Colocar señalética de baños', lugarId: 'l-shakespeare', vence: enMinutos(-90),
      responsables: ['u-apauki'], urgente: false,
      observacionesAdmin: 'Los carteles están impresos en la mesa de registro.',
      checklist: pasos('Pegar carteles en el pasillo', 'Pegar carteles en las puertas').map((p) => ({ ...p, hecho: true })),
      iniciadaEn: enMinutos(-115), completadaPor: 'u-apauki', completadaEn: enMinutos(-110), observaciones: 'Faltó un cartel en el segundo piso.',
    },
    {
      id: 't-7', titulo: 'Probar el internet del Da Vinci', lugarId: 'l-da-vinci', vence: enMinutos(300),
      responsables: ['u-sofia'], urgente: false,
      checklist: pasos('Conectarse a la red del evento', 'Hacer una prueba de velocidad'),
    },
  ]
}
