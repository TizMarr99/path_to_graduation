import { applyChallengeContent } from './challengeContent.js'
import rawCategories from '../data/categories/index.js'
import { normalizeRoomSpeaker } from './roomSpeakers'

const STATIC_ASSET_PREFIXES = new Map([
  ['/src/data/musica/', '/musica/'],
])

function resolveStaticAssetPath(src = '') {
  for (const [sourcePrefix, publicPrefix] of STATIC_ASSET_PREFIXES.entries()) {
    if (src.startsWith(sourcePrefix)) {
      return src.replace(sourcePrefix, publicPrefix)
    }
  }

  return src
}

/**
 * @param {import('../types/challenge').RawChallenge} rawChallenge
 * @returns {import('../types/challenge').ChallengeType}
 */
function resolveChallengeType(rawChallenge) {
  const declaredType = rawChallenge.type ?? rawChallenge.mode ?? 'multiple_choice'

  if (declaredType === 'puzzle') {
    return 'sequence_reconstruction'
  }

  return declaredType
}

/**
 * @param {Array<string | import('../types/challenge').ChallengeAsset> | undefined} rawAssets
 * @returns {import('../types/challenge').ChallengeAsset[]}
 */
function normalizeAssets(rawAssets = []) {
  return rawAssets.map((asset, index) => {
    if (typeof asset === 'string') {
      return {
        id: `asset-${index}`,
        kind: 'image',
        src: resolveStaticAssetPath(asset),
      }
    }

    return {
      id: asset.id ?? `asset-${index}`,
      kind: asset.kind ?? asset.type ?? 'image',
      src: resolveStaticAssetPath(asset.src),
      alt: asset.alt ?? '',
      caption: asset.caption ?? '',
    }
  })
}

/**
 * @param {import('../types/challenge').RawChallengeBase} rawChallenge
 * @returns {import('../types/challenge').ChallengeSpeaker}
 */
function normalizeSpeaker(rawChallenge) {
  return normalizeRoomSpeaker(rawChallenge.speaker)
}

function normalizeHintCost(rawHintCost, creditReward) {
  const safeReward = Math.max(1, creditReward)
  const fallbackHintCost = Math.max(1, Math.floor(safeReward * 0.5))

  if (typeof rawHintCost !== 'number' || Number.isNaN(rawHintCost)) {
    return fallbackHintCost
  }

  return Math.max(1, Math.floor(rawHintCost))
}

/**
 * @param {import('../types/challenge').RawChallengeBase} rawChallenge
 * @returns {import('../types/challenge').ChallengeBase}
 */
function createChallengeBase(rawChallenge) {
  const creditReward = rawChallenge.creditReward ?? 10
  const ready = !rawChallenge.contentStatus || rawChallenge.contentStatus === 'ready'
  const prompt = ready ? rawChallenge.prompt ?? rawChallenge.introText ?? '' : 'Prova in revisione editoriale.'
  const hint = ready ? rawChallenge.hint ?? '' : ''

  return {
    id: rawChallenge.id,
    contentVersion: rawChallenge.contentVersion,
    zoneId: rawChallenge.zoneId ?? '',
    quizSubType: rawChallenge.quizSubType ?? '',
    difficulty: rawChallenge.difficulty,
    contentStatus: rawChallenge.contentStatus ?? 'ready',
    type: resolveChallengeType(rawChallenge),
    title: rawChallenge.title ?? '',
    prompt,
    subgameIntroText: ready ? rawChallenge.subgameIntroText ?? '' : prompt,
    infoText: ready ? rawChallenge.infoText ?? prompt : prompt,
    roundMusicSrc: resolveStaticAssetPath(rawChallenge.roundMusicSrc ?? ''),
    assets: normalizeAssets(rawChallenge.assets),
    hint,
    explanation: rawChallenge.explanation ?? '',
    introNarration: rawChallenge.introNarration ?? '',
    successMessage: rawChallenge.successMessage ?? '',
    failureMessage: rawChallenge.failureMessage ?? '',
    speaker: normalizeSpeaker(rawChallenge),
    creditReward,
    hintCost: hint ? normalizeHintCost(rawChallenge.hintCost, creditReward) : undefined,
  }
}

/**
 * @param {string[]} ids
 * @param {string[]} fallbackIds
 * @returns {string[]}
 */
function normalizeOrder(ids = [], fallbackIds = []) {
  if (!ids.length) {
    return [...fallbackIds]
  }

  const knownIds = new Set(fallbackIds)

  return ids.filter((id) => knownIds.has(id))
}

