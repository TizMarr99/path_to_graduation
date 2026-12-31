import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createElement, isValidElement, useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const room = JSON.parse(readFileSync(new URL('../src/data/categories/arte-mito-letteratura.json', import.meta.url)))
const challenge = room.challenges.find((entry) => entry.id === 'am-illusioni')
const correctView = { rotation: 23, angle: 83, distance: 100, tiltX: 0, tiltY: 0 }
function elements(node) {
  if (Array.isArray(node)) return node.flatMap(elements)
  if (!isValidElement(node)) return []
  return [node, ...elements(node.props.children)]
}

test('illusion observation hides the question until the view is locked', async (t) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const { default: Illusions } = await server.ssrLoadModule('/src/components/challenges/templates/IllusionsChallenge.jsx')
    const { createIllusionStartingView, scoreIllusion } = await server.ssrLoadModule('/src/lib/artGames.js')
    const { describePlayerAnswers } = await server.ssrLoadModule('/src/lib/challengeReview.js')
    const { createInitialDraftAnswerForChallenge } = await server.ssrLoadModule('/src/lib/challengeDraftState.js')
    const round = challenge.rounds[0]
    const startingFallback = createIllusionStartingView(round.id, () => .5)
    function run(initial, steps, verify) {
      let draft = structuredClone(initial)
      function Harness() {
        const [step, setStep] = useState(0)
        const view = Illusions({ challenge, draftAnswer: draft, onSubmit() {}, onDraftAnswerChange(patch) { draft = { ...draft, ...patch } } })
        const nodes = elements(view)
        const button = (label) => nodes.find((node) => node.type === 'button' && node.props.children === label)
        const choice = () => nodes.find((node) => node.props.name === round.id && node.props.choices)
        if (step < steps.length) { steps[step]({ draft, nodes, button, choice }); setStep(step + 1) }
        else verify({ draft, nodes, button, choice })
        return view
      }
      renderToStaticMarkup(createElement(Harness))
    }
    await t.test('the starting pose is visibly distorted before any question appears', () => {
      for (const item of challenge.rounds) {
        const pose = createIllusionStartingView(item.id, () => .5)
        assert.ok(Math.abs(pose.angle) >= 42)
        assert.ok(Math.min(pose.rotation, 360 - pose.rotation) >= 55)
      }
      run({}, [], ({ choice }) => assert.equal(choice(), undefined))
    })
    await t.test('new rounds and reset use the distorted starting view while saved views are preserved', () => {
      run({}, [], ({ nodes }) => {
        const image = nodes.find((node) => node.props.artwork)?.props.artwork
        assert.deepEqual(image.props.view, startingFallback)
      })
      run({ artTools: { il1: { view: correctView } } }, [
        ({ button }) => button('Torna alla vista iniziale').props.onClick(),
      ], ({ draft }) => assert.deepEqual(draft.artTools.il1.view, startingFallback))
    })
    await t.test('the relative zero persists and offsets convert to the real view', () => {
      const draft = createInitialDraftAnswerForChallenge(challenge)
      const starting = structuredClone(draft.artTools.il1.initialView)
      const rotationControl = (nodes) => nodes.find((node) => node.props.control?.key === 'rotation')
      let saved
      run(draft, [({ nodes }) => {
        const control = rotationControl(nodes)
        assert.equal(control.props.value, 0)
        control.props.onChange(12)
      }], ({ draft: next }) => { saved = structuredClone(next) })
      assert.equal(saved.artTools.il1.view.rotation, starting.rotation + 12)
      const resumed = JSON.parse(JSON.stringify(saved))
      run(resumed, [], ({ nodes }) => {
        const image = nodes.find((node) => node.props.artwork)?.props.artwork
        assert.deepEqual(image.props.view, saved.artTools.il1.view)
        assert.equal(rotationControl(nodes).props.value, 12)
      })
      assert.deepEqual(resumed.artTools.il1.initialView, starting)
    })
    await t.test('confirmation at the starting pose scores only the answer', () => {
      const expected = round.art.observation.correctChoiceId
      run({}, [
        ({ button }) => button('Blocca e vai alla domanda').props.onClick(),
        ({ choice }) => {
          assert.equal(choice().props.label, round.art.observation.prompt)
          choice().props.onChange(expected)
        },
        ({ button }) => button('Conferma risposta').props.onClick(),
      ], ({ draft, button }) => {
        assert.equal(draft.lockedRounds.il1.answer, expected)
        assert.equal(scoreIllusion(round, draft.lockedRounds.il1.answer), 1)
        assert.equal(scoreIllusion(round, 'elmo'), 0)
        assert.equal(button('Blocca e vai alla domanda'), undefined)
      })
    })
    await t.test('a restored frozen view opens only the covered artwork and the new question', () => {
      run({ artTools: { il1: { view: correctView, frozen: correctView, choice: round.correctChoiceId } } }, [],
        ({ nodes, button, choice }) => {
          const artwork = nodes.find((node) => node.props.artwork)?.props.artwork
          assert.equal(artwork.type.name, 'CoveredIllusion')
          assert.equal(button('Torna alla vista iniziale'), undefined)
          assert.equal(choice().props.value, '')
        })
    })
    await t.test('older locked answers keep their original meaning and score', () => {
      const legacy = round.art.legacyChoices[0]
      const previous = describePlayerAnswers(challenge, { lockedRounds: { il1: { answer: { choice: legacy.id } } } })
      assert.equal(previous[0].answer, legacy.text)
      const answer = { view: correctView, choice: round.correctChoiceId, second: round.art.second.correctChoiceId }
      assert.equal(scoreIllusion(round, answer), 1)
    })
  } finally { await server.close() }
})
