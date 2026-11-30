interface KeyboardProps {
  notes: string[]
  active: Record<string, boolean>
  shownNotes: string[]
  quizMode: boolean
  noteToMidi: (note: string) => number
  onNoteStart: (note: string) => void
  onNoteStop: (note: string) => void
}

function toSharpName(noteWithOctave: string) {
  const match = noteWithOctave.match(/^([A-G](?:#|b)?)(-?\d+)?$/)
  if (!match) return noteWithOctave
  const flatToSharp: Record<string, string> = {
    Db: 'C#',
    Eb: 'D#',
    Gb: 'F#',
    Ab: 'G#',
    Bb: 'A#',
  }
  return flatToSharp[match[1]] ?? match[1]
}

export default function Keyboard({
  notes,
  active,
  shownNotes,
  quizMode,
  noteToMidi,
  onNoteStart,
  onNoteStop,
}: KeyboardProps) {
  const whiteNotes = notes.filter((note) => !note.match(/[b#]/))
  const blackNotes = notes.filter((note) => note.match(/[b#]/))
  const keyWidth = 40
  const pianoWidth = whiteNotes.length * keyWidth
  const isShownNote = (note: string) =>
    !quizMode && shownNotes.some((shownNote) => noteToMidi(shownNote) === noteToMidi(note))

  return (
    <div className="piano" style={{ width: pianoWidth }}>
      <div className="white-keys">
        {whiteNotes.map((note) => {
          const label = toSharpName(note.replace(/\d+$/, ''))
          return (
            <div
              key={note}
              role="button"
              tabIndex={0}
              className={`white-key ${active[note] ? 'active' : ''}`}
              onPointerDown={() => onNoteStart(note)}
              onPointerUp={() => onNoteStop(note)}
              onPointerCancel={() => onNoteStop(note)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  onNoteStart(note)
                }
              }}
            >
              {isShownNote(note) ? <span className="key-label">{label}</span> : null}
            </div>
          )
        })}
      </div>

      {blackNotes.map((note) => {
        const fullIndex = notes.findIndex((keyboardNote) => keyboardNote === note)
        const whitesBefore = notes
          .slice(0, fullIndex)
          .filter((keyboardNote) => !keyboardNote.match(/[b#]/)).length
        const left = whitesBefore * keyWidth - keyWidth / 2 + keyWidth
        const label = toSharpName(note.replace(/\d+$/, ''))
        return (
          <div
            key={note}
            role="button"
            tabIndex={0}
            className={`black-key ${active[note] ? 'active' : ''}`}
            style={{ left: `${left}px` }}
            onPointerDown={() => onNoteStart(note)}
            onPointerUp={() => onNoteStop(note)}
            onPointerCancel={() => onNoteStop(note)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                onNoteStart(note)
              }
            }}
          >
            {isShownNote(note) ? <span className="key-label black-label">{label}</span> : null}
          </div>
        )
      })}
    </div>
  )
}