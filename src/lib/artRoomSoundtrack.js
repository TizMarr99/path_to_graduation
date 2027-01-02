const tracks = import.meta.glob('../assets/arte-mito/*.mp3', {
  eager: true,
  import: 'default',
  query: '?url',
})

const track = (name) => tracks[`../assets/arte-mito/${name}.mp3`] ?? ''
const satie = track('satie-gymnopedie-1')
const liszt = track('liszt-dante')
const labyrinthMusic = {
  'filo-orfeo': '/arte-mito/audio/filo.mp3',
  'filo-perseo': '/arte-mito/audio/filo-perseo.mp3',
  'filo-teseo': '/arte-mito/audio/filo-teseo.mp3',
}
const infernoWind = '/arte-mito/audio/vento-inferno.ogg'

export const artRoomAmbientSrc = track('buckley-dragons-lullaby') || satie

export function getArtRoomGameMusic(challenge, draft) {
  if (challenge?.id === 'am-tela-ritorno') {
    const night = draft?.telaDusk || (draft?.telaMapOpen ?? draft?.orderedItemIds?.some(Boolean))
    return { src: night ? '/arte-mito/audio/tela-notte.mp3' : '/arte-mito/audio/tela-alba.mp3', volume: 0.15 }
  }
  if (challenge?.id === 'am-illusioni' || challenge?.id === 'am-artisti') {
    return satie && satie !== artRoomAmbientSrc ? { src: satie } : null
  }
  if (challenge?.id === 'am-pezzo-mito') {
    const round = challenge.rounds?.[draft?.roundCursor ?? 0]
    const path = draft?.multiRoundAnswers?.[round?.id]
    const atCenter = round?.maze?.encounter && path?.at(-1) === round.maze.encounter.cell
    return { src: labyrinthMusic[round?.id], volume: 0.125, pause: Boolean(atCenter && !draft?.mazeEncounterSeen?.[round.id]) }
  }
  if (challenge?.id === 'am-dante') {
    return liszt ? { src: liszt, loopAfterSrc: infernoWind } : { src: infernoWind }
  }
  return null
}
