function normalizeNoteName(note: string): string {
  const match = note.match(/^([A-G](?:#|b)?)(-?\d+)$/)
  if (!match) return note

  const [, name, octave] = match
  const flatToSharp: Record<string, string> = {
    Db: 'C#',
    Eb: 'D#',
    Gb: 'F#',
    Ab: 'G#',
    Bb: 'A#',
  }

  return `${flatToSharp[name] ?? name}${octave}`
}

const MAJOR_SCALE_NOTES: Record<string, string[]> = {
  Cb: ['Cb', 'Db', 'Eb', 'Fb', 'Gb', 'Ab', 'Bb'],
  Gb: ['Gb', 'Ab', 'Bb', 'Cb', 'Db', 'Eb', 'F'],
  Db: ['Db', 'Eb', 'F', 'Gb', 'Ab', 'Bb', 'C'],
  Ab: ['Ab', 'Bb', 'C', 'Db', 'Eb', 'F', 'G'],
  Eb: ['Eb', 'F', 'G', 'Ab', 'Bb', 'C', 'D'],
  Bb: ['Bb', 'C', 'D', 'Eb', 'F', 'G', 'A'],
  F: ['F', 'G', 'A', 'Bb', 'C', 'D', 'E'],
  C: ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
  G: ['G', 'A', 'B', 'C', 'D', 'E', 'F#'],
  D: ['D', 'E', 'F#', 'G', 'A', 'B', 'C#'],
  A: ['A', 'B', 'C#', 'D', 'E', 'F#', 'G#'],
  E: ['E', 'F#', 'G#', 'A', 'B', 'C#', 'D#'],
  B: ['B', 'C#', 'D#', 'E', 'F#', 'G#', 'A#'],
  'F#': ['F#', 'G#', 'A#', 'B', 'C#', 'D#', 'E#'],
  'C#': ['C#', 'D#', 'E#', 'F#', 'G#', 'A#', 'B#'],
}

export function getMajorScaleNotes(keySignature: string): string[] {
  return MAJOR_SCALE_NOTES[keySignature] ?? []
}

export function getNoteMidi(note: string): number | null {
  const match = note.match(/^([A-Ga-g])([#b]?)(\/?)(-?\d+)$/)
  if (!match) return null

  const [, letter, accidental, , octave] = match
  const naturalSemitones: Record<string, number> = {
    C: 0,
    D: 2,
    E: 4,
    F: 5,
    G: 7,
    A: 9,
    B: 11,
  }
  const alteration = accidental === '#' ? 1 : accidental === 'b' ? -1 : 0
  return (Number(octave) + 1) * 12 + naturalSemitones[letter.toUpperCase()] + alteration
}

export function isNoteGuessCorrect(targetStaffNote: string, playedNote: string): boolean {
  const targetMidi = getNoteMidi(targetStaffNote)
  const playedMidi = getNoteMidi(playedNote)
  return targetMidi !== null && targetMidi === playedMidi
}

export function isChordGuessComplete(targetNotes: string[], recentNotes: string[]): boolean {
  if (!targetNotes.length) {
    return false
  }

  const normalizedTarget = targetNotes.map(normalizeNoteName)
  const normalizedRecent = recentNotes.map(normalizeNoteName)
  const window = normalizedRecent.slice(-normalizedTarget.length)

  if (window.length < normalizedTarget.length) {
    return false
  }

  const targetSet = new Set(normalizedTarget)
  return window.every((note) => targetSet.has(note)) && normalizedTarget.every((note) => window.includes(note))
}

export function resetQuizHistory(targetNotes: string[], history: string[] = []) {
  return {
    targetNotes: targetNotes.map(normalizeNoteName),
    recentNotes: [] as string[],
    previousHistory: history.map(normalizeNoteName),
  }
}

export function appendQuizNote(targetNotes: string[], history: string[], note: string) {
  const normalizedTarget = targetNotes.map(normalizeNoteName)
  const normalizedNote = normalizeNoteName(note)

  const nextHistory = [...history.map(normalizeNoteName), normalizedNote]
  const window = nextHistory.slice(-normalizedTarget.length)
  const isComplete = isChordGuessComplete(normalizedTarget, window)

  return {
    history: window,
    isComplete,
  }
}
