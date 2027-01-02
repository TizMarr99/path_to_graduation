export type ChallengeType =
  | 'multiple_choice'
  | 'free_text'
  | 'ordering'
  | 'multi_stage_progressive_reveal'
  | 'intruder'
  | 'sequence_reconstruction'
  | 'guess_title_author'
  | 'face_morph'
  | 'fill_lyrics'
  | 'musical_chain'
  | 'hitster'
  | 'speedrun_characters'
  | 'image_option_matching'
  | 'column_reorder_matching'
  | 'card_matching'
  | 'memory_palette'
  | 'multi_round_quiz'
  | 'visual_timeline'
  | 'progressive_clue_rounds'

export type ChallengeDifficulty = 'easy' | 'medium' | 'hard'
export type ChallengeSpeaker = 'guardian' | 'inquisitor' | 'curator' | 'critic' | 'neutral'
export type CategoryKind = 'room' | 'side_game' | 'final_path'
export type ChallengeAssetKind = 'image' | 'audio' | 'video'
export type RewardArtifactType = 'hint' | 'shield' | 'light_key'

export interface ChallengeAsset {
  id?: string
  kind: ChallengeAssetKind
  src: string
  alt?: string
  caption?: string
}

export interface CategoryFear {
  id: string
  name: string
  icon?: string
  description: string
  sfxSrc?: string | string[]
  spiderImageSrc?: string
  flyingInsectImageSrcs?: string[]
}

export interface RewardArtifact {
  type: RewardArtifactType
  label: string
  description: string
}

export interface CategoryMapHotspot {
  id: string
  label: string
  description?: string
  introPrompt?: string
  icon?: string
  x: number
  y: number
  width: number
  height: number
}

export interface AcceptedAnswerGroup {
  id?: string
  acceptedAnswers: string[]
}

export interface ChoiceItem {
  id: string
  text: string
  description?: string
  colorHex?: string
  imageSrc?: string
  imagePart?: 'top' | 'bottom'
  mirror?: boolean
  assets?: ChallengeAsset[]
}

export interface OrderedItem {
  id: string
  label: string
  description?: string
}

export interface SequenceSegment {
  id: string
  label: string
  description?: string
}

export interface RevealStage {
  id: string
  title?: string
  body: string
  assets?: ChallengeAsset[]
}

export interface ProgressiveRevealMultipleChoiceSolution {
  mode: 'multiple_choice'
  choices: ChoiceItem[]
  correctChoiceId: string
}

export interface ProgressiveRevealFreeTextSolution {
  mode: 'free_text'
  acceptedAnswers: string[]
}

export type ProgressiveRevealSolution =
  | ProgressiveRevealMultipleChoiceSolution
  | ProgressiveRevealFreeTextSolution

export interface ProgressiveRevealScoring {
  maxScore: number
  revealPenalty: number
  minScore: number
}

export interface GuessTitleAuthorScoring {
  passThreshold: number
  fullMatchRatio: number
  partialMatchRatio: number
}

export interface FillLyricsScoring {
  minimumWordMatchRatio: number
  maxScore?: number
}

export interface MusicalChainScoring {
  maxScore: number
  revealPenalty: number
  minScore: number
}

export interface HitsterScoring {
  minimumCorrectPlacements: number
}

export interface MusicalChainStage {
  id: string
  title?: string
  assets: ChallengeAsset[]
}

export interface HitsterTrack {
  id: string
  year: number
  title: string
  titleAcceptedAnswers: string[]
  artist: string
  artistAcceptedAnswers: string[]
  assets: ChallengeAsset[]
}

export interface ChallengeBase<T extends ChallengeType> {
  contentVersion?: number
  id: string
  zoneId?: string
  quizSubType?: string
  contentStatus?: 'ready' | 'pending' | 'legacy'
  difficulty: ChallengeDifficulty
  type: T
  title?: string
  prompt: string
  subgameIntroText?: string
  infoText?: string
  roundMusicSrc?: string
  assets: ChallengeAsset[]
  hint: string
  explanation: string
  introNarration?: string
  successMessage?: string
  failureMessage?: string
  speaker: ChallengeSpeaker
  creditReward?: number
  hintCost?: number
}

