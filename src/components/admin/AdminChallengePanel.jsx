import { useEffect, useState } from 'react'
import { usePlayerState } from '../../hooks/usePlayerState'
import { getCategories, getRawCategoryChallenges } from '../../lib/challengeData'
import { editableChallengeFields } from '../../lib/challengeContent.js'
import { adminSaveChallengeContent, adminUploadChallengeMedia, appGetChallengeContent } from '../../lib/supabaseGameApi'

import { challengeMediaExtensions } from '../../lib/challengeMedia.js'

const inputClass = 'w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-sm text-slate-100'
const labels = {
  title: 'Titolo', prompt: 'Domanda', introText: 'Introduzione', subgameIntroText: 'Intro del gioco',
  infoText: 'Istruzioni', hint: 'Indizio', label: 'Etichetta', text: 'Testo', src: 'Media (URL o percorso)',
  acceptedAnswers: 'Risposte accettate', correctChoiceId: 'ID della risposta corretta',
  correctOptionId: 'ID dell’opzione corretta', explanation: 'Spiegazione', solutionLabel: 'Soluzione',
}

function ChallengeContentForm({ accessCode, categoryId, challenge, stored, onSaved }) {
  const [changes, setChanges] = useState(stored)
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fields = editableChallengeFields(challenge)
  const groups = Object.groupBy(fields, (field) => field.group)

  async function save(content) {
    setBusy(true)
    setStatus('')
    try {
      await adminSaveChallengeContent(accessCode, categoryId, challenge.id, content)
      setChanges(content ?? {})
      onSaved(challenge.id, content ?? {})
      setStatus(content ? 'Modifiche salvate.' : 'Contenuti originali ripristinati.')
    } catch (error) {
      setStatus(error.userMessage ?? error.message)
    } finally {
      setBusy(false)
    }
  }

  async function uploadMedia(field, file) {
    if (!file || busy || uploading) return
    setUploading(true)
    setStatus('Caricamento del file…')
    try {
      const url = await adminUploadChallengeMedia(accessCode, categoryId, challenge.id, file)
      setChanges((current) => ({ ...current, [field.path]: url }))
      setStatus('File caricato. Premi «Salva contenuti» per usarlo nella prova.')
    } catch (error) {
      setStatus(error.message)
    } finally {
      setUploading(false)
    }
  }

  function renderField(field) {
    const value = changes[field.path] ?? field.value
    const list = Array.isArray(field.value)
    const numeric = typeof field.value === 'number'
    const label = labels[field.label] ?? field.label
    const change = (event) => {
      const input = event.target.value
      setChanges((current) => ({ ...current, [field.path]: input }))
    }
    return (
      <div key={field.path} className="grid gap-1 text-sm text-slate-300">
        <label className="grid gap-1">
          {label}
          {numeric ? (
            <input aria-label={label} className={inputClass} type="number" required value={value} onChange={change} />
          ) : (
            <textarea aria-label={label} className={inputClass} rows={list ? 3 : 2} value={list && Array.isArray(value) ? value.join('\n') : value} onChange={change} />
          )}
        </label>
        {field.isMedia ? (
          <label className="grid gap-1 text-xs text-cyan-100">
            Carica file
            <input type="file" className={inputClass} accept={Object.keys(challengeMediaExtensions).join(',')}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0]
                event.currentTarget.value = ''
                void uploadMedia(field, file)
              }} />
          </label>
        ) : null}
      </div>
    )
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (busy || uploading) return
    const content = {}
    for (const field of fields) {
      if (!Object.hasOwn(changes, field.path)) continue
      let value = changes[field.path]
      if (Array.isArray(field.value) && typeof value === 'string') value = value.split('\n').map((line) => line.trim()).filter(Boolean)
      if (typeof field.value === 'number') value = Number(value)
      if (JSON.stringify(value) !== JSON.stringify(field.value)) content[field.path] = value
    }
    void save(Object.keys(content).length ? content : null)
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
      <fieldset disabled={busy || uploading} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">{groups['']?.map(renderField)}</div>
        {Object.entries(groups).filter(([group]) => group).map(([group, entries]) => (
          <details key={group} className="rounded-xl border border-slate-700 p-3">
            <summary className="cursor-pointer text-sm text-cyan-100">{group}</summary>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">{entries.map(renderField)}</div>
          </details>
        ))}
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="rounded-lg bg-amber-200 px-4 py-2 text-sm font-semibold text-slate-950">Salva contenuti</button>
          <button type="button" disabled={!Object.keys(stored).length} onClick={() => void save(null)} className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-white disabled:opacity-40">Ripristina originali</button>
        </div>
      </fieldset>
      {status ? <p role="status" className="text-sm text-cyan-100">{status}</p> : null}
    </form>
  )
}

function RoomContentEditor({ categoryId, accessCode }) {
  const challenges = getRawCategoryChallenges(categoryId)
  const [challengeId, setChallengeId] = useState(challenges[0]?.id)
  const [content, setContent] = useState(null)
  const [error, setError] = useState('')
  const challenge = challenges.find((entry) => entry.id === challengeId)

  useEffect(() => {
    let cancelled = false
    appGetChallengeContent(categoryId).then((result) => {
      if (!cancelled) setContent(result)
    }).catch((failure) => {
      if (!cancelled) setError(failure.userMessage ?? failure.message)
    })
    return () => { cancelled = true }
  }, [categoryId])

  return (
    <>
      <label className="grid gap-1 text-sm text-slate-300">Prova
        <select aria-label="Prova" className={inputClass} value={challengeId} onChange={(event) => setChallengeId(event.target.value)}>
          {challenges.map((entry) => <option key={entry.id} value={entry.id}>{entry.title || entry.id}</option>)}
        </select>
      </label>
      {error ? <p role="alert" className="mt-3 text-sm text-rose-200">{error}</p> : null}
      {!error && !content ? <p role="status" className="mt-3 text-sm text-slate-300">Caricamento contenuti…</p> : null}
      {content && challenge ? (
        <ChallengeContentForm key={challenge.id} accessCode={accessCode} categoryId={categoryId}
          challenge={challenge} stored={content[challenge.id] ?? {}}
          onSaved={(id, override) => setContent((current) => ({ ...current, [id]: override }))}
        />
      ) : null}
    </>
  )
}

export default function AdminChallengePanel() {
  const { accessCode } = usePlayerState()
  const categories = getCategories()
  const [categoryId, setCategoryId] = useState(categories[0]?.id)
  return (
    <details className="rounded-3xl border border-slate-700 bg-slate-950/75 p-5 sm:p-7">
      <summary className="cursor-pointer text-lg font-semibold text-white">Modifica contenuti di gioco</summary>
      <p className="my-3 text-sm text-slate-300">Per le risposte accettate inserisci una variante per riga. Per sostituire un media carica un file fino a 20 MB, oppure incolla un URL.</p>
      <div className="mb-3">
        <label className="grid gap-1 text-sm text-slate-300">Stanza
          <select aria-label="Stanza" className={inputClass} value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
            {categories.map((room) => <option key={room.id} value={room.id}>{room.title}</option>)}
          </select>
        </label>
      </div>
      <RoomContentEditor key={categoryId} categoryId={categoryId} accessCode={accessCode} />
    </details>
  )
}
