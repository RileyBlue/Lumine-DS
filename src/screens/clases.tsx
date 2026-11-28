import { IconCalendarOff } from '@tabler/icons-react'
import { useState } from 'react'
import { Badge, Button, Card } from '../components'

type Clase = { id: number; nombre: string; horario: string; maestra: string }

// Datos de ejemplo. Todavía no hay una fuente de datos conectada.
const clases: Clase[] = [
  { id: 1, nombre: 'Ballet inicial', horario: 'Lunes, 16:00 a 17:00', maestra: 'Ana Torres' },
  { id: 2, nombre: 'Ballet intermedio', horario: 'Martes, 17:00 a 18:30', maestra: 'Lucía Márquez' },
  { id: 3, nombre: 'Puntas para adultas', horario: 'Jueves, 19:00 a 20:30', maestra: 'Elena Ruiz' },
]

// Rojo #e11d48 pedido para este botón, con tonos más oscuros al pasar el ratón y al pulsar.
// El «!» hace que estos colores ganen a los de la variante de Button.
const cancelColors = 'bg-[#e11d48]! hover:bg-[#be123c]! active:bg-[#9f1239]!'

export default function Clases() {
  const [canceladas, setCanceladas] = useState<number[]>([])

  return (
    <section className="mx-auto max-w-3xl px-6 py-6">
      <h2 className="text-xl font-semibold">Clases</h2>
      <ul className="mt-4 flex flex-col gap-4">
        {clases.map((clase) => {
          const cancelada = canceladas.includes(clase.id)

          return (
            <li key={clase.id}>
              <Card
                title={clase.nombre}
                description={`${clase.horario} · ${clase.maestra}`}
                footer={
                  <Button
                    variant="danger"
                    className={cancelColors}
                    icon={IconCalendarOff}
                    aria-label={`${cancelada ? 'Clase cancelada' : 'Cancelar clase'}: ${clase.nombre}`}
                    disabled={cancelada}
                    onClick={() => setCanceladas((actuales) => [...actuales, clase.id])}
                  >
                    {cancelada ? 'Clase cancelada' : 'Cancelar clase'}
                  </Button>
                }
              >
                <Badge size="sm" variant={cancelada ? 'danger' : 'success'}>
                  {cancelada ? 'Cancelada' : 'Programada'}
                </Badge>
              </Card>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
