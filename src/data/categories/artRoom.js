import catalog from './arte-mito-letteratura.json' with { type: 'json' }
import { ART_ROOM_ARTIFACT, buildArtRoomPrizes } from '../../lib/artRoomRewards.js'

export default {
  ...catalog,
  rewardArtifact: ART_ROOM_ARTIFACT,
  subPrizes: buildArtRoomPrizes(catalog),
}
