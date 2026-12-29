export const DEFAULT_REST_CODE = '2';

export const REST_CODE_2_2026 = [
  ['2026-01-03', 'RP'],
  ['2026-01-04', 'TA'],
  ['2026-01-09', 'RP'],
  ['2026-01-15', 'RP'],
  ['2026-01-21', 'RP'],
  ['2026-01-27', 'RP'],
  ['2026-02-01', 'FS'],
  ['2026-02-02', 'SL'],
  ['2026-02-07', 'MP'],
  ['2026-02-08', 'RP'],
  ['2026-02-14', 'RP'],
  ['2026-02-15', 'MP'],
  ['2026-02-20', 'RP'],
  ['2026-02-26', 'RP'],
  ['2026-03-04', 'RP'],
  ['2026-03-10', 'RP'],
  ['2026-03-15', 'FS'],
  ['2026-03-16', 'SL'],
  ['2026-03-21', 'MP'],
  ['2026-03-22', 'RP'],
  ['2026-03-28', 'RP'],
  ['2026-03-29', 'FS'],
  ['2026-04-03', 'RP'],
  ['2026-04-09', 'RP'],
  ['2026-04-15', 'RP'],
  ['2026-04-21', 'RP'],
  ['2026-04-26', 'TA'],
  ['2026-04-27', 'SL'],
  ['2026-05-02', 'MP'],
  ['2026-05-03', 'RP'],
  ['2026-05-09', 'RP'],
  ['2026-05-10', 'MP'],
  ['2026-05-15', 'RP'],
  ['2026-05-21', 'RP'],
  ['2026-05-27', 'RP'],
  ['2026-06-02', 'RP'],
  ['2026-06-07', 'TA'],
  ['2026-06-08', 'SL'],
  ['2026-06-13', 'MP'],
  ['2026-06-14', 'RP'],
  ['2026-06-20', 'RP'],
  ['2026-06-21', 'TA'],
  ['2026-06-26', 'RP'],
  ['2026-07-02', 'RP'],
  ['2026-07-08', 'RP'],
  ['2026-07-14', 'RP'],
  ['2026-07-19', 'FS'],
  ['2026-07-20', 'SL'],
  ['2026-07-25', 'MP'],
  ['2026-07-26', 'RP'],
  ['2026-08-01', 'RP'],
  ['2026-08-02', 'MP'],
  ['2026-08-07', 'RP'],
  ['2026-08-13', 'RP'],
  ['2026-08-19', 'RP'],
  ['2026-08-25', 'RP'],
  ['2026-08-30', 'FS'],
  ['2026-08-31', 'SL'],
  ['2026-09-05', 'MP'],
  ['2026-09-06', 'RP'],
  ['2026-09-12', 'RP'],
  ['2026-09-13', 'FS'],
  ['2026-09-18', 'RP'],
  ['2026-09-24', 'RP'],
  ['2026-09-30', 'RP'],
  ['2026-10-06', 'RP'],
  ['2026-10-11', 'TA'],
  ['2026-10-12', 'SL'],
  ['2026-10-17', 'MP'],
  ['2026-10-18', 'RP'],
  ['2026-10-24', 'RP'],
  ['2026-10-25', 'MP'],
  ['2026-10-30', 'RP'],
  ['2026-11-05', 'RP'],
  ['2026-11-11', 'RP'],
  ['2026-11-17', 'RP'],
  ['2026-11-22', 'TA'],
  ['2026-11-23', 'SL'],
  ['2026-11-28', 'MP'],
  ['2026-11-29', 'RP'],
  ['2026-12-05', 'RP'],
  ['2026-12-06', 'TA'],
  ['2026-12-11', 'RP'],
  ['2026-12-17', 'RP'],
  ['2026-12-23', 'RP'],
  ['2026-12-29', 'RP'],
];

const REST_CODE_SCHEDULES_2026 = {
  [DEFAULT_REST_CODE]: REST_CODE_2_2026,
};

/* L'anno di cui la tabella qui sopra e' il dato ufficiale. Per gli altri anni
   la sequenza si proietta, e il modo in cui la si proietta e' tutto il punto di
   questo file. */