export interface MultipleChoiceChallenge extends ChallengeBase<'multiple_choice'> {
  choices: ChoiceItem[]
  correctChoiceId: string
}

export interface FreeTextChallenge extends ChallengeBase<'free_text'> {
  acceptedAnswers: string[]
  placeholder?: string
}

export interface OrderingChallenge extends ChallengeBase<'ordering'> {
  items: OrderedItem[]
  correctOrder: string[]
  initialOrder: string[]
}

export interface ProgressiveRevealChallenge
  extends ChallengeBase<'multi_stage_progressive_reveal'> {
  stages: RevealStage[]
  initialVisibleStages: number
  solution: ProgressiveRevealSolution
  scoring: ProgressiveRevealScoring
}

export interface IntruderChallenge extends ChallengeBase<'intruder'> {
  items: ChoiceItem[]
  intruderId: string
}

export interface SequenceReconstructionChallenge
  extends ChallengeBase<'sequence_reconstruction'> {
  segments: SequenceSegment[]
  correctOrder: string[]
  initialOrder: string[]
}

export interface GuessTitleAuthorChallenge
  extends ChallengeBase<'guess_title_author'> {
  acceptedTitleAnswers: string[]
  acceptedAuthorAnswers: string[]
  titlePlaceholder?: string
  authorPlaceholder?: string
  scoring: GuessTitleAuthorScoring
}

export interface FaceMorphChallenge extends ChallengeBase<'face_morph'> {
  charactersGroups: AcceptedAnswerGroup[]
  answerSlots: number
  minimumCorrectGroups: number
  placeholder?: string
}

export interface FillLyricsChallenge extends ChallengeBase<'fill_lyrics'> {
  solutionText: string
  placeholder?: string
  scoring: FillLyricsScoring
}

export interface MusicalChainChallenge extends ChallengeBase<'musical_chain'> {
  stages: MusicalChainStage[]
  acceptedAnswers: string[]
  scoring: MusicalChainScoring
}

export interface HitsterChallenge extends ChallengeBase<'hitster'> {
  tracks: HitsterTrack[]
  initialOrder: string[]
  correctOrder: string[]
  scoring: HitsterScoring
}

export interface SpeedrunCharacter {
  id: string
  showName: string
  assets: ChallengeAsset[]
  acceptedAnswers: string[]
}

export interface SpeedrunCharactersChallenge extends ChallengeBase<'speedrun_characters'> {
  timerSeconds: number
  minimumCorrect: number
  characters: SpeedrunCharacter[]
}

export interface ImageOptionMatchingItem {
  id: string
  label?: string
  assets: ChallengeAsset[]
  correctOptionId: string
}

export interface ImageOptionMatchingOption {
  id: string
  label: string
  icon?: string
  assets?: ChallengeAsset[]
}

export interface ImageOptionMatchingChallenge extends ChallengeBase<'image_option_matching'> {
  items: ImageOptionMatchingItem[]
  options: ImageOptionMatchingOption[]
  minimumCorrectPairs: number
}

export interface ColumnReorderRow {
  id: string
  correctOrder: string[]
  bonusNameAcceptedAnswers?: string[]
}

export interface ColumnReorderCell {
  id: string
  column: number
  assets: ChallengeAsset[]
}

export interface ColumnReorderMatchingChallenge extends ChallengeBase<'column_reorder_matching'> {
  columns: string[]
  rows: ColumnReorderRow[]
  cells: ColumnReorderCell[]
  shuffledColumnOrders: string[][]
  lockedColumns?: number[]
  minimumCorrectRows: number
  bonusNameCredit?: number
}

export interface CardMatchingItem {
  id: string
  assets: ChallengeAsset[]
  correctNumber: string
  correctSuit: string
}

export interface CardMatchingChallenge extends ChallengeBase<'card_matching'> {
  items: CardMatchingItem[]
  numberOptions: string[]
  suitOptions: string[]
  minimumCorrect: number
}

export interface ColorSwatch {
  id: string
  name: string
  hex: string
}

