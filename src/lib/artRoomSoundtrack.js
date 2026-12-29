const tracks = import.meta.glob('../assets/arte-mito/*.mp3', {
  eager: true,
  import: 'default',
  query: '?url',
})

const track = (name) => tracks[`../assets/arte-mito/${name}.mp3`] ?? ''
const satie = track('satie-gymnopedie-1')
const gluck = track('gluck-danza-spiriti-beati')
const liszt = track('liszt-dante')
const infernoWind = '/arte-mito/audio/vento-inferno.ogg'

export const artRoomAmbientSrc = track('buckley-dragons-lullaby') || satie

export function getArtRoomGameMusic(challenge, draft) {
  if (challenge?.id === 'am-illusioni' || challenge?.id === 'am-artisti') {
    return satie && satie !== artRoomAmbientSrc ? { src: satie } : null
  }
  if (challenge?.id === 'am-pezzo-mito') {
    const round = challenge.rounds?.[draft?.roundCursor ?? 0]
    return round?.id === 'filo-orfeo' && gluck ? { src: gluck } : null
  }
  if (challenge?.id === 'am-dante') {
    return liszt ? { src: liszt, loopAfterSrc: infernoWind } : { src: infernoWind }
  }
  return null
}
