import { mazeNodes } from './ariadneMaze.js'

const fields = {
  selectedChoiceId: 'Scelta', selectedItemId: 'Scelta', textAnswer: 'Risposta',
  titleAnswer: 'Titolo', authorAnswer: 'Autore', orderedItemIds: 'Ordine',
  sequenceOrderIds: 'Sequenza', faceMorphAnswers: 'Nomi', speedrunAnswers: 'Personaggi',
  speedrunSkippedIds: 'Personaggi saltati', imageOptionSelections: 'Abbinamenti',
  columnOrders: 'Ordine delle colonne', columnBonusNames: 'Nomi bonus',
  cardSelections: 'Carte', hitsterTrackOrderIds: 'Ordine dei brani',
  hitsterTrackAnswers: 'Risposte bonus', memoryPaletteSelections: 'Colori',
  multiRoundAnswers: 'Risposte ai round', visualTimelineOrderIds: 'Ordine degli stili',
  visualTimelineSlots: 'Posizioni nella linea del tempo',
  visualTimelineStyleAnswers: 'Nomi degli stili', visualTimelineDecadeAnswers: 'Decenni',
  progressiveClueAnswers: 'Risposte agli indizi',
}

function collectLabels(value, labels) {
  if (!value || typeof value !== 'object') return
  if (value.id != null) {
    const label = value.label || value.title || value.prompt || value.text || value.name
    if (typeof label === 'string' && label) labels.set(String(value.id), label)
  }
  for (const child of Object.values(value)) collectLabels(child, labels)
}