export interface MemoryPaletteRound {
  prompt: string
  id: string
  title?: string
  assets: ChallengeAsset[]
  displaySeconds: number
  colors: ColorSwatch[]
  correctColorIds: string[]
}

export interface MemoryPaletteChallenge extends ChallengeBase<'memory_palette'> {
  rounds: MemoryPaletteRound[]
  minimumCorrectRounds: number
}

export type MultiRoundMode = 'multiple_choice' | 'free_text' | 'text_fields' | 'multiple_select' | 'ordering' | 'classification' | 'restoration' | 'image_point'

export type ArtGame = 'weaving' | 'inferno' | 'labels' | 'shadows' | 'illusions'
export type ArtPoint = [number, number]
export type ArtArea = [number, number, number, number]
export type ArtView = Record<'rotation' | 'angle' | 'distance' | 'tiltX' | 'tiltY', number>

export interface ArtDiscovery {
  view: ArtView
  choice: string
  second?: string | ArtPoint[]
}

export interface ArtRoundTools {
  lamps?: number[]
  initialView?: ArtView
  view?: ArtView
  frozen?: ArtView | null
  observationChoice?: string
  choice?: string
  failedOnce?: boolean
  discovery?: ArtDiscovery
  second?: string | ArtPoint[]
}

interface PreviousRoundQuestion {
  choices: ChoiceItem[]
  correctChoiceId: string
  explanation?: string
}

export interface ArtRoundContent {
  minimumWords?: number
  hint?: string
  hintAssets?: ChallengeAsset[]
  sound?: string
  tool?: 'lantern' | 'ruler'
  area?: ArtArea
  people?: string[][]
  hotspots?: { label: string; text: string; xy: ArtPoint }[]
  field?: string
  corrections?: ChoiceItem[]
  correctCorrectionId?: string
  pivot?: ArtPoint
  observation?: { prompt: string; area: ArtArea; rotation?: 180; choices: ChoiceItem[]; correctChoiceId: string }
  restorationSize?: [number, number]
  previousOrder?: string[]
  previousQuestion?: PreviousRoundQuestion | PreviousRoundQuestion[]
  faceViews?: boolean
  legacyChoices?: ChoiceItem[]
  validView?: Partial<Record<keyof ArtView, [number, number]>>
  second?: { prompt: string; choices: ChoiceItem[]; correctChoiceId: string } |
    { prompt: string; areas: ArtArea[] }
}

export interface RoundAnswerField {
  id: string
  label: string
  acceptedAnswers: string[]
}
export type MultiRoundVisualMode = 'detail' | 'intruder' | 'dupe' | 'emoji' | 'notes' | 'general'

export interface AriadneMaze {
  size: number
  wallsImage: string
  entrance: string
  exit: string
  passages: [string, string][]
  medallions: { id: string; label: string; description: string; image: string }[]
  questions: { prompt: string; correctCell: string; cells: [string, string] }[]
  encounter?: { cell: string; afterNodes: number; image: string }
}

export interface MultiRoundQuizRound {
  maze?: AriadneMaze
  art?: ArtRoundContent
  questionNote?: string
  solutionLabel?: string
  recognizedBrands?: string[]
  answerAssets?: ChallengeAsset[]
  /** Revealed only after the round answer is irrevocably confirmed. */
  solutionAssets?: ChallengeAsset[]
  displaySeconds?: number
  id: string
  title?: string
  prompt: string
  mode: MultiRoundMode
  visualMode?: MultiRoundVisualMode
  assets: ChallengeAsset[]
  choices?: ChoiceItem[]
  correctChoiceId?: string
  correctChoiceIds?: string[]
  correctOrder?: string[]
  answerFields?: RoundAnswerField[]
  minimumCorrectFields?: number
  acceptedAnswers?: string[]
  notes?: string[]
  explanation?: string
}

export interface MultiRoundQuizChallenge extends ChallengeBase<'multi_round_quiz'> {
  artGame?: ArtGame
  artHintCost?: number
  correctOrder?: string[]
  simultaneousRounds?: boolean
  visualMode?: MultiRoundVisualMode
  rounds: MultiRoundQuizRound[]
  minimumCorrectRounds: number
}

