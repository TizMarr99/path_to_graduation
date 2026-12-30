import process from 'node:process'
import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { ART_POSTCARDS_PATH, ART_ROOM_ARTIFACT, ART_ROOM_EMAIL_KEY } from '../../src/lib/artRoomRewards.js'
import { hasSavedArtRoomArtifact } from '../../src/lib/artRoomProgress.js'
import { prizeEmailSender, recordPrizeEmail } from '../../server/prizeEmail.js'

const DEFAULT_SITE = 'https://la-mostra-delle-ombre.vercel.app'

function renderArtArtifactMail(site) {
  const image = new URL(ART_ROOM_ARTIFACT.src, site).href
  const postcards = new URL(ART_POSTCARDS_PATH, site).href
  const greeting = 'Francesca, hai rischiarato la galleria. Il Filo di Arianna è tuo.'
  const note = 'Ogni meta che conquisti lascia una cartolina nella tua raccolta. Le ritrovi lì, anche se la visita continua.'

  return {
    subject: 'Il tuo Filo di Arianna',
    text: `${greeting}\n\n${ART_ROOM_ARTIFACT.description}\n\n${note}\n\nRivedi le tue mete\n${postcards}\n\nLa Mostra delle Ombre Illuminate`,
    html: `<!doctype html><html lang="it"><meta charset="utf-8"><body style="margin:0;background:#191315;color:#f5e8d5;font:16px Arial,sans-serif">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:28px 12px">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#211918;border:1px solid #70553f;border-radius:16px">
      <tr><td style="padding:24px">
        <p style="margin:0;color:#e3ba80;font-size:13px;font-weight:bold">Arte, Mitologia e Letteratura</p>
        <h1 style="margin:8px 0 16px;font:32px Georgia,serif">${ART_ROOM_ARTIFACT.label}</h1>
        <p style="line-height:1.55">${greeting}</p>
        <img src="${image}" alt="Medaglione di bronzo avvolto da un filo rosso" width="144" style="display:block;margin:20px auto">
        <p style="line-height:1.55">${ART_ROOM_ARTIFACT.description}</p>
        <p style="line-height:1.55">${note}</p>
        <p style="margin:28px 0 0"><a href="${postcards}" style="color:#f5d6a5">Rivedi le tue mete</a></p>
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
    if (!hasSavedArtRoomArtifact(snapshot.progress)) {
      return res.status(403).json({ userMessage: 'La mail parte dopo aver conquistato e salvato il Filo di Arianna.' })
    }

    const { data: progress, error: progressError } = await supabase.from('player_progress')
      .select('email_state').eq('access_code_id', playerId).single()
    if (progressError) return res.status(500).json({ userMessage: 'Impossibile leggere lo stato di invio della mail.' })
    if (progress?.email_state?.[ART_ROOM_EMAIL_KEY]?.sent_at) return res.status(409).json({ userMessage: 'La mail premio è già stata inviata.' })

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
      ...renderArtArtifactMail(site.origin),
    }, { idempotencyKey: `${ART_ROOM_EMAIL_KEY}/${playerId}` })

    if (emailError) return res.status(502).json({ userMessage: 'Il servizio email non ha accettato l’invio. Riprova.' })
    const sentAt = await recordPrizeEmail(supabase, playerId, ART_ROOM_EMAIL_KEY, email?.id, recipient)
    return res.status(200).json({ success: true, sentAt })
  } catch {
    return res.status(500).json({ userMessage: 'Impossibile confermare la mail premio. Riprova.' })
  }
}
