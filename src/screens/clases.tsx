import { IconCalendarX } from '@tabler/icons-react'
import { useEffect, useRef, useState } from 'react'
import { Badge, Button, Card, Dialog, Toast } from '../components'

type DanceClass = { id: number; name: string; schedule: string; canceled: boolean }

// Datos de ejemplo: todavía no hay de dónde leer las clases.
const initialClasses: DanceClass[] = [
  { id: 1, name: 'Ballet clásico, nivel 1', schedule: 'Lunes, 16:00 · Sala 1', canceled: false },
  { id: 2, name: 'Ballet clásico, nivel 2', schedule: 'Martes, 17:00 · Sala 2', canceled: false },
  { id: 3, name: 'Puntas para adultas', schedule: 'Jueves, 19:00 · Sala 1', canceled: false },
]

export default function ClassesScreen() {
  const [classes, setClasses] = useState(initialClasses)
  const [selected, setSelected] = useState<DanceClass | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [canceled, setCanceled] = useState<DanceClass | null>(null)
  const items = useRef(new Map<number, HTMLLIElement>())

  // Al cancelar desaparece el botón que abrió la ventana: el foco va a la clase cancelada.
  useEffect(() => {
    if (canceled) items.current.get(canceled.id)?.focus()
  }, [canceled])

  function askToCancel(danceClass: DanceClass) {
    setSelected(danceClass)
    setIsDialogOpen(true)
  }

  function cancelClass() {
    if (!selected) return
    setClasses((current) =>
      current.map((item) => (item.id === selected.id ? { ...item, canceled: true } : item)),
    )
    setCanceled(selected)
    setIsDialogOpen(false)
  }

  // El botón «Cerrar» desaparece con el aviso: el foco vuelve a la clase cancelada.
  function closeToast() {
    if (canceled) items.current.get(canceled.id)?.focus()
    setCanceled(null)
  }

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-4 p-6">
      <h1>Clases</h1>

      {canceled && (
        <Toast key={canceled.id} variant="success" onClose={closeToast}>
          Se canceló la clase «{canceled.name}».
        </Toast>
      )}

      <ul className="flex flex-col gap-4">
        {classes.map((danceClass) => (
          <li
            key={danceClass.id}
            tabIndex={-1}
            ref={(element) => {
              if (element) items.current.set(danceClass.id, element)
              else items.current.delete(danceClass.id)
            }}
          >
            <Card
              title={danceClass.name}
              headingLevel={2}
              description={danceClass.schedule}
              footer={
                danceClass.canceled ? undefined : (
                  <Button
                    variant="error"
                    iconStart={IconCalendarX}
                    aria-label={`Cancelar clase: ${danceClass.name}`}
                    onClick={() => askToCancel(danceClass)}
                  >
                    Cancelar clase
                  </Button>
                )
              }
            >
              <Badge variant={danceClass.canceled ? 'error' : 'success'}>
                {danceClass.canceled ? 'Cancelada' : 'Programada'}
              </Badge>
            </Card>
          </li>
        ))}
      </ul>

      <Dialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        title="¿Cancelar la clase?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>
              Mantener clase
            </Button>
            <Button variant="error" onClick={cancelClass}>
              Cancelar clase
            </Button>
          </>
        }
      >
        {selected && `Se cancelará «${selected.name}» (${selected.schedule}).`}
      </Dialog>
    </section>
  )
}
