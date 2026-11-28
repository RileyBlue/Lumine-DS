import { IconX } from '@tabler/icons-react'
import { useState } from 'react'
import { Badge, Button, Card } from '../components'

// Datos de ejemplo. Todavía no hay una fuente de datos conectada.
const classes = [
  { id: 1, name: 'Ballet inicial', schedule: '16:00 a 17:00', room: 'Sala 1', teacher: 'Laura Gómez' },
  { id: 2, name: 'Ballet intermedio', schedule: '17:15 a 18:45', room: 'Sala 2', teacher: 'Marta Ruiz' },
  { id: 3, name: 'Ballet para adultas', schedule: '19:00 a 20:30', room: 'Sala 1', teacher: 'Elena Torres' },
]

export default function Clases() {
  const [cancelled, setCancelled] = useState<number[]>([])

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-4 p-6">
      <h2 className="text-xl font-semibold">Clases de hoy</h2>
      <ul className="flex flex-col gap-4">
        {classes.map((item) => {
          const isCancelled = cancelled.includes(item.id)

          return (
            <li key={item.id}>
              <Card
                title={item.name}
                description={`${item.schedule} · ${item.room}`}
                footer={
                  <Button
                    variant="cancel"
                    icon={IconX}
                    disabled={isCancelled}
                    aria-label={isCancelled ? undefined : `Cancelar clase: ${item.name}`}
                    onClick={() => setCancelled((current) => [...current, item.id])}
                  >
                    {isCancelled ? 'Clase cancelada' : 'Cancelar clase'}
                  </Button>
                }
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>Maestra: {item.teacher}</span>
                  <span role="status">
                    <Badge variant={isCancelled ? 'danger' : 'success'}>
                      {isCancelled ? 'Cancelada' : 'Programada'}
                    </Badge>
                  </span>
                </div>
              </Card>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
