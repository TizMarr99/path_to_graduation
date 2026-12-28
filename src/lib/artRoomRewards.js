export const ART_ROOM_ID = 'arte-mito-letteratura'

export const ART_ROOM_ARTIFACT = {
  type: 'hint',
  label: 'Filo di Arianna',
  description: 'Un filo rosso attorno a un medaglione di bronzo, per ritrovare la strada quando la Mostra cambia forma.',
  src: '/arte-mito/sala/filo-di-arianna.png',
}

export const ART_ROOM_TRIPS = [
  {
    id: 'arte-roma',
    theme: 'Arte',
    city: 'Roma',
    title: 'Roma, a caccia di Caravaggio',
    description: 'Una giornata insieme tra le tele di Caravaggio e le sculture di Bernini. Scegliamo un’opera a testa e portiamo l’altra a vederla.',
    zones: ['lo-sguardo', 'la-galleria'],
  },
  {
    id: 'mitologia-napoli',
    theme: 'Mitologia',
    city: 'Napoli',
    title: 'Napoli, sulle tracce della sirena',
    description: 'Una giornata insieme dedicata a Partenope e ai miti custoditi al Museo Archeologico. Poi andiamo verso il mare, da dove comincia la storia della sirena.',
    zones: ['gli-dei', 'le-storie'],
  },
  {
    id: 'letteratura-firenze',
    theme: 'Letteratura',
    city: 'Firenze',
    title: 'Firenze, a passeggio con Dante',
    description: 'Una giornata insieme per ritrovare Dante tra i vicoli del centro. Portiamo con noi un libro a testa e ci leggiamo una pagina nel posto che ci piace di più.',
    zones: ['la-biblioteca', 'il-viaggio-di-dante'],
  },
]

export function buildArtRoomPrizes(category) {
  const zonesByChallenge = new Map(category.challenges.map(({ id, zoneId }) => [id, zoneId]))
  const groups = category.weightedScoring.scoreGroups

  return ART_ROOM_TRIPS.map(({ id, theme, description, zones }) => {
    const groupIds = groups.filter((group) => group.challengeIds?.some((challengeId) =>
      zones.includes(zonesByChallenge.get(challengeId)),
    )).map((group) => group.id)

    return {
      id,
      label: theme,
      description,
      condition: { type: 'groups_threshold', groupIds, threshold: Math.max(1, Math.ceil(groupIds.length * 2 / 3)) },
    }
  })
}

export function buildArtRoomOutcome(category, score) {
  const total = Object.keys(score.groupResults).length
  const passed = Object.values(score.groupResults).filter((group) => group.isPassing).length

  return {
    total,
    passed,
    required: Math.ceil(category.weightedScoring.passingThreshold * total),
    artifactWon: score.isPassing,
    prizes: category.subPrizes.map(({ id, condition }) => ({
      id,
      total: condition.groupIds.length,
      passed: condition.groupIds.filter((groupId) => score.groupResults[groupId]?.isPassing).length,
      required: condition.threshold,
      won: score.subPrizesWon.includes(id),
    })),
  }
}

export function getArtRoomEmailAwards(outcome) {
  const prizes = Array.isArray(outcome?.prizes) ? outcome.prizes : []
  const trips = ART_ROOM_TRIPS.filter(({ id }) => prizes.some((prize) =>
    prize?.id === id && prize.won === true,
  ))
  return { trips, artifactWon: outcome?.artifactWon === true }
}

export function hasArtRoomEmailAwards(outcome) {
  const { trips, artifactWon } = getArtRoomEmailAwards(outcome)
  return artifactWon || trips.length > 0
}

export function getNewArtRoomAwards(previousOutcome, nextOutcome) {
  const previous = getArtRoomEmailAwards(previousOutcome)
  const next = getArtRoomEmailAwards(nextOutcome)
  const trips = next.trips.filter((trip) => !previous.trips.includes(trip))
  const artifactWon = next.artifactWon && !previous.artifactWon
  return artifactWon || trips.length ? { trips, artifactWon } : null
}