export function describePlayerAnswers(challenge, draft) {
  if (!draft) return []
  if (challenge.artGame === 'weaving') {
    const pieceOrder = draft.artPieceOrder ?? challenge.rounds.map(({ id }) => id)
    return [
      ...pieceOrder.map((id, index) => ({ label: `Frammento ${index + 1}`, answer: draft.multiRoundAnswers?.[id] || '—' })),
      { label: 'Rotta', answer: (draft.orderedItemIds ?? []).map((id) => `Frammento ${pieceOrder.indexOf(id) + 1}`).join(' → ') },
    ]
  }
  if (challenge.artGame === 'inferno') {
    return challenge.rounds.map((round) => {
      const [circle, person, reason] = draft.multiRoundAnswers?.[round.id] ?? []
      return { label: round.title, answer: `${circle || '—'} · ${person || '—'}\n${round.choices.find(({ id }) => id === reason)?.text ?? '—'}` }
    })
  }
  if (challenge.artGame === 'labels') {
    return challenge.rounds.map((round, index) => {
      const wrongField = draft.lockedRounds?.[round.id]?.answer
      const correction = draft.multiRoundAnswers?.[round.id]
      const field = round.choices.find(({ id }) => id === wrongField)?.text ?? '—'
      const replacement = round.art.corrections.find(({ id }) => id === correction)?.text
      return { label: `Opera ${index + 1}`, answer: replacement ? `${field} → ${replacement}` : field }
    })
  }
  if (challenge.artGame === 'illusions') {
    return challenge.rounds.map((round, index) => {
      const response = draft.lockedRounds?.[round.id]?.answer
      if (typeof response === 'string') {
        return { label: `Opera ${index + 1}`, answer: round.art.observation?.choices.find(({ id }) => id === response)?.text ?? '—' }
      }
      const discovery = [...round.choices, ...(round.art.legacyChoices ?? [])].find(({ id }) => id === response?.choice)?.text ?? '—'
      const second = round.art.second.choices?.find(({ id }) => id === response?.second)?.text
      return { label: `Opera ${index + 1}`, answer: [discovery, second ?? (Array.isArray(response?.second) ? 'Due dettagli selezionati' : '')].filter(Boolean).join(' · ') }
    })
  }
  const labels = new Map()
  collectLabels(challenge, labels)
  const answerLabels = { number: 'Numero', suit: 'Seme', title: 'Titolo', artist: 'Artista', titleAnswer: 'Titolo', artistAnswer: 'Artista', year: 'Anno' }

  function describe(value, choices = labels) {
    if (Array.isArray(value)) return value.map((entry) => describe(entry, choices)).filter(Boolean).join(' → ')
    if (value && typeof value === 'object') {
      return Object.entries(value).flatMap(([key, entry]) => {
        const answer = describe(entry, choices)
        return answer ? [`${labels.get(key) ?? answerLabels[key] ?? key} · ${answer}`] : []
      }).join('\n')
    }
    if (typeof value === 'number') return choices.get(String(value)) ?? String(value)
    return typeof value === 'string' ? choices.get(value) ?? value : ''
  }

  const typedAnswerFields = new Set(['textAnswer', 'titleAnswer', 'authorAnswer', 'faceMorphAnswers',
    'columnBonusNames', 'hitsterTrackAnswers', 'speedrunAnswers',
    'visualTimelineStyleAnswers', 'visualTimelineDecadeAnswers'])
  const roundFields = {
    memory_palette: 'memoryPaletteSelections',
    multi_round_quiz: 'multiRoundAnswers',
    progressive_clue_rounds: 'progressiveClueAnswers',
  }
  const roundField = roundFields[challenge.type] ?? Object.values(roundFields).find((key) => draft[key])
  const literal = new Map()

  return Object.entries(fields).flatMap(([key, label]) => {
    let value = draft[key]
    if (key === 'visualTimelineOrderIds' && draft.visualTimelineSlots) return []
    if (key === 'visualTimelineSlots' && value) {
      value = Object.fromEntries(Object.entries(value).map(([id, position]) => [id, position + 1]))
    }
    if (key === 'columnOrders' && Array.isArray(value) && challenge.columns) {
      value = Object.fromEntries(challenge.columns.map((name, index) => [name, value[index]]))
    }
    let answer = describe(value, typedAnswerFields.has(key) ? literal : labels)
    if (key === roundField && challenge.rounds?.length) {
      const knownIds = new Set(challenge.rounds.map((round) => round.id))
      const previousRounds = Object.keys(value ?? {}).filter((id) => !knownIds.has(id))
      const lines = challenge.rounds.flatMap((round, index) => {
        const choices = new Map()
        if (round.mode !== 'free_text') {
          collectLabels(round.choices ?? round.colors, choices)
          collectLabels(round.art?.previousQuestion?.choices, choices)
        }
        const response = challenge.simultaneousRounds
          ? value?.[round.id] ?? draft.lockedRounds?.[round.id]?.answer
          : draft.lockedRounds?.[round.id]?.answer ?? value?.[round.id]
        const entry = round.maze && Array.isArray(response)
          ? mazeNodes(round.maze, response).map((node) => node.label).join(' → ')
          : ['text_fields', 'classification'].includes(round.mode) && Array.isArray(response)
          ? round.answerFields.map((field, i) => `${field.label}: ${(round.mode === 'classification' ? choices.get(response[i]) : response[i]) || '—'}`).join(' · ')
          : round.mode === 'restoration' && Array.isArray(response)
          ? response.map((id) => (draft.roundChoiceOrders?.[round.id] ?? round.choices.map((choice) => choice.id)).indexOf(id) + 1).join(' → ')
          : round.mode === 'image_point' && Array.isArray(response)
          ? `Punto a ${Math.round(response[0] * 100)}% in orizzontale, ${Math.round(response[1] * 100)}% in verticale`
          : describe(response, choices)
        return entry ? [`${round.prompt || `Round ${index + 1}`} · ${entry}`] : []
      })
      for (const id of previousRounds) {
        const entry = describe(value[id], literal)
        if (entry) lines.push(`${id} · ${entry}`)
      }
      answer = lines.join('\n')
    }
    return answer ? [{ label, answer }] : []
  })
}