export interface VisualTimelineItem extends OrderedItem {
  acceptedStyleAnswers: string[]
  year: number
  assets: ChallengeAsset[]
}

export interface VisualTimelineChallenge extends ChallengeBase<'visual_timeline'> {
  allowEqualYears: boolean
  items: VisualTimelineItem[]
  initialOrder: string[]
  correctOrder: string[]
  minimumCorrectPlacements: number
}

export interface ProgressiveClueRound {
  id: string
  title?: string
  solutionLabel: string
  acceptedAnswers: string[]
  clues: string[]
  prompt?: string
  solutionAssets?: ChallengeAsset[]
}

export interface ProgressiveClueRoundsChallenge extends ChallengeBase<'progressive_clue_rounds'> {
  artHintCost?: number
  minimumCorrectRounds: number
  rounds: ProgressiveClueRound[]
  initialVisibleClues: number
  scoring: {
    maxPointsPerRound: number
    revealPenalty: number
    minPointsPerRound: number
    passingScore: number
  }
}

export type Challenge =
  | MultipleChoiceChallenge
  | FreeTextChallenge
  | OrderingChallenge
  | ProgressiveRevealChallenge
  | IntruderChallenge
  | SequenceReconstructionChallenge
  | GuessTitleAuthorChallenge
  | FaceMorphChallenge
  | FillLyricsChallenge
  | MusicalChainChallenge
  | HitsterChallenge
  | SpeedrunCharactersChallenge
  | ImageOptionMatchingChallenge
  | ColumnReorderMatchingChallenge
  | CardMatchingChallenge
  | MemoryPaletteChallenge
  | MultiRoundQuizChallenge
  | VisualTimelineChallenge
  | ProgressiveClueRoundsChallenge

export interface ChallengeDraftAnswer {
  contentVersion?: number
  roundCursor: number
  lockedRounds: Record<string, { answer: string | string[] | ArtPoint | ArtDiscovery; visibleCount: number }>
  roundChoiceOrders: Record<string, string[]>
  /** Item ID to zero-based chronological slot; slot 3 accepts two items. */
  visualTimelineSlots: Record<string, number>
  visualTimelineDecadeAnswers: Record<string, string>
  telaSceneId?: string
  telaMapOpen?: boolean | null
  telaLockedIds?: string[]
  telaOverview?: boolean
  telaDusk?: boolean
  telaRevealed?: boolean
  selectedChoiceId: string
  selectedItemId: string
  textAnswer: string
  orderedItemIds: string[]
  sequenceOrderIds: string[]
  titleAnswer: string
  authorAnswer: string
  faceMorphAnswers: string[]
  hitsterTrackAnswers: Record<string, { titleAnswer: string; artistAnswer: string }>
  hitsterTrackOrderIds: string[]
  speedrunAnswers: Record<string, string>
  speedrunSkippedIds: string[]
  imageOptionSelections: Record<string, string>
  imageOptionItemOrderIds: string[]
  imageOptionSourceOrderIds: string[]
  columnOrders: string[][]
  columnBonusNames: Record<string, string>
  cardSelections: Record<string, { number: string; suit: string }>
  memoryPaletteSelections: Record<string, string[]>
  multiRoundAnswers: Record<string, string | string[] | ArtPoint>
  artPieceOrder?: string[]
  artTools?: Record<string, ArtRoundTools>
  mazeExploredCells?: Record<string, string[]>
  mazeEncounterSeen?: Record<string, boolean>
  visualTimelineOrderIds: string[]
  visualTimelineStyleAnswers: Record<string, string>
  progressiveClueAnswers: Record<string, string>
}

export interface ChallengeRuntimeState {
  visualTimelineRevealedCount: number
  revealedStageCount: number
  musicalChainStageIndex: number
  hitsterRevealedTrackCount: number
  speedrunCurrentIndex: number
  speedrunTimeRemaining: number
  speedrunStarted: boolean
  progressiveClueVisibleCounts: Record<string, number>
  observationDeadlines: Record<string, number>
}

