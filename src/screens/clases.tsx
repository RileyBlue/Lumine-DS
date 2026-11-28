import { IconCalendarX, IconClock, IconUsers } from '@tabler/icons-react'
import { useState } from 'react'
import { Badge, Button, Card } from '../components'

type Clase = { id: number; nombre: string; horario: string; maestra: string; alumnas: number }

// Datos de ejemplo: todavía no hay una fuente real de clases.
const clases: Clase[] = [
  { id: 1, nombre: 'Ballet infantil', horario: 'Lunes, 16:00 a 17:00', maestra: 'Ana Torres', alumnas: 12 },
  { id: 2, nombre: 'Puntas intermedio', horario: 'Martes, 17:30 a 19:00', maestra: 'Lucía Méndez', alumnas: 8 },
  { id: 3, nombre: 'Ballet para adultas', horario: 'Jueves, 19:00 a 20:30', maestra: 'Carmen Ruiz', alumnas: 10 },
]

// Rojo pedido para cancelar (#e11d48), con tonos más oscuros al pasar el cursor y al pulsar.
// El signo ! hace que estos colores ganen a los de la variante del botón.
const cancelColors = 'bg-[#e11d48]! hover:bg-[#be123c]! active:bg-[#9f1239]!'

export default function Clases() {
  const [canceladas, setCanceladas] = useState<number[]>([])

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-4 px-6 py-6">
      <h2 className="text-xl font-semibold">Clases</h2>

      <ul className="flex flex-col gap-4">
        {clases.map((clase) => {
          const cancelada = canceladas.includes(clase.id)

          return (
            <li key={clase.id}>
              <Card
                title={clase.nombre}
                description={`Maestra: ${clase.maestra}`}
                footer={
                  <Button
                    variant="danger"
                    className={cancelColors}
                    icon={IconCalendarX}
                    disabled={cancelada}
                    aria-label={
                      cancelada ? `Clase cancelada: ${clase.nombre}` : `Cancelar clase: ${clase.nombre}`
                    }
                    onClick={() => setCanceladas((actuales) => [...actuales, clase.id])}
                  >
                    {cancelada ? 'Clase cancelada' : 'Cancelar clase'}
                  </Button>
                }
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge icon={IconClock}>{clase.horario}</Badge>
                  <Badge icon={IconUsers}>{clase.alumnas} alumnas</Badge>
                  {cancelada && <Badge variant="danger">Cancelada</Badge>}
                </div>
              </Card>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