export const OFFICIAL_REST_YEAR = 2026;

/* La cadenza vera della turnazione: **168 giorni**, cioe' 24 settimane, 40
   riposi.

   Non e' un'ipotesi: e' misurata sulla tabella ufficiale. Prendendo la distanza
   di ogni riposo dal primo e guardandola modulo 168, i 86 riposi del 2026
   cadono su 40 sole posizioni, ognuna vista almeno due volte, e **nessuna
   posizione porta due codici diversi**. Con 42 giorni le posizioni tornano lo
   stesso - il riposo arretra di un giorno della settimana ogni sei giorni - ma
   i codici no: dieci posizioni su dieci cambiano codice da un ciclo all'altro
   (`FS FS TA TA` sulla domenica che apre il ciclo, `MP FS MP TA` sulla domenica
   di meta' ciclo). Quattro cicli da 42 giorni chiudono anche i codici, e fanno
   168.

   `tests/restRotation.test.js` ricostruisce il 2026 intero da questo ciclo e lo
   confronta con la tabella: se un giorno della tabella cambia e rompe la
   periodicita', quel test lo dice. */
export const REST_ROTATION_CYCLE_DAYS = 168;

function parseIsoDate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function toIsoDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function addDays(date, amount) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

function daysBetween(from, to) {
  return Math.round((parseIsoDate(toIsoDate(to)) - parseIsoDate(toIsoDate(from))) / 86400000);
}

function positiveModulo(value, modulo) {
  return ((value % modulo) + modulo) % modulo;
}

function getBaseRestSequence(restCode) {
  return REST_CODE_SCHEDULES_2026[String(restCode)] || [];
}

/* Il ciclo di un codice riposo: a quale posizione dei 168 giorni cade un
   riposo, e con quale codice. L'origine e' il primo riposo della tabella, cosi'
   la proiezione e la tabella parlano della stessa sequenza. */
function buildRotationCycle(restCode) {
  const base = getBaseRestSequence(restCode);
  if (!base.length) return null;

  const anchor = parseIsoDate(base[0][0]);
  const codes = new Map();
  base.forEach(([iso, code]) => {
    codes.set(positiveModulo(daysBetween(anchor, parseIsoDate(iso)), REST_ROTATION_CYCLE_DAYS), code);
  });

  return { anchor, codes };
}

/**
 * I riposi di un anno per un codice riposo.
 *
 * L'anno ufficiale arriva dalla tabella, tale e quale: e' il dato, non una
 * proiezione. Ogni altro anno - prima o dopo - si ricava dal ciclo, giorno per
 * giorno, e per questo la cadenza non si interrompe al cambio d'anno.
 *
 * Prima qui si rigiocava l'intera tabella dell'anno: si ripartiva dai suoi
 * intervalli dopo l'ultimo riposo di dicembre, e il giro di chiavi non cadeva
 * su un confine di ciclo. Da gennaio 2027 in poi usciva un'altra turnazione -
 * le coppie di riposi attaccati finivano di mercoledi' e giovedi', che in
 * questa turnazione non capita mai - ed e' quello che l'utente ha visto.
 */
export function getOfficialRestEntries(year, restCode = DEFAULT_REST_CODE) {
  const targetYear = Number(year);
  if (!Number.isFinite(targetYear)) return [];

  const cycle = buildRotationCycle(restCode);
  if (!cycle) return [];

  if (targetYear === OFFICIAL_REST_YEAR) {
    return getBaseRestSequence(restCode)
      .filter(([iso]) => iso.startsWith(`${targetYear}-`))
      .map(([iso, code]) => [iso, code]);
  }

  const entries = [];
  const yearEnd = new Date(targetYear, 11, 31);
  for (let date = new Date(targetYear, 0, 1); date <= yearEnd; date = addDays(date, 1)) {
    const code = cycle.codes.get(positiveModulo(daysBetween(cycle.anchor, date), REST_ROTATION_CYCLE_DAYS));
    if (code) entries.push([toIsoDate(date), code]);
  }

  return entries;
}