function normalizeFear(rawFear) {
  if (!rawFear?.id) {
    return null
  }

  const rawSfx = rawFear.sfxSrc
  const sfxSrc = Array.isArray(rawSfx)
    ? rawSfx.map((s) => resolveStaticAssetPath(s))
    : resolveStaticAssetPath(rawSfx ?? '')

  return {
    id: rawFear.id,
    name: rawFear.name ?? '',
    icon: rawFear.icon ?? '',
    description: rawFear.description ?? '',
    sfxSrc,
    spiderImageSrc: resolveStaticAssetPath(rawFear.spiderImageSrc ?? ''),
    flyingInsectImageSrcs: Array.isArray(rawFear.flyingInsectImageSrcs)
      ? rawFear.flyingInsectImageSrcs.filter((src) => typeof src === 'string' && src.trim()).map(resolveStaticAssetPath)
      : [],
  }
}

function normalizeRewardArtifact(rawRewardArtifact) {
  if (!rawRewardArtifact?.type) {
    return null
  }

  return {
    type: rawRewardArtifact.type,
    label: rawRewardArtifact.label ?? '',
    description: rawRewardArtifact.description ?? '',
  }
}

function normalizeMapHotspots(rawMapHotspots = []) {
  return rawMapHotspots.map((hotspot) => ({
    id: hotspot.id,
    label: hotspot.label ?? '',
    description: hotspot.description ?? '',
    introPrompt: hotspot.introPrompt ?? '',
    icon: hotspot.icon ?? '',
    x: hotspot.x ?? 0,
    y: hotspot.y ?? 0,
    width: hotspot.width ?? 0,
    height: hotspot.height ?? 0,
  }))
}

/**
 * @param {import('../types/challenge').RawChallenge} rawChallenge
 * @returns {import('../types/challenge').Challenge}
 */
