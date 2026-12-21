const textFields = new Set([
  'title', 'prompt', 'introText', 'subgameIntroText', 'infoText', 'hint', 'explanation',
  'successMessage', 'failureMessage', 'placeholder', 'titlePlaceholder', 'authorPlaceholder',
  'label', 'text', 'name', 'description', 'artist', 'alt', 'caption', 'solutionText',
  'solutionLabel', 'questionNote', 'src', 'imageSrc', 'icon', 'roundMusicSrc', 'hex', 'colorHex',
  'correctChoiceId', 'correctOptionId', 'intruderId', 'correctSuit', 'correctNumber',
])
const listFields = new Set([
  'acceptedAnswers', 'acceptedTitleAnswers', 'acceptedAuthorAnswers', 'acceptedStyleAnswers',
  'artistAcceptedAnswers', 'titleAcceptedAnswers', 'recognizedBrands', 'clues',
  'correctColorIds', 'correctChoiceIds', 'correctOrder', 'numberOptions', 'suitOptions', 'answerSlots',
])
const groupFields = new Set([
  'rounds', 'answerFields', 'stages', 'tracks', 'characters', 'items', 'choices', 'options', 'colors',
  'assets', 'answerAssets', 'solutionAssets', 'singerGroups', 'charactersGroups', 'rows', 'cells',
])

function visitContent(node, path, group, visit) {
  for (const [key, value] of Object.entries(node)) {
    if (textFields.has(key) && typeof value === 'string' ||
      listFields.has(key) && Array.isArray(value) && value.every((item) => typeof item === 'string') ||
      ['year', 'correctNumber'].includes(key) && Number.isInteger(value)) {
      visit(node, key, JSON.stringify([...path, key]), group)
      continue
    }
    if (!groupFields.has(key) || !Array.isArray(value)) continue

    for (const [index, item] of value.entries()) {
      const itemPath = [...path, key, item?.id ?? index]
      const name = item?.label || item?.title || item?.name || `${key} ${index + 1}`
      const itemGroup = [group, item?.id ? `${name} (${item.id})` : name].filter(Boolean).join(' / ')
      if (item && typeof item === 'object' && !Array.isArray(item)) {
        visitContent(item, itemPath, itemGroup, visit)
      } else if (typeof item === 'string') {
        visit(value, index, JSON.stringify(itemPath), itemGroup)
      }
    }
  }
}

function acceptsValue(baseValue, value) {
  if (Array.isArray(baseValue)) return Array.isArray(value) && value.every((entry) => typeof entry === 'string')
  return typeof baseValue === 'number' ? Number.isInteger(value) : typeof value === 'string'
}

export function editableChallengeFields(challenge) {
  const fields = []
  visitContent(challenge, [], '', (node, key, path, group) => {
    const isMedia = key === 'src' || key === 'imageSrc' || key === 'roundMusicSrc' ||
      (typeof key === 'number' && ['assets', 'answerAssets', 'solutionAssets'].includes(JSON.parse(path).at(-2)))
    fields.push({ path, group, label: isMedia ? 'src' : key, value: node[key], isMedia })
  })
  return fields
}

export function applyChallengeContent(challenge, content) {
  if (!content || typeof content !== 'object') return challenge
  const revised = structuredClone(challenge)
  visitContent(revised, [], '', (node, key, path) => {
    const value = content[path]
    if (acceptsValue(node[key], value)) node[key] = value
  })
  return revised
}