export interface ChallengeFeedback {
  playerAnswers?: { label: string; answer: string }[]
  /** Extra credits paid once with the result; excluded from score and pass thresholds. */
  bonusCredits?: number
  isCorrect: boolean
  title: string
  message: string
  attemptedChallengeId: string
  categoryTitle: string
  speaker: ChallengeSpeaker
  tone: 'idle' | 'success' | 'failure'
  scoreEarned?: number
  maxScore?: number
  solutionLines?: string[]
  metadata?: Record<string, unknown>
}

export interface Category {
  finalGift?: string
  id: string
  kind: CategoryKind
  title: string
  ghost: string
  description: string
  introHeadline?: string
  introLead?: string
  unlockCost: number
  buyAccessCost?: number
  backgroundImage?: string
  ambientAudioSrc?: string
  mapImage?: string
  wrongAnswerImageSrcs?: string[]
  mapHotspots?: CategoryMapHotspot[]
  fear?: CategoryFear | null
  rewardArtifact?: RewardArtifact | null
  characters?: CategoryCharacters
  introNarrative?: CategoryIntroNarrative
  characterComments?: CategoryCharacterComments
  weightedScoring?: WeightedScoringConfig | null
  subPrizes?: SubPrize[]
  challenges: Challenge[]
}

export interface WeightedScoringGroupConfig {
  id: string
  label?: string
  weight: number
  quizTypes?: string[]
  challengeIds?: string[]
  passingThreshold?: number
}

export interface WeightedScoringConfig {
  passingThreshold: number
  typeWeights?: Record<string, number>
  scoreGroups?: WeightedScoringGroupConfig[]
}

export interface SubPrizeCondition {
  type:
    | 'zone_clear'
    | 'type_threshold'
    | 'min_weighted_score'
    | 'perfect_type'
    | 'group_clear'
    | 'groups_threshold'
  zoneId?: string
  quizTypes?: string[]
  groupIds?: string[]
  minPassed?: number
  minScore?: number
  quizType?: string
  threshold?: number
}

export interface SubPrize {
  id: string
  label: string
  description?: string
  familyId?: string
  tierRank?: number
  condition: SubPrizeCondition
}

export interface TypeResult {
  passed: number
  total: number
  score: number
}

export interface ScoreGroupResult extends TypeResult {
  weight: number
  normalizedScore: number
  passingThreshold: number
  isPassing: boolean
}

export interface RoomOutcomeSummary {
  weightedScore?: number | null
  passedByScore?: boolean
  subPrizesWon?: string[]
  typeResults?: Record<string, TypeResult>
  groupResults?: Record<string, ScoreGroupResult>
}

export interface CategoryCharacterInfo {
  id: string
  name: string
  role: string
  imageSrc: string
  fallbackImageSrc?: string
  portraitObjectPosition?: string
  tone: 'gold' | 'silver'
}

export interface CategoryCharacters {
  guardian?: CategoryCharacterInfo
  inquisitor?: CategoryCharacterInfo
  curator?: CategoryCharacterInfo
  critic?: CategoryCharacterInfo
}

export interface CategoryNarrativeMessage {
  name: string
  message: string
}

export interface CategoryIntroNarrative {
  guardian?: CategoryNarrativeMessage
  inquisitor?: CategoryNarrativeMessage
  curator?: CategoryNarrativeMessage
  critic?: CategoryNarrativeMessage
}

export interface CharacterComment {
  speaker: ChallengeSpeaker
  text: string
}

export interface CategoryCharacterComments {
  onCorrect?: CharacterComment[]
  onWrong?: CharacterComment[]
  onHintUsed?: CharacterComment[]
  onHesitation?: CharacterComment[]
}

export interface RawChallengeBase {
  contentVersion?: number
  contentStatus?: 'ready' | 'pending' | 'legacy'
  id: string
  zoneId?: string
  quizSubType?: string
  contentStatus?: 'ready' | 'pending' | 'legacy'
  difficulty: ChallengeDifficulty
  type?: ChallengeType
  mode?: 'multiple_choice' | 'free_text'
  title?: string
  prompt?: string
  introText?: string
  subgameIntroText?: string
  infoText?: string
  roundMusicSrc?: string
  assets?: Array<string | ChallengeAsset>
  hint?: string
  explanation?: string
  introNarration?: string
  successMessage?: string
  failureMessage?: string
  speaker?: ChallengeSpeaker
}