function normalizeChallenge(rawChallenge) {
  const baseChallenge = createChallengeBase(rawChallenge)
  const challengeType = resolveChallengeType(rawChallenge)

  if (challengeType === 'guess_title_author') {
    return {
      ...baseChallenge,
      type: 'guess_title_author',
      acceptedTitleAnswers: rawChallenge.acceptedTitleAnswers ?? [],
      acceptedAuthorAnswers: rawChallenge.acceptedAuthorAnswers ?? [],
      titlePlaceholder: rawChallenge.titlePlaceholder ?? '',
      authorPlaceholder: rawChallenge.authorPlaceholder ?? '',
      scoring: {
        passThreshold: rawChallenge.scoring?.passThreshold ?? 2,
        fullMatchRatio: rawChallenge.scoring?.fullMatchRatio ?? 1,
        partialMatchRatio: rawChallenge.scoring?.partialMatchRatio ?? 0.5,
      },
    }
  }

  if (challengeType === 'face_morph') {
    return {
      ...baseChallenge,
      type: 'face_morph',
      charactersGroups: rawChallenge.charactersGroups ?? rawChallenge.singerGroups ?? [],
      answerSlots: rawChallenge.answerSlots ?? 3,
      minimumCorrectGroups: rawChallenge.minimumCorrectGroups ?? 2,
      placeholder: rawChallenge.placeholder ?? '',
    }
  }

  if (challengeType === 'fill_lyrics') {
    return {
      ...baseChallenge,
      type: 'fill_lyrics',
      solutionText: rawChallenge.solutionText ?? '',
      placeholder: rawChallenge.placeholder ?? '',
      scoring: {
        minimumWordMatchRatio: rawChallenge.scoring?.minimumWordMatchRatio ?? 0.7,
        maxScore: rawChallenge.scoring?.maxScore,
      },
    }
  }

  if (challengeType === 'multiple_choice') {
    return {
      ...baseChallenge,
      type: 'multiple_choice',
      choices: rawChallenge.choices ?? [],
      correctChoiceId: rawChallenge.correctChoiceId ?? '',
    }
  }

  if (challengeType === 'ordering') {
    const itemIds = (rawChallenge.items ?? []).map((item) => item.id)

    return {
      ...baseChallenge,
      type: 'ordering',
      items: rawChallenge.items ?? [],
      correctOrder: normalizeOrder(rawChallenge.correctOrder, itemIds),
      initialOrder: normalizeOrder(rawChallenge.initialOrder, itemIds),
      minimumCorrectPlacements: rawChallenge.minimumCorrectPlacements ?? itemIds.length,
    }
  }

  if (challengeType === 'multi_stage_progressive_reveal') {
    const stageCount = rawChallenge.stages?.length ?? 0

    return {
      ...baseChallenge,
      type: 'multi_stage_progressive_reveal',
      stages: (rawChallenge.stages ?? []).map((stage) => ({
        ...stage,
        assets: normalizeAssets(stage.assets),
      })),
      initialVisibleStages: Math.min(
        Math.max(rawChallenge.initialVisibleStages ?? 1, 1),
        Math.max(stageCount, 1),
      ),
      solution: rawChallenge.solution,
      scoring: {
        maxScore: rawChallenge.scoring?.maxScore ?? 5,
        revealPenalty: rawChallenge.scoring?.revealPenalty ?? 1,
        minScore: rawChallenge.scoring?.minScore ?? 1,
      },
    }
  }

  if (challengeType === 'intruder') {
    return {
      ...baseChallenge,
      type: 'intruder',
      items: rawChallenge.items ?? [],
      intruderId: rawChallenge.intruderId ?? '',
    }
  }

  if (challengeType === 'sequence_reconstruction') {
    const segments = rawChallenge.segments ?? rawChallenge.pieces ?? []
    const segmentIds = segments.map((segment) => segment.id)

    return {
      ...baseChallenge,
      type: 'sequence_reconstruction',
      segments,
      correctOrder: normalizeOrder(
        rawChallenge.correctOrder ?? rawChallenge.solutionOrder,
        segmentIds,
      ),
      initialOrder: normalizeOrder(rawChallenge.initialOrder, segmentIds),
    }
  }

  if (challengeType === 'musical_chain') {
    return {
      ...baseChallenge,
      type: 'musical_chain',
      stages: (rawChallenge.stages ?? []).map((stage) => ({
        id: stage.id,
        title: stage.title ?? '',
        assets: normalizeAssets(stage.assets),
      })),
      acceptedAnswers: rawChallenge.acceptedAnswers ?? [],
      scoring: {
        maxScore: rawChallenge.scoring?.maxScore ?? 3,
        revealPenalty: rawChallenge.scoring?.revealPenalty ?? 1,
        minScore: rawChallenge.scoring?.minScore ?? 0,
      },
    }
  }

  if (challengeType === 'hitster') {
    const tracks = rawChallenge.tracks ?? []
    const trackIds = tracks.map((track) => track.id)

    return {
      ...baseChallenge,
      type: 'hitster',
      tracks: tracks.map((track) => ({
        id: track.id,
        year: track.year,
        title: track.title,
        titleAcceptedAnswers: track.titleAcceptedAnswers ?? [track.title],
        artist: track.artist,
        artistAcceptedAnswers: track.artistAcceptedAnswers ?? [track.artist],
        assets: normalizeAssets(track.assets),
      })),
      initialOrder: normalizeOrder(rawChallenge.initialOrder, trackIds),
      correctOrder: normalizeOrder(rawChallenge.correctOrder, trackIds),
      scoring: {
        minimumCorrectPlacements: rawChallenge.scoring?.minimumCorrectPlacements ?? 3,
      },
    }
  }

  if (challengeType === 'speedrun_characters') {
    return {
      ...baseChallenge,
      type: 'speedrun_characters',
      timerSeconds: rawChallenge.timerSeconds ?? 40,
      minimumCorrect: rawChallenge.minimumCorrect ?? 7,
      characters: (rawChallenge.characters ?? []).map((character) => ({
        id: character.id,
        showName: character.showName ?? '',
        assets: normalizeAssets(character.assets),
        acceptedAnswers: character.acceptedAnswers ?? [],
      })),
    }
  }

  if (challengeType === 'image_option_matching') {
    return {
      ...baseChallenge,
      type: 'image_option_matching',
      items: (rawChallenge.items ?? []).map((item) => ({
        id: item.id,
        label: item.label ?? '',
        assets: normalizeAssets(item.assets),
        correctOptionId: item.correctOptionId ?? '',
      })),
      options: (rawChallenge.options ?? []).map((option) => ({
        id: option.id,
        label: option.label ?? '',
        icon: resolveStaticAssetPath(option.icon ?? ''),
        assets: normalizeAssets(option.assets),
      })),
      minimumCorrectPairs: rawChallenge.minimumCorrectPairs ?? 3,
    }
  }

  if (challengeType === 'column_reorder_matching') {
    return {
      ...baseChallenge,
      type: 'column_reorder_matching',
      columns: rawChallenge.columns ?? [],
      rows: (rawChallenge.rows ?? []).map((row) => ({
        id: row.id,
        correctOrder: row.correctOrder ?? [],
        bonusNameAcceptedAnswers: row.bonusNameAcceptedAnswers ?? [],
      })),
      cells: (rawChallenge.cells ?? []).map((cell) => ({
        id: cell.id,
        column: cell.column ?? 0,
        assets: normalizeAssets(cell.assets),
      })),
      shuffledColumnOrders: rawChallenge.shuffledColumnOrders ?? [],
      lockedColumns: rawChallenge.lockedColumns ?? [],
      minimumCorrectRows: rawChallenge.minimumCorrectRows ?? 3,
      bonusNameCredit: rawChallenge.bonusNameCredit ?? 0,
    }
  }

  if (challengeType === 'card_matching') {
    return {
      ...baseChallenge,
      type: 'card_matching',
      items: (rawChallenge.items ?? []).map((item) => ({
        id: item.id,
        assets: normalizeAssets(item.assets),
        correctNumber: item.correctNumber ?? '',
        correctSuit: item.correctSuit ?? '',
      })),
      numberOptions: rawChallenge.numberOptions ?? ['1','2','3','4','5','6','7','8','9','10','J','Q','K'],
      suitOptions: rawChallenge.suitOptions ?? ['hearts','diamonds','clubs','spades'],
      minimumCorrect: rawChallenge.minimumCorrect ?? 3,
    }
  }

  if (challengeType === 'memory_palette') {
    return {
      ...baseChallenge,
      type: 'memory_palette',
      rounds: (rawChallenge.rounds ?? []).map((round) => ({
        id: round.id,
        title: round.title ?? '',
        prompt: round.prompt ?? '',
        assets: normalizeAssets(round.assets),
        displaySeconds: Math.max(1, round.displaySeconds ?? 8),
        colors: round.colors ?? [],
        correctColorIds: round.correctColorIds ?? [],
      })),
      minimumCorrectRounds: rawChallenge.minimumCorrectRounds ?? 2,
    }
  }

  if (challengeType === 'multi_round_quiz') {
    return {
      ...baseChallenge,
      type: 'multi_round_quiz',
      ...(rawChallenge.artGame ? {
        artGame: rawChallenge.artGame,
        correctOrder: rawChallenge.correctOrder ?? [],
      } : {}),
      ...(rawChallenge.artHintCost ? { artHintCost: normalizeHintCost(rawChallenge.artHintCost, 0) } : {}),
      simultaneousRounds: rawChallenge.simultaneousRounds ?? false,
      visualMode: rawChallenge.visualMode ?? 'general',
      rounds: (rawChallenge.rounds ?? []).map((round) => ({
        ...(round.maze ? { maze: round.maze } : {}),
        ...(round.art ? { art: {
          ...round.art,
          ...(round.art.hintAssets ? { hintAssets: normalizeAssets(round.art.hintAssets) } : {}),
        } } : {}),
        id: round.id,
        title: round.title ?? '',
        prompt: round.prompt ?? '',
        displaySeconds: round.displaySeconds,
        mode: round.mode ?? 'multiple_choice',
        visualMode: round.visualMode ?? rawChallenge.visualMode ?? 'general',
        assets: normalizeAssets(round.assets),
        choices: (round.choices ?? []).map((choice) => ({
          ...choice,
          ...(choice.assets ? { assets: normalizeAssets(choice.assets) } : {}),
        })),
        correctChoiceId: round.correctChoiceId ?? '',
        acceptedAnswers: round.acceptedAnswers ?? [],
        ...(round.answerFields ? { answerFields: round.answerFields } : {}),
        ...(round.minimumCorrectFields !== undefined ? { minimumCorrectFields: round.minimumCorrectFields } : {}),
        ...(round.correctChoiceIds ? { correctChoiceIds: round.correctChoiceIds } : {}),
        ...(round.correctOrder ? { correctOrder: round.correctOrder } : {}),
        notes: round.notes ?? [],
        explanation: round.explanation ?? '',
        questionNote: round.questionNote ?? '',
        solutionLabel: round.solutionLabel ?? '',
        recognizedBrands: round.recognizedBrands ?? [],
        answerAssets: normalizeAssets(round.answerAssets),
        solutionAssets: normalizeAssets(round.solutionAssets),
      })),
      minimumCorrectRounds: rawChallenge.minimumCorrectRounds ?? 1,
    }
  }

  if (challengeType === 'visual_timeline') {
    const items = rawChallenge.items ?? []
    const itemIds = items.map((item) => item.id)

    return {
      ...baseChallenge,
      type: 'visual_timeline',
      items: items.map((item) => ({
        id: item.id,
        label: item.label ?? '',
        description: item.description ?? '',
        year: item.year,
        acceptedStyleAnswers: item.acceptedStyleAnswers ?? [],
        assets: normalizeAssets(item.assets),
      })),
      initialOrder: normalizeOrder(rawChallenge.initialOrder, itemIds),
      correctOrder: normalizeOrder(rawChallenge.correctOrder, itemIds),
      allowEqualYears: rawChallenge.allowEqualYears ?? false,
      minimumCorrectPlacements: rawChallenge.minimumCorrectPlacements ?? 4,
    }
  }

  if (challengeType === 'progressive_clue_rounds') {
    return {
      ...baseChallenge,
      type: 'progressive_clue_rounds',
      ...(rawChallenge.artHintCost ? { artHintCost: normalizeHintCost(rawChallenge.artHintCost, 0) } : {}),
      minimumCorrectRounds: rawChallenge.minimumCorrectRounds ?? 3,
      rounds: (rawChallenge.rounds ?? []).map((round) => ({
        id: round.id,
        title: round.title ?? '',
        solutionLabel: round.solutionLabel ?? '',
        acceptedAnswers: round.acceptedAnswers ?? [],
        clues: round.clues ?? [],
        prompt: round.prompt ?? '',
        solutionAssets: normalizeAssets(round.solutionAssets),
      })),
      initialVisibleClues: Math.max(1, rawChallenge.initialVisibleClues ?? 1),
      scoring: {
        maxPointsPerRound: rawChallenge.scoring?.maxPointsPerRound ?? 4,
        revealPenalty: rawChallenge.scoring?.revealPenalty ?? 1,
        minPointsPerRound: rawChallenge.scoring?.minPointsPerRound ?? 1,
        passingScore: rawChallenge.scoring?.passingScore ?? 6,
      },
    }
  }

  return {
    ...baseChallenge,
    type: 'free_text',
    acceptedAnswers: rawChallenge.acceptedAnswers ?? [],
    placeholder: rawChallenge.placeholder ?? '',
  }
}

