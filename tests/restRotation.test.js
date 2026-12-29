import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_REST_CODE,
  OFFICIAL_REST_YEAR,
  REST_CODE_2_2026,
  REST_ROTATION_CYCLE_DAYS,
  getOfficialRestEntries,
} from '../src/constants/restCodes2026.js';

function parseIso(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function daysBetween(fromIso, toIso) {
  return Math.round((parseIso(toIso) - parseIso(fromIso)) / 86400000);
}

function weekday(iso) {
  return parseIso(iso).getDay();
}

function intervals(entries) {
  return entries.slice(1).map(([iso], index) => daysBetween(entries[index][0], iso));
}

const ANCHOR = REST_CODE_2_2026[0][0];

/* La prova che il ciclo e' di 168 giorni sta nella tabella ufficiale: i suoi
   riposi cadono su 40 sole posizioni del ciclo, ognuna confermata piu' di una
   volta, e nessuna posizione porta due codici diversi. Con 42 giorni - la
   cadenza con cui il riposo arretra di un giorno della settimana - le date
   tornano ma i codici no, ed e' per questo che il ciclo giusto e' quattro volte
   piu' lungo. */
test('il ciclo di 168 giorni non contraddice nessun riposo della tabella', () => {
  const codes = new Map();
  const confirmations = new Map();

  REST_CODE_2_2026.forEach(([iso, code]) => {
    const position = daysBetween(ANCHOR, iso) % REST_ROTATION_CYCLE_DAYS;
    if (codes.has(position)) assert.equal(codes.get(position), code, `posizione ${position} (${iso}) con due codici`);
    codes.set(position, code);
    confirmations.set(position, (confirmations.get(position) || 0) + 1);
  });

  assert.equal(codes.size, 40);
  assert.ok([...confirmations.values()].every((count) => count >= 2), 'ogni posizione va confermata almeno due volte');
});

test('con 42 giorni i codici si contraddicono: e la cadenza, non il ciclo', () => {
  const codes = new Map();
  let conflicts = 0;

  REST_CODE_2_2026.forEach(([iso, code]) => {
    const position = daysBetween(ANCHOR, iso) % 42;
    if (codes.has(position) && codes.get(position) !== code) conflicts += 1;
    codes.set(position, code);
  });

  assert.equal(codes.size, 10);
  assert.ok(conflicts > 0);
});

test('il 2026 ricostruito dal ciclo e identico alla tabella ufficiale', () => {
  /* Il generatore serve l'anno ufficiale dalla tabella, quindi qui il ciclo si
     ricostruisce a mano: e' il controllo che tiene insieme le due cose. Se un
     giorno della tabella cambia e rompe la periodicita', questo test cade. */
  const codes = new Map();
  REST_CODE_2_2026.forEach(([iso, code]) => {
    codes.set(daysBetween(ANCHOR, iso) % REST_ROTATION_CYCLE_DAYS, code);
  });

  const rebuilt = [];
  for (let date = new Date(2026, 0, 1); date <= new Date(2026, 11, 31); date.setDate(date.getDate() + 1)) {
    const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const position = ((daysBetween(ANCHOR, iso) % REST_ROTATION_CYCLE_DAYS) + REST_ROTATION_CYCLE_DAYS) % REST_ROTATION_CYCLE_DAYS;
    const code = codes.get(position);
    if (code) rebuilt.push([iso, code]);
  }

  assert.deepEqual(rebuilt, REST_CODE_2_2026);
  assert.deepEqual(getOfficialRestEntries(OFFICIAL_REST_YEAR), REST_CODE_2_2026);
});

/* La segnalazione dell'utente, il 29 dicembre 2026: «da gennaio 2027 risulta
   tutto sballato». Dicembre era giusto, quindi il punto e' il salto. */
test('gennaio 2027 riprende la cadenza dove dicembre 2026 la lascia', () => {
  const dicembre = REST_CODE_2_2026.filter(([iso]) => iso.startsWith('2026-12'));
  const gennaio = getOfficialRestEntries(2027).filter(([iso]) => iso.startsWith('2027-01'));

  // L'ultimo riposo del 2026 e' martedi' 29; il primo del 2027 cade cinque
  // giorni dopo, la domenica, come ogni martedi' di questa turnazione.
  assert.equal(dicembre[dicembre.length - 1][0], '2026-12-29');
  assert.equal(daysBetween('2026-12-29', gennaio[0][0]), 5);
  assert.deepEqual(
    gennaio.map(([iso]) => iso),
    ['2027-01-03', '2027-01-04', '2027-01-09', '2027-01-10', '2027-01-16', '2027-01-17', '2027-01-22', '2027-01-28'],
  );
});

test('gli intervalli restano quelli della turnazione, anno dopo anno', () => {
  for (const year of [2025, 2027, 2028, 2029, 2030]) {
    const entries = getOfficialRestEntries(year);
    assert.ok(entries.length >= 85 && entries.length <= 90, `${year}: ${entries.length} riposi`);

    intervals(entries).forEach((value, index) => {
      assert.ok([1, 5, 6].includes(value), `${year}: intervallo di ${value} giorni fra ${entries[index][0]} e ${entries[index + 1][0]}`);
    });
  }
});

/* Il sintomo che si vedeva: il vecchio generatore attaccava due riposi di
   mercoledi' e giovedi'. In questa turnazione i riposi doppi sono solo la
   coppia domenica-lunedi' e la coppia sabato-domenica, perche' il secondo
   giorno e' sempre una domenica o il lunedi' che la seguono. */
test('i riposi doppi cadono solo sulle coppie con la domenica', () => {
  const SUNDAY = 0;
  const MONDAY = 1;

  for (const year of [2027, 2028, 2029]) {
    const entries = getOfficialRestEntries(year);
    entries.slice(1).forEach(([iso], index) => {
      if (daysBetween(entries[index][0], iso) !== 1) return;
      const day = weekday(iso);
      assert.ok(day === SUNDAY || day === MONDAY, `${year}: riposo doppio che finisce di ${day} (${iso})`);
    });
  }
});

test('ogni finestra di 42 giorni porta dieci riposi', () => {
  const entries = getOfficialRestEntries(2027).map(([iso]) => iso);
  const first = entries[0];

  for (let offset = 0; offset + 42 <= 280; offset += 7) {
    const windowCount = entries.filter((iso) => {
      const distance = daysBetween(first, iso);
      return distance >= offset && distance < offset + 42;
    }).length;
    assert.equal(windowCount, 10, `finestra a +${offset} giorni da ${first}`);
  }
});

test('un codice riposo che non c e non inventa riposi', () => {
  assert.deepEqual(getOfficialRestEntries(2027, '7'), []);
  assert.deepEqual(getOfficialRestEntries('non un anno', DEFAULT_REST_CODE), []);
});
