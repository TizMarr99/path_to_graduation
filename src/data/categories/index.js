import category0 from './musica.json'
import category1 from './serie-film.json'
import category2 from './cura-corpo.json'
import category3 from './arte-mito-letteratura.json'
import { ART_ROOM_ARTIFACT, buildArtRoomPrizes } from '../../lib/artRoomRewards.js'

const artRoom = {
  ...category3,
  rewardArtifact: ART_ROOM_ARTIFACT,
  subPrizes: buildArtRoomPrizes(category3),
}

export default [category0, category1, category2, artRoom]