/**
 * @param {import('../types/challenge').RawCategory} rawCategory
 * @returns {import('../types/challenge').Category}
 */
function normalizeCategory(rawCategory) {
  return {
    id: rawCategory.id,
    kind: rawCategory.kind ?? 'room',
    title: rawCategory.title,
    ghost: rawCategory.ghost,
    description: rawCategory.description,
    introHeadline: rawCategory.introHeadline ?? '',
    introLead: rawCategory.introLead ?? '',
    unlockCost: rawCategory.unlockCost ?? 0,
    buyAccessCost: rawCategory.buyAccessCost ?? 0,
    backgroundImage: resolveStaticAssetPath(rawCategory.backgroundImage ?? ''),
    ambientAudioSrc: resolveStaticAssetPath(rawCategory.ambientAudioSrc ?? ''),
    mapImage: resolveStaticAssetPath(rawCategory.mapImage ?? ''),
    wrongAnswerImageSrcs: (rawCategory.wrongAnswerImageSrcs ?? []).map((src) => resolveStaticAssetPath(src)),
    mapHotspots: normalizeMapHotspots(rawCategory.mapHotspots),
    fear: normalizeFear(rawCategory.fear),
    rewardArtifact: normalizeRewardArtifact(rawCategory.rewardArtifact),
    finalGift: rawCategory.finalGift ?? '',
    characters: rawCategory.characters ?? null,
    introNarrative: rawCategory.introNarrative ?? null,
    characterComments: rawCategory.characterComments ?? null,
    weightedScoring: rawCategory.weightedScoring ?? null,
    subPrizes: rawCategory.subPrizes ?? [],
    challenges: (rawCategory.challenges ?? rawCategory.questions ?? []).map(normalizeChallenge),
  }
}

const categories = rawCategories.map(normalizeCategory)

/**
 * @returns {import('../types/challenge').Category[]}
 */
export function getCategories() {
  return categories
}

/**
 * @param {string | undefined} categoryId
 * @returns {import('../types/challenge').Category | null}
 */
export function getCategoryById(categoryId) {
  if (!categoryId) {
    return null
  }

  return categories.find((category) => category.id === categoryId) ?? null
}

export function getRawCategoryChallenges(categoryId) {
  const room = rawCategories.find((entry) => entry.id === categoryId)
  return room?.challenges ?? room?.questions ?? []
}

export function getCategoryWithContent(categoryId, content) {
  const room = getCategoryById(categoryId)
  if (!room || !Object.keys(content ?? {}).length) return room
  return {
    ...room,
    challenges: getRawCategoryChallenges(categoryId).map((challenge) =>
      normalizeChallenge(applyChallengeContent(challenge, content[challenge.id])),
    ),
  }
}