export interface RawMultipleChoiceChallenge extends RawChallengeBase {
  type?: 'multiple_choice'
  mode?: 'multiple_choice'
  choices: ChoiceItem[]
  correctChoiceId: string
}

export interface RawFreeTextChallenge extends RawChallengeBase {
  type?: 'free_text'
  mode?: 'free_text'
  acceptedAnswers: string[]
  placeholder?: string
}

export interface RawOrderingChallenge extends RawChallengeBase {
  type: 'ordering'
  items: OrderedItem[]
  correctOrder: string[]
  initialOrder?: string[]
}

export interface RawProgressiveRevealChallenge extends RawChallengeBase {
  type: 'multi_stage_progressive_reveal'
  stages: RevealStage[]
  initialVisibleStages?: number
  solution: ProgressiveRevealSolution
  scoring?: Partial<ProgressiveRevealScoring>
}

export interface RawIntruderChallenge extends RawChallengeBase {
  type: 'intruder'
  items: ChoiceItem[]
  intruderId: string
}

export interface RawSequenceReconstructionChallenge extends RawChallengeBase {
  type: 'sequence_reconstruction' | 'puzzle'
  segments?: SequenceSegment[]
  pieces?: SequenceSegment[]
  correctOrder?: string[]
  solutionOrder?: string[]
  initialOrder?: string[]
}

export interface RawGuessTitleAuthorChallenge extends RawChallengeBase {
  type: 'guess_title_author'
  acceptedTitleAnswers?: string[]
  acceptedAuthorAnswers?: string[]
  titlePlaceholder?: string
  authorPlaceholder?: string
  scoring?: Partial<GuessTitleAuthorScoring>
}

export interface RawFaceMorphChallenge extends RawChallengeBase {
  type: 'face_morph'
  charactersGroups?: AcceptedAnswerGroup[]
  singerGroups?: AcceptedAnswerGroup[]
  answerSlots?: number
  minimumCorrectGroups?: number
  placeholder?: string
}

export interface RawFillLyricsChallenge extends RawChallengeBase {
  type: 'fill_lyrics'
  solutionText?: string
  placeholder?: string
  scoring?: Partial<FillLyricsScoring>
}

export interface RawMusicalChainStage {
  id: string
  title?: string
  assets?: Array<string | ChallengeAsset>
}

export interface RawMusicalChainChallenge extends RawChallengeBase {
  type: 'musical_chain'
  stages?: RawMusicalChainStage[]
  acceptedAnswers?: string[]
  scoring?: Partial<MusicalChainScoring>
}

export interface RawHitsterTrack {
  id: string
  year: number
  title: string
  titleAcceptedAnswers?: string[]
  artist: string
  artistAcceptedAnswers?: string[]
  assets?: Array<string | ChallengeAsset>
}

export interface RawHitsterChallenge extends RawChallengeBase {
  type: 'hitster'
  tracks?: RawHitsterTrack[]
  initialOrder?: string[]
  correctOrder?: string[]
  scoring?: Partial<HitsterScoring>
}

export interface RawSpeedrunCharacter {
  id: string
  showName: string
  assets?: Array<string | ChallengeAsset>
  acceptedAnswers: string[]
}

export interface RawSpeedrunCharactersChallenge extends RawChallengeBase {
  type: 'speedrun_characters'
  timerSeconds?: number
  minimumCorrect?: number
  characters?: RawSpeedrunCharacter[]
}

export interface RawImageOptionMatchingItem {
  id: string
  label?: string
  assets?: Array<string | ChallengeAsset>
  correctOptionId: string
}

export interface RawImageOptionMatchingOption {
  id: string
  label: string
  icon?: string
  assets?: Array<string | ChallengeAsset>
}

export interface RawImageOptionMatchingChallenge extends RawChallengeBase {
  type: 'image_option_matching'
  items?: RawImageOptionMatchingItem[]
  options?: RawImageOptionMatchingOption[]
  minimumCorrectPairs?: number
}

