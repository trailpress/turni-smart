# 0013 — La turnazione dei riposi e' un ciclo di 168 giorni

*29 dicembre 2026 · segnalazione dell'utente: «da gennaio 2027 e' tutto
sballato, la cadenza e gli intervalli non sono piu' quelli»*

## Contesto

Dei riposi l'app ha **un anno solo di dato ufficiale**, il 2026
(`REST_CODE_2_2026`, Cod. Rip. 2). Gli altri anni li proietta, e fino a oggi li
proiettava rigiocando la tabella: si ripartiva dagli intervalli del 2026 dopo
l'ultimo riposo di dicembre, pescando il codice da un elenco e l'intervallo da
un altro, lunghi uno 86 e l'altro 85.

Finche' si restava dentro il 2026 era la tabella a parlare e tornava tutto. Al
cambio d'anno no: il giro di chiavi non cadeva su un confine di ciclo, e i due
elenchi scorrevano uno rispetto all'altro. Gennaio 2027 usciva cosi':

```
dato        4, 10, 16, 22, 27, 28 gennaio   (27 e 28 = mercoledi' e giovedi')
atteso      3, 4, 9, 10, 16, 17, 22, 28
```

Due riposi attaccati di mercoledi' e giovedi' in questa turnazione non esistono:
le coppie sono domenica-lunedi' o sabato-domenica. L'utente l'ha visto subito.

## La cadenza, misurata

Il riposo **arretra di un giorno della settimana ogni sei giorni** — sabato,
venerdi', giovedi', mercoledi', martedi' — e la coppia con la domenica rimette
le cose a posto. Il giro si chiude in **42 giorni** con 10 riposi:
`1, 5, 1, 6, 1, 5, 6, 6, 6, 5`.

I 42 giorni pero' tornano solo per le **date**. Sui **codici** no: la domenica
che apre il ciclo fa `FS FS TA TA`, quella di meta' ciclo fa `MP FS MP TA`.
Quattro cicli da 42 chiudono anche quelli, e fanno **168 giorni** — 24
settimane, 40 riposi.

Non e' un'ipotesi: guardando i riposi del 2026 modulo 168, gli 86 della tabella
cadono su 40 sole posizioni, **ognuna confermata almeno due volte**, e nessuna
posizione porta due codici diversi. Modulo 42 le posizioni tornano lo stesso,
ma dieci su dieci cambiano codice da un ciclo all'altro.

## Decisione

**La proiezione continua il ciclo di 168 giorni, non rigioca l'anno.**

L'anno ufficiale si serve dalla tabella tale e quale — e' il dato, non una
proiezione. Ogni altro anno, prima o dopo, si ricava camminando i giorni e
chiedendo al ciclo se quel giorno e' un riposo e con che codice. Non c'e' piu'
un bordo all'ultimo riposo di dicembre, percio' non c'e' piu' niente che possa
scorrere di la'.

`tests/restRotation.test.js` ricostruisce il **2026 intero** dal ciclo e lo
confronta con la tabella: e' la prova che il ciclo e la tabella sono la stessa
cosa. Se un giorno della tabella cambia e rompe la periodicita', quel test cade
invece di lasciare la proiezione sbagliata in silenzio.

## Conseguenze

- Gennaio 2027 riprende dove dicembre lascia: martedi' 29 dicembre, poi domenica
  3 gennaio, come ogni martedi' di questa turnazione.
- Vale anche all'indietro: il 2025 finisce il 28 dicembre e si attacca al 3
  gennaio 2026 a sei giorni, come deve.
- **Resta una proiezione.** Quando esce la tabella ufficiale 2027 va incollata
  in `restCodes2026.js` accanto a quella del 2026: il dato batte il ciclo, e il
  ciclo e' li' per gli anni che il dato non copre.
- `inferRestRotation` in `App.jsx` — il ripiego per quando la tabella non copre
  un mese — prova cicli di 28, 30, 35, 36, 40 e 42 giorni, cioe' la stessa idea
  sbagliata: con 42 giorni i codici non tornano. Oggi non e' raggiungibile,
  perche' la tabella copre ogni mese di ogni anno. E' rimasto com'era, e sta
  fra i limiti noti in `stato.md`.
