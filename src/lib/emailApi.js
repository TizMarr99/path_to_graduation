/**
 * Client-side API helpers for sending room prize emails
 *
 * These functions call the serverless API endpoints to send emails
 * with tracking to prevent duplicate sends.
 */

function normalizeApiBaseUrl(value) {
  const normalizedValue = value?.trim() || '';

  if (!normalizedValue) {
    return '';
  }

  if (typeof window === 'undefined' || normalizedValue.startsWith('/')) {
    return normalizedValue.replace(/\/$/, '');
  }

  try {
    const normalizedUrl = new URL(normalizedValue);

    if (normalizedUrl.origin === window.location.origin) {
      return '';
    }

    return `${normalizedUrl.origin}${normalizedUrl.pathname}`.replace(/\/$/, '');
  } catch {
    return normalizedValue.replace(/\/$/, '');
  }
}

const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

async function sendPrizeMail(endpoint, accessCode) {
  if (!accessCode) {
    throw Object.assign(new Error('Access code is required'), { userMessage: 'Codice di accesso mancante.' });
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/mail/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accessCode }),
    });
  } catch (error) {
    throw Object.assign(error, { userMessage: 'Errore di connessione durante l’invio della mail premio.' });
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.success) {
    throw Object.assign(new Error(data?.error || 'Prize email API error'), {
      userMessage: data?.userMessage || 'Il servizio email non ha confermato l’invio.',
      statusCode: response.status,
    });
  }
  return data;
}

export function sendMusicPrizeMail1(accessCode) {
  return sendPrizeMail('music-prize-1', accessCode);
}

export function sendMusicPrizeMail2(accessCode) {
  return sendPrizeMail('music-prize-2', accessCode);
}

export function sendSerieFilmArtifactMail(accessCode) {
  return sendPrizeMail('serie-film-artifact', accessCode);
}

export function sendSerieFilmPrizeMail(accessCode) {
  return sendPrizeMail('serie-film-prize', accessCode);
}

export function sendArtRoomArtifactMail(accessCode) {
  return sendPrizeMail('arte-mito-premi', accessCode);
}
