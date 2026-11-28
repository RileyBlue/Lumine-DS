import { IconX } from '@tabler/icons-react'
import { useState } from 'react'
import { Badge, Button, Card } from '../components'

// Datos de ejemplo: todavía no hay clases reales conectadas.
const classes = [
  { id: 1, name: 'Ballet inicial', schedule: 'Lunes, 16:00 a 17:00', teacher: 'Mariana López' },
  { id: 2, name: 'Ballet intermedio', schedule: 'Martes, 17:00 a 18:30', teacher: 'Sofía Herrera' },
  { id: 3, name: 'Puntas', schedule: 'Jueves, 18:00 a 19:30', teacher: 'Mariana López' },
]

export default function Clases() {
  const [cancelled, setCancelled] = useState<number[]>([])

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-4 p-6">
      <h2 className="text-xl font-semibold">Clases</h2>
      <ul className="flex flex-col gap-4">
        {classes.map((item) => {
          const isCancelled = cancelled.includes(item.id)

          return (
            <li key={item.id}>
              <Card
                title={item.name}
                description={`${item.schedule} · ${item.teacher}`}
                footer={
                  isCancelled ? (
                    <Badge variant="danger" role="status">
                      Clase cancelada
                    </Badge>
                  ) : (
                    // El signo ! hace que este rojo gane al de la variante danger.
                    <Button
                      variant="danger"
                      icon={IconX}
                      className="bg-[#e11d48]! hover:bg-[#be123c]! active:bg-[#9f1239]!"
                      aria-label={`Cancelar clase: ${item.name}`}
                      onClick={() => setCancelled((current) => [...current, item.id])}
                    >
                      Cancelar clase
                    </Button>
                  )
                }
              />
            </li>
          )
        })}
      </ul>
    </section>
  )
}
