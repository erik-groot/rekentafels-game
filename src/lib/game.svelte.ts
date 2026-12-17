import { emptySave, parseSave, pickNewer, type SaveData } from './save';

const PROFILE = 'speler';
const LOCAL_KEY = `tafelspel:${PROFILE}`;
const API = `/api/save/${PROFILE}`;

function loadLocal(): SaveData | null {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? parseSave(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export const game: SaveData = $state(loadLocal() ?? emptySave());

let pushTimer: ReturnType<typeof setTimeout> | undefined;

async function pushRemote(data: SaveData) {
  try {
    await fetch(API, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(data),
    });
  } catch {
    // Offline of server niet bereikbaar: de iPad heeft het nog lokaal,
    // de volgende wijziging probeert het opnieuw.
  }
}

/** Roep aan na elke wijziging: bewaart lokaal en (iets later) op de server. */
export function persist() {
  game.updatedAt = Date.now();
  const snapshot = $state.snapshot(game) as SaveData;
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(snapshot));
  } catch {
    /* opslag vol of geblokkeerd */
  }
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => pushRemote(snapshot), 1500);
}

/** Bij het opstarten: haal de back-up op en neem de nieuwste versie. */
export async function syncFromServer() {
  try {
    const res = await fetch(API, { cache: 'no-store' });
    if (res.status === 404) {
      if (game.updatedAt > 0) await pushRemote($state.snapshot(game) as SaveData);
      return;
    }
    if (!res.ok) return;
    const remote = parseSave(await res.json());
    const local = $state.snapshot(game) as SaveData;
    const newer = pickNewer(local, remote);
    if (newer !== local) {
      Object.assign(game, newer);
      localStorage.setItem(LOCAL_KEY, JSON.stringify(newer));
    } else if (!remote || local.updatedAt > remote.updatedAt) {
      await pushRemote(local);
    }
  } catch {
    /* offline */
  }
}

export function addCoins(n: number) {
  if (n <= 0) return;
  game.coins += n;
  persist();
}

export function addHearts(n: number) {
  game.hearts += n;
  persist();
}

export function finishRound(table: number, stars: number, bonus: number) {
  game.rounds += 1;
  game.coins += bonus;
  const key = String(table);
  if ((game.bestStars[key] ?? 0) < stars) game.bestStars[key] = stars;
  persist();
}

export function toggleSound() {
  game.sound = !game.sound;
  persist();
}
