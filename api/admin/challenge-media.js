import { randomUUID } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { challengeMediaBucket, challengeMediaExtensions, maxChallengeMediaBytes } from '../../src/lib/challengeMedia.js'

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ message: 'Metodo non consentito.' })

  const { accessCode, categoryId, challengeId, type, size } = req.body ?? {}
  if (typeof accessCode !== 'string' || !accessCode.trim()) {
    return res.status(400).json({ message: 'Codice amministratore mancante.' })
  }
  if (!['musica', 'serie-film', 'cura-corpo'].includes(categoryId) ||
    typeof challengeId !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(challengeId) ||
    !Object.hasOwn(challengeMediaExtensions, type) ||
    !Number.isSafeInteger(size) || size < 1 || size > maxChallengeMediaBytes) {
    return res.status(400).json({ message: 'File non supportato. Carica un’immagine, un audio o un video fino a 20 MB.' })
  }
  const { VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env
  if (!VITE_SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return res.status(503).json({ message: 'Caricamento media non configurato.' })
  }

  try {
    const supabase = createClient(VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
    const { data: player, error: accessError } = await supabase.rpc('app_get_snapshot', { p_code: accessCode })
    if (accessError || player?.role !== 'admin') {
      return res.status(403).json({ message: 'Caricamento riservato agli amministratori.' })
    }
    const path = `${categoryId}/${challengeId}/${randomUUID()}.${challengeMediaExtensions[type]}`
    const { data, error } = await supabase.storage.from(challengeMediaBucket).createSignedUploadUrl(path)
    if (error) throw error
    return res.status(200).json({ path, token: data.token })
  } catch (error) {
    console.error('Autorizzazione upload media non riuscita', error.name)
    return res.status(503).json({ message: 'Impossibile preparare il caricamento. Riprova.' })
  }
}
