import { IconX } from '@tabler/icons-react'
import { useState } from 'react'
import { Badge, Button, Card } from '../components'

// Datos de ejemplo. Todavía no hay una fuente real de clases.
const classes = [
  { id: 1, name: 'Ballet inicial', schedule: 'Lunes, 17:00 a 18:00', room: 'Sala 1' },
  { id: 2, name: 'Ballet intermedio', schedule: 'Martes, 18:00 a 19:30', room: 'Sala 2' },
  { id: 3, name: 'Puntas', schedule: 'Jueves, 19:00 a 20:00', room: 'Sala 1' },
]

export default function Clases() {
  const [cancelled, setCancelled] = useState<number[]>([])

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-4 p-6">
      <h2 className="text-xl font-semibold">Clases</h2>
      <ul className="flex flex-col gap-4">
        {classes.map(({ id, name, schedule, room }) => {
          const isCancelled = cancelled.includes(id)
          return (
            <li key={id}>
              <Card
                title={name}
                description={`${schedule} · ${room}`}
                footer={
                  <Button
                    variant="cancel"
                    icon={IconX}
                    disabled={isCancelled}
                    aria-label={`Cancelar clase: ${name}`}
                    onClick={() => setCancelled((current) => [...current, id])}
                  >
                    Cancelar clase
                  </Button>
                }
              >
                <div role="status">
                  <Badge variant={isCancelled ? 'danger' : 'success'}>
                    {isCancelled ? 'Cancelada' : 'Programada'}
                  </Badge>
                </div>
              </Card>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
