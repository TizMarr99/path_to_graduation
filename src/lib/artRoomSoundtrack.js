const tracks = import.meta.glob('../assets/arte-mito/*.mp3', {
  eager: true,
  import: 'default',
  query: '?url',
})

const track = (name) => tracks[`../assets/arte-mito/${name}.mp3`] ?? ''
const satie = track('satie-gymnopedie-1')

export const artRoomAmbientSrc = track('buckley-dragons-lullaby') || satie

export function getArtRoomGameMusic(challenge, draft) {
  if (challenge?.id === 'am-illusioni' || challenge?.id === 'am-artisti') {
    return satie === artRoomAmbientSrc ? '' : satie
  }
  if (challenge?.id === 'am-pezzo-mito') {
    const round = challenge.rounds?.[draft?.roundCursor ?? 0]
    return round?.id === 'filo-orfeo' ? track('gluck-danza-spiriti-beati') : ''
  }
  if (challenge?.id === 'am-dante') return track('liszt-dante') || '/arte-mito/audio/vento-inferno.ogg'
  return ''
}
