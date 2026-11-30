import { useEffect, useRef } from 'react'

interface StaffProps {
  notes: string[]
  keySignature: string
}

export default function Staff({ notes, keySignature }: StaffProps) {
  const staffRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (staffRef.current === null) return

    let cancelled = false
    let observer: ResizeObserver | undefined

    void import('vexflow').then(({ Accidental, Formatter, Renderer, Stave, StaveNote, Voice }) => {
      if (cancelled) return
      const container = staffRef.current
      if (container === null) return
      const staffElement: HTMLDivElement = container

      function renderStaff() {
        const width = Math.min(Math.max(staffElement.clientWidth, 320), 560)
        staffElement.replaceChildren()

        const renderer = new Renderer(staffElement, Renderer.Backends.SVG)
        renderer.resize(width, 150)
        const context = renderer.getContext()
        const stave = new Stave(10, 20, width - 20)
        stave.addClef('treble').addKeySignature(keySignature).addTimeSignature('4/4')
        stave.setContext(context).draw()

        const voice = new Voice({ numBeats: 4, beatValue: 4 })
        voice.setMode(Voice.Mode.SOFT)
        voice.addTickables(
          notes.map((key) => new StaveNote({ keys: [key], duration: 'q', clef: 'treble' })),
        )
        Accidental.applyAccidentals([voice], keySignature)
        new Formatter()
          .joinVoices([voice])
          .format([voice], stave.getNoteEndX() - stave.getNoteStartX())
        voice.draw(context, stave)
      }

      renderStaff()
      observer = new ResizeObserver(renderStaff)
      observer.observe(staffElement)
    })

    return () => {
      cancelled = true
      observer?.disconnect()
    }
  }, [keySignature, notes])

  return (
    <div
      ref={staffRef}
      className="staff"
      role="img"
      aria-label={`Treble clef staff in ${keySignature} major with quarter notes: ${notes.join(', ')}`}
    />
  )
}
