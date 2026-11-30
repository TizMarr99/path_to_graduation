import process from 'node:process';

export function prizeEmailSender() {
  const address = process.env.RESEND_FROM_EMAIL?.trim();
  if (!address) throw new Error('Configura il mittente verificato in RESEND_FROM_EMAIL.');
  return address.includes('<') ? address : `${process.env.RESEND_FROM_NAME?.trim() || 'Andrea Sachs'} <${address}>`;
}

export async function recordPrizeEmail(supabase, playerId, key, emailId, recipient) {
  const sentAt = new Date().toISOString();
  const { error } = await supabase.rpc('record_prize_email', {
    p_player_id: playerId,
    p_key: key,
    p_delivery: { sent_at: sentAt, email_id: emailId, recipient },
  });
  if (error) {
    console.error('Registrazione email premio fallita', { key, code: error.code });
    throw new Error('Invio accettato, ma la conferma non è stata salvata. Riprova.');
  }
  return sentAt;
}
