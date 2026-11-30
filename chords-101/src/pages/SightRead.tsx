import { useEffect, useRef, useState } from 'react'
import * as Tone from 'tone'
import Keyboard from '../Components/Keyboard'
import Staff from '../Components/Staff'
import { getMajorScaleNotes, getNoteMidi, isNoteGuessCorrect } from '../utils/quizLogic'

const SEMITONES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
const NOTES = [4, 5].flatMap((octave) => SEMITONES.map((note) => `${note}${octave}`))
const KEY_SIGNATURES = ['Cb', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#']

function noteToMidi(note: string) {
  return getNoteMidi(note) ?? 60
}

function pickDifferent<T>(values: T[], current: T) {
  const choices = values.filter((value) => value !== current)
  return choices[Math.floor(Math.random() * choices.length)]
}

function getPlayableStaffNotes(keySignature: string) {
  return getMajorScaleNotes(keySignature)
    .flatMap((pitch) => [4, 5].map((octave) => `${pitch.toLowerCase()}/${octave}`))
    .filter((note) => {
      const midi = getNoteMidi(note)
      return midi !== null && midi >= 60 && midi <= 83
    })
}

interface SightReadQuestion {
  keySignature: string
  staffNote: string
}

function createQuestion(previous?: SightReadQuestion): SightReadQuestion {
  const keySignature = previous
    ? pickDifferent(KEY_SIGNATURES, previous.keySignature)
    : KEY_SIGNATURES[Math.floor(Math.random() * KEY_SIGNATURES.length)]
  const staffNotes = getPlayableStaffNotes(keySignature)
  const staffNote = previous
    ? pickDifferent(staffNotes, previous.staffNote)
    : staffNotes[Math.floor(Math.random() * staffNotes.length)]

  return { keySignature, staffNote }
}

export default function SightRead() {
  const [active, setActive] = useState<Record<string, boolean>>({})
  const [feedback, setFeedback] = useState<string | null>(null)
  const [question, setQuestion] = useState(createQuestion)
  const { keySignature } = question
  const staffNotes = [question.staffNote]
  const samplerRef = useRef<Tone.Sampler | null>(null)
  const synthRef = useRef<Tone.PolySynth | null>(null)
  const startedRef = useRef(false)
  const feedbackTimeoutRef = useRef<number | null>(null)
  const completedRef = useRef(false)
  const [samplesLoaded, setSamplesLoaded] = useState(false)

  useEffect(() => {
    const samples: Record<string, string> = {}
    for (const note of NOTES) {
      if (!note.includes('b')) {
        samples[note] = `/samples/${note}.mp3`
      }
    }

    samplerRef.current = new Tone.Sampler(samples, {
      onload: () => setSamplesLoaded(true),
      onerror: () => setSamplesLoaded(true),
    }).toDestination()
    synthRef.current = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: { attack: 0.001, decay: 0.2, sustain: 0.2, release: 0.5 },
    }).toDestination()

    return () => {
      samplerRef.current?.dispose()
      synthRef.current?.dispose()
      if (feedbackTimeoutRef.current !== null) {
        window.clearTimeout(feedbackTimeoutRef.current)
      }
    }
  }, [])

  async function startNote(note: string) {
    if (
      !completedRef.current &&
      staffNotes.some((staffNote) => isNoteGuessCorrect(staffNote, note))
    ) {
      completedRef.current = true
      setFeedback('Correct!')
      setActive({})
      if (feedbackTimeoutRef.current !== null) {
        window.clearTimeout(feedbackTimeoutRef.current)
      }
      feedbackTimeoutRef.current = window.setTimeout(() => {
        setFeedback(null)
        setQuestion((current) => createQuestion(current))
        completedRef.current = false
        feedbackTimeoutRef.current = null
      }, 1500)
    }

    if (!startedRef.current) {
      try {
        await Tone.start()
      } catch {}
      startedRef.current = true
    }
    setActive((current) => ({ ...current, [note]: true }))
    if (samplesLoaded) {
      try {
        samplerRef.current?.triggerAttackRelease(note, '600ms')
      } catch {
        synthRef.current?.triggerAttackRelease(note, '600ms')
      }
    } else {
      synthRef.current?.triggerAttackRelease(note, '600ms')
    }
    window.setTimeout(() => {
      setActive((current) => ({ ...current, [note]: false }))
    }, 620)
  }

  function stopNote(note: string) {
    samplerRef.current?.triggerRelease(note)
    synthRef.current?.triggerRelease(note)
    setActive((current) => ({ ...current, [note]: false }))
  }
  window.console.log('staffNotes=',staffNotes, 'keySigniture', keySignature)
  return (
    <section className="empty-page">
      <h1>Sight Read</h1>

      {feedback ? (
        <div
          role="status"
          style={{
            position: 'fixed',
            top: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#22c55e',
            color: '#fff',
            padding: '10px 16px',
            borderRadius: 8,
            fontWeight: 700,
            boxShadow: '0 8px 20px rgba(34, 197, 94, 0.28)',
            zIndex: 1000,
          }}
        >
          {feedback}
        </div>
      ) : null}
      <Staff notes={staffNotes} keySignature={keySignature} />
      <Keyboard
        notes={NOTES}
        active={active}
        shownNotes={staffNotes}
        quizMode={true}
        noteToMidi={noteToMidi}
        onNoteStart={startNote}
        onNoteStop={stopNote}
      />
    </section>
  )
}