export interface RawColumnReorderMatchingChallenge extends RawChallengeBase {
  type: 'column_reorder_matching'
  columns?: string[]
  rows?: ColumnReorderRow[]
  cells?: ColumnReorderCell[]
  shuffledColumnOrders?: string[][]
  lockedColumns?: number[]
  minimumCorrectRows?: number
  bonusNameCredit?: number
}

export interface RawCardMatchingItem {
  id: string
  assets?: Array<string | ChallengeAsset>
  correctNumber: string
  correctSuit: string
}

export interface RawCardMatchingChallenge extends RawChallengeBase {
  type: 'card_matching'
  items?: RawCardMatchingItem[]
  numberOptions?: string[]
  suitOptions?: string[]
  minimumCorrect?: number
}

export interface RawMemoryPaletteRound {
  prompt?: string
  id: string
  title?: string
  assets?: Array<string | ChallengeAsset>
  displaySeconds?: number
  colors: ColorSwatch[]
  correctColorIds: string[]
}

export interface RawMemoryPaletteChallenge extends RawChallengeBase {
  type: 'memory_palette'
  rounds?: RawMemoryPaletteRound[]
  minimumCorrectRounds?: number
}

export interface RawMultiRoundQuizRound {
  maze?: AriadneMaze
  art?: ArtRoundContent
  questionNote?: string
  solutionLabel?: string
  recognizedBrands?: string[]
  answerAssets?: Array<string | ChallengeAsset>
  solutionAssets?: Array<string | ChallengeAsset>
  displaySeconds?: number
  id: string
  title?: string
  prompt: string
  mode?: MultiRoundMode
  visualMode?: MultiRoundVisualMode
  assets?: Array<string | ChallengeAsset>
  choices?: ChoiceItem[]
  correctChoiceId?: string
  correctChoiceIds?: string[]
  correctOrder?: string[]
  answerFields?: RoundAnswerField[]
  minimumCorrectFields?: number
  acceptedAnswers?: string[]
  notes?: string[]
  explanation?: string
}

export interface RawMultiRoundQuizChallenge extends RawChallengeBase {
  artGame?: ArtGame
  artHintCost?: number
  correctOrder?: string[]
  simultaneousRounds?: boolean
  type: 'multi_round_quiz'
  visualMode?: MultiRoundVisualMode
  rounds?: RawMultiRoundQuizRound[]
  minimumCorrectRounds?: number
}

export interface RawVisualTimelineItem extends OrderedItem {
  acceptedStyleAnswers?: string[]
  year: number
  assets?: Array<string | ChallengeAsset>
}

export interface RawVisualTimelineChallenge extends RawChallengeBase {
  type: 'visual_timeline'
  allowEqualYears?: boolean
  items?: RawVisualTimelineItem[]
  initialOrder?: string[]
  correctOrder?: string[]
  minimumCorrectPlacements?: number
}

export interface RawProgressiveClueRoundsChallenge extends RawChallengeBase {
  artHintCost?: number
  minimumCorrectRounds?: number
  type: 'progressive_clue_rounds'
  rounds?: ProgressiveClueRound[]
  initialVisibleClues?: number
  scoring?: Partial<ProgressiveClueRoundsChallenge['scoring']>
}

export type RawChallenge =
  | RawMultipleChoiceChallenge
  | RawFreeTextChallenge
  | RawOrderingChallenge
  | RawProgressiveRevealChallenge
  | RawIntruderChallenge
  | RawSequenceReconstructionChallenge
  | RawGuessTitleAuthorChallenge
  | RawFaceMorphChallenge
  | RawFillLyricsChallenge
  | RawMusicalChainChallenge
  | RawHitsterChallenge
  | RawSpeedrunCharactersChallenge
  | RawImageOptionMatchingChallenge
  | RawColumnReorderMatchingChallenge
  | RawCardMatchingChallenge
  | RawMemoryPaletteChallenge
  | RawMultiRoundQuizChallenge
  | RawVisualTimelineChallenge
  | RawProgressiveClueRoundsChallenge

