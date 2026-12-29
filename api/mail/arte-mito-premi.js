import process from 'node:process'
import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { ART_ROOM_ARTIFACT, ART_ROOM_ID, getArtRoomEmailAwards } from '../../src/lib/artRoomRewards.js'
import { prizeEmailSender, recordPrizeEmail } from '../../server/prizeEmail.js'

const EMAIL_KEY = 'arte_mito_premi'
const DEFAULT_SITE = 'https://la-mostra-delle-ombre.vercel.app'

function renderPrizeMail({ trips, artifactWon, site }) {
  const sections = trips.map(({ theme, title, description }) => ({ label: theme, title, description }))
  if (artifactWon) {
    sections.push({ label: 'Artefatto della sala', title: ART_ROOM_ARTIFACT.label, description: ART_ROOM_ARTIFACT.description })
  }
  const prizeCards = sections.map(({ label, title, description }) => `
    <div style="margin:16px 0;padding:16px 20px;border:1px solid #6b4c37;border-radius:12px;background:#291d1b">
      <p style="margin:0;color:#e3ba80;font-size:13px;font-weight:bold">${label}</p>
      <h2 style="margin:6px 0;color:#fff4e0;font:24px Georgia,serif">${title}</h2>
      <p style="margin:0;line-height:1.55">${description}</p>
    </div>`).join('')
  const image = artifactWon
    ? `<img src="${new URL(ART_ROOM_ARTIFACT.src, site).href}" alt="Medaglione di bronzo avvolto da un filo rosso" width="144" style="display:block;margin:20px auto">`
    : ''
  const greeting = trips.length > 0
    ? 'Francesca, la visita è finita. Adesso comincia la parte che facciamo insieme.'
    : 'Francesca, la galleria si è illuminata e il Filo di Arianna è tuo.'

  return {
    subject: trips.length > 0 ? 'Dalla Mostra alle nostre prossime mete' : 'Il tuo Filo di Arianna',
    text: `${greeting}\n\n${sections.map(({ title, description }) => `${title}\n${description}`).join('\n\n')}\n\nLa Mostra delle Ombre Illuminate\n${site}`,
    html: `<!doctype html><html lang="it"><meta charset="utf-8"><body style="margin:0;background:#191315;color:#f5e8d5;font:16px Arial,sans-serif">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:28px 12px">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#211918;border:1px solid #70553f;border-radius:16px">
      <tr><td style="padding:24px">
        <p style="margin:0;color:#e3ba80;font-size:13px;font-weight:bold">Arte, Mitologia e Letteratura</p>
        <h1 style="margin:8px 0 16px;font:32px Georgia,serif">Dalla galleria alla città</h1>
        <p style="line-height:1.55">${greeting}</p>
        ${image}${prizeCards}
        <p style="margin:28px 0 0"><a href="${site}" style="color:#f5d6a5">Torna alla Mostra delle Ombre Illuminate</a></p>
      </td></tr></table></td></tr></table></body></html>`,
  }
}

export default async function handler(req, res) {
  res.setHeader('Allow', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Origin', req.headers?.origin || '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Vary', 'Origin')

  if (req.method === 'OPTIONS') return res.status(204).end()
  if (req.method !== 'POST') return res.status(405).json({ userMessage: 'Metodo non consentito.' })
  const accessCode = typeof req.body?.accessCode === 'string' ? req.body.accessCode.trim() : ''
  if (!accessCode) return res.status(400).json({ userMessage: 'Codice di accesso mancante.' })

  const { VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY } = process.env
  if (!VITE_SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL?.trim()) {
    return res.status(500).json({ userMessage: 'Servizio email non configurato.' })
  }

  try {
    const supabase = createClient(VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
    const { data: snapshot, error: snapshotError } = await supabase.rpc('app_get_snapshot', { p_code: accessCode })
    if (snapshotError || !snapshot?.access_code_id) return res.status(403).json({ userMessage: 'Profilo del giocatore non disponibile.' })

    const playerId = snapshot.access_code_id
    const outcome = snapshot.progress?.room_progress?.[ART_ROOM_ID]?.lastOutcomeSummary?.artRoomRewards
    const awards = getArtRoomEmailAwards(outcome)
    if (!awards.artifactWon && !awards.trips.length) return res.status(403).json({ userMessage: 'Il riepilogo è disponibile dopo aver salvato almeno un premio.' })

    const { data: progress, error: progressError } = await supabase.from('player_progress')
      .select('email_state').eq('access_code_id', playerId).single()
    if (progressError) return res.status(500).json({ userMessage: 'Impossibile leggere lo stato di invio della mail.' })
    if (progress?.email_state?.[EMAIL_KEY]?.sent_at) return res.status(409).json({ userMessage: 'La mail premio è già stata inviata.' })

    let recipient = process.env.TEST_EMAIL?.trim()
    if (!recipient) {
      const { data: profile, error } = await supabase.from('access_codes').select('email').eq('id', playerId).single()
      if (error) return res.status(500).json({ userMessage: 'Impossibile recuperare l’indirizzo del profilo.' })
      recipient = profile?.email?.trim()
    }
    if (!recipient) return res.status(400).json({ userMessage: 'Indirizzo email non disponibile nel profilo.' })

    const site = new URL(process.env.VITE_BASE_URL || DEFAULT_SITE)
    if (site.protocol !== 'https:' && site.protocol !== 'http:') throw new Error('URL della Mostra non valido')
    const { data: email, error: emailError } = await new Resend(RESEND_API_KEY).emails.send({
      from: prizeEmailSender(),
      to: [recipient],
      ...renderPrizeMail({ ...awards, site: site.origin }),
    }, { idempotencyKey: `${EMAIL_KEY}/${playerId}` })

    if (emailError) return res.status(502).json({ userMessage: 'Il servizio email non ha accettato l’invio. Riprova.' })
    const sentAt = await recordPrizeEmail(supabase, playerId, EMAIL_KEY, email?.id, recipient)
    return res.status(200).json({ success: true, sentAt })
  } catch {
    return res.status(500).json({ userMessage: 'Impossibile confermare la mail premio. Riprova.' })
  }
}
