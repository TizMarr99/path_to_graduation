import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createElement, isValidElement, useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const room = JSON.parse(readFileSync(new URL('../src/data/categories/arte-mito-letteratura.json', import.meta.url)))
const challenge = room.challenges.find((entry) => entry.id === 'am-illusioni')
const initialView = { rotation: 0, angle: 0, distance: 100, tiltX: 0, tiltY: 0 }
const correctView = { ...initialView, rotation: 23, angle: 83 }
function elements(node) {
  if (Array.isArray(node)) return node.flatMap(elements)
  if (!isValidElement(node)) return []
  return [node, ...elements(node.props.children)]
}

test('illusion discovery locks a single decision and resumes existing drafts', async (t) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const { default: Illusions } = await server.ssrLoadModule('/src/components/challenges/templates/IllusionsChallenge.jsx')
    const { initialIllusionView, isIllusionDiscovered, scoreIllusion } = await server.ssrLoadModule('/src/lib/artGames.js')
    const { describePlayerAnswers } = await server.ssrLoadModule('/src/lib/challengeReview.js')
    const { createInitialDraftAnswerForChallenge } = await server.ssrLoadModule('/src/lib/challengeDraftState.js')
    const round = challenge.rounds[0]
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
    await t.test('initial views do not award discovery for any figure', () => {
      for (const item of challenge.rounds) {
        assert.equal(isIllusionDiscovered(item, { view: initialView, choice: item.correctChoiceId }), false)
        assert.equal(isIllusionDiscovered(item, { view: initialIllusionView, choice: item.correctChoiceId }), false)
      }
    })
    await t.test('new rounds and reset use the distorted starting view while saved views are preserved', () => {
      run({}, [], ({ nodes }) => {
        const image = nodes.find((node) => node.props.artwork)?.props.artwork
        assert.deepEqual(image.props.view, initialIllusionView)
      })
      run({ artTools: { il1: { view: correctView } } }, [
        ({ button }) => button('Ripristina vista').props.onClick(),
      ], ({ draft }) => assert.deepEqual(draft.artTools.il1.view, initialIllusionView))
    })
    await t.test('arrow buttons change the view by one step without numeric inputs', () => {
      run({}, [({ nodes }) => {
        const control = nodes.find((node) => node.props.control?.key === 'rotation')
        const rendered = elements(control.type(control.props))
        assert.equal(rendered.some((node) => node.type === 'input' && node.props.type === 'number'), false)
        rendered.find((node) => node.type === 'button' && node.props['aria-label'] === 'Aumenta rotazione').props.onClick()
      }], ({ draft }) => assert.equal(draft.artTools.il1.view.rotation, initialIllusionView.rotation + 1))
    })
    await t.test('relative drags return to center and persist the real view', () => {
      const draft = createInitialDraftAnswerForChallenge(challenge)
      const starting = structuredClone(draft.artTools.il1.initialView)
      for (const item of challenge.rounds) assert.equal(isIllusionDiscovered(item, { view: draft.artTools[item.id].initialView, choice: item.correctChoiceId }), false)
      let saved
      run(draft, [({ nodes }) => {
        const control = nodes.find((node) => node.props.control?.key === 'rotation')
        const slider = elements(control.type(control.props)).find((node) => node.type === 'input')
        const input = { value: '12', dataset: {} }
        slider.props.onChange({ currentTarget: input })
        slider.props.onPointerUp({ currentTarget: input })
        assert.equal(input.value, '0')
      }], ({ draft: next }) => { saved = structuredClone(next) })
      assert.equal(saved.artTools.il1.view.rotation, starting.rotation + 12)
      const resumed = JSON.parse(JSON.stringify(saved))
      run(resumed, [], ({ nodes }) => {
        const image = nodes.find((node) => node.props.artwork)?.props.artwork
        assert.deepEqual(image.props.view, saved.artTools.il1.view)
      })
      assert.deepEqual(resumed.artTools.il1.initialView, starting)
      assert.equal(isIllusionDiscovered(round, { view: correctView, choice: round.correctChoiceId }), true)
    })
    await t.test('an incorrect first decision locks the round immediately', () => {
      run({ artTools: { il1: { view: initialView } } }, [
        ({ button }) => button('Scegli la figura').props.onClick(),
        ({ choice }) => choice().props.onChange(round.correctChoiceId),
        ({ button }) => button('Conferma vista e figura').props.onClick(),
      ], ({ draft, button }) => {
        assert.ok(draft.lockedRounds.il1)
        assert.equal(scoreIllusion(round, draft.lockedRounds.il1.answer), 0)
        assert.equal(button('Scegli la figura'), undefined)
      })
    })
    await t.test('a restored frozen view can be edited before its decision', () => {
      run({ artTools: { il1: { view: correctView, frozen: correctView, choice: round.correctChoiceId, failedOnce: true } } }, [
        ({ button }) => button('Modifica la vista').props.onClick(),
      ], ({ draft, button }) => {
        assert.equal(draft.artTools.il1.frozen, null)
        assert.deepEqual(draft.artTools.il1.view, correctView)
        assert.ok(button('Scegli la figura'))
      })
    })
    await t.test('older selected alternatives remain visible and keep their original meaning', () => {
      const legacy = round.art.legacyChoices[0]
      const previous = describePlayerAnswers(challenge, { lockedRounds: { il1: { answer: { choice: legacy.id } } } })
      assert.equal(previous[0].answer, legacy.text)
      run({ artTools: { il1: { view: initialView, frozen: initialView, choice: legacy.id } },
        roundChoiceOrders: { il1: ['opzione1', 'opzione2', 'opzione3', 'opzione4'] } }, [],
      ({ choice }) => {
        assert.ok(choice().props.choices.some(({ id, text }) => id === legacy.id && text === legacy.text))
        assert.equal(choice().props.order[0], 'nuova-opzione1')
      })
    })
    await t.test('a correct discovery resumes the second question and keeps both points', () => {
      const discovery = { view: correctView, choice: round.correctChoiceId }
      run({ artTools: { il1: { discovery, second: round.art.second.correctChoiceId } } }, [
        ({ button }) => button('Conferma la seconda risposta').props.onClick(),
      ], ({ draft }) => assert.equal(scoreIllusion(round, draft.lockedRounds.il1.answer), 2))
    })
  } finally { await server.close() }
})