export interface DailyStats {
  date: string
  quizzesStarted: number
  attemptsRemaining: number
  wrongAnswers: number
  livesRemaining: number
  lastResetAt: number
}

export interface RoomSessionSummary {
  categoryId: string
  startedAt: number
  completedAt: number
  correctCount: number
  wrongCount: number
  passed: boolean
  unlockedCategoryIds: string[]
  prizeAwarded: boolean
  outcomeSummary?: RoomOutcomeSummary | null
}

export interface RoomCompletedSessionSnapshot {
  challengeResults: Record<string, ChallengeFeedback>
  challengeStatesByChallengeId?: Record<string, ChallengeRuntimeState>
  completedAt: number
  currentChallengeId: string
  correctCount: number
  draftAnswersByChallengeId?: Record<string, ChallengeDraftAnswer>
  totalChallenges: number
  wrongCount: number
  outcomeSummary?: RoomOutcomeSummary | null
}

export interface RoomProgress {
  categoryId: string
  startedAt: number | string | null
  /** Explicit narrative gate; null/absent uses the legacy startedAt fallback. */
  introSeen?: boolean | null
  sessions: RoomSessionSummary[]
  completionCount?: number
  totalResolvedChallenges?: number
  lastSessionSummary?: RoomSessionSummary | null
  lastCompletedSession: RoomCompletedSessionSnapshot | null
  unlockedByScore: boolean
  prizeWon: boolean
  buyAccessAvailable: boolean
  lastOutcomeSummary?: RoomOutcomeSummary | null
  victoryModalSeen?: boolean
  archiveAvailable?: boolean
}

export interface PendingBridgeTransition {
  sourceCategoryId: string
  targetCategoryId: string
  createdAt: string
  bridgeCompletedAt: string | null
}

export interface TransitionState {
  pendingBridge: PendingBridgeTransition | null
}

export interface PlayerState {
  version: 1
  stateRevision: number
  createdAt: number
  credits: number
  stats: DailyStats
  roomProgress: Record<string, RoomProgress>
  unlockedCategoryIds: string[]
  currentRoom: string | null
  currentChallengeId: string
  activeSession: Record<string, unknown> | null
  lastPlayedAt: string | null
  transitionState: TransitionState
  rewardState?: Record<string, unknown>
  emailState?: Record<string, unknown>
  /** Unsaved entries only; acknowledged IDs are removed by the provider. */
  _creditMovements?: PendingCreditMovement[]
  _roomArchives?: Array<{ id: string; categoryId: string; archive: Record<string, unknown> }>
}

export interface PendingCreditMovement {
  id: string
  delta: number
  kind: 'challenge_reward' | 'hint' | 'extra_time' | 'room_access' | 'bundle_access' | 'bonus' | 'spend'
  label: string
  category_id: string | null
  challenge_id: string | null
}

export interface CreditMovement {
  id: string
  seq: number
  root_id: string
  reverses_id: string | null
  operation_id: string | null
  is_effective: boolean
  is_current?: boolean
  kind: string
  label: string
  delta: number
  balance_after: number
  category_id: string | null
  challenge_id: string | null
  created_at: string
}

export interface AdminMoneyLine {
  label: string
  source_ids: string[]
  defaultDelta: number
  delta: number
  category_id?: string | null
  challenge_id?: string | null
}

export interface RawCategory {
  finalGift?: string
  id: string
  kind?: CategoryKind
  title: string
  ghost: string
  description: string
  introHeadline?: string
  introLead?: string
  unlockCost?: number
  buyAccessCost?: number
  backgroundImage?: string
  ambientAudioSrc?: string
  mapImage?: string
  wrongAnswerImageSrcs?: string[]
  mapHotspots?: CategoryMapHotspot[]
  fear?: CategoryFear | null
  rewardArtifact?: RewardArtifact | null
  characters?: CategoryCharacters
  introNarrative?: CategoryIntroNarrative
  characterComments?: CategoryCharacterComments
  weightedScoring?: WeightedScoringConfig | null
  subPrizes?: SubPrize[]
  challenges?: RawChallenge[]
  questions?: Array<RawMultipleChoiceChallenge | RawFreeTextChallenge>
}
