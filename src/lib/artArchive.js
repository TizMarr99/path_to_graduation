const retiredChallenges = [
  ['am-musei', 'la-galleria', 'Opera e museo', 'image_option_matching'],
  ['am-timeline', 'la-galleria', 'Timeline delle opere', 'ordering'],
  ['am-omero', 'le-storie', 'Le cronache di Omero', 'multi_round_quiz'],
  ['am-dante-geografia', 'il-viaggio-di-dante', 'Geografia e contrappasso', 'multi_round_quiz'],
  ['am-dante-personaggi', 'il-viaggio-di-dante', 'Dai versi al personaggio', 'multi_round_quiz'],
]

const previousTitles = {
  'am-ritaglio': 'Dal ritaglio all’opera',
  'am-artisti': 'Artisti e movimenti',
  'am-simboli-dei': 'Gli dèi hanno perso i loro oggetti',
  'am-opere-autori': 'Opere e autori',
  'am-completa-testo': 'Completa il passo',
  'am-dante': 'Episodi',
  'am-emoji': 'Arte e miti in emoji',
}

export function withArtArchiveCatalog(category, completedSession) {
  if (category.id !== 'arte-mito-letteratura' || !completedSession) return category
  const results = completedSession.challengeResults ?? {}
  if (results['am-tela-ritorno']) return category
  const retired = retiredChallenges.filter(([id]) => results[id])
  if (!retired.length) return category

  const catalog = [
    ...category.challenges.filter(({ id }) => results[id]).map((challenge) => ({
      ...challenge,
      artGame: undefined,
      rounds: undefined,
      title: previousTitles[challenge.id] ?? challenge.title,
      prompt: '',
    })),
    ...retired.map(([id, zoneId, title, type]) => ({
      id, zoneId, title, type, assets: [], creditReward: 0,
    })),
  ]
  const challenges = category.mapHotspots.flatMap(({ id }) => catalog.filter(({ zoneId }) => zoneId === id))
  return {
    ...category, challenges,
    weightedScoring: {
      ...category.weightedScoring,
      scoreGroups: challenges.map(({ id, title }) => ({ id, label: title, weight: 1, challengeIds: [id] })),
    },
  }
}
