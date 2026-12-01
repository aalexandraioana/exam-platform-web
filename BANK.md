# BANK — validarea întrebărilor și pilotul

Jurnalul cerut de catalog pentru P13: cine a validat fiecare întrebare, când și ce a corectat,
plus rezultatele testului pilot. **Textul întrebărilor nu este aici.** Întrebările stau în baza de
date, încărcate o singură dată din `backend/database/seeders/data/questions.yaml` și editate apoi
în aplicație (D-029). Legătura se face prin **codul** întrebării.

> Date personale: pentru colegi folosește numele doar cu acordul lor (sau inițialele). Pentru
> candidații din pilot nu trece nume, doar rezultate agregate.

## 1. Validarea întrebărilor

Fiecare întrebare are nevoie de **cel puțin 2 validatori**. Cele 60 de întrebări validate sunt
pool-ul real cerut de catalog.

| Cod | Competență | Validator 1 | Validator 2 | Data | Ce au corectat | Stare |
|---|---|---|---|---|---|---|
| M6-DV-001 | C1 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-002 | C1 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-003 | C1 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-004 | C1 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-005 | C1 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-007 | C1 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-008 | C1 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-009 | C1 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-010 | C1 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-011 | C1 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-012 | C1 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-013 | C1 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-014 | C1 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-015 | C1 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-016 | C1 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-017 | C1 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-018 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-019 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-020 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-021 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-022 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-023 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-024 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-025 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-026 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-027 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-028 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-029 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-030 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-031 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-032 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-033 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-034 | C3 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-035 | C3 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-036 | C3 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-037 | C3 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-038 | C3 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-039 | C2 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-040 | C2 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-041 | C2 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-042 | C2 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-043 | C2 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-044 | C2 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-045 | C2 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-046 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | reformulată de profesor | validată |
| M6-DV-047 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-048 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-049 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-050 | C4 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-051 | C1 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | reformulată de profesor | validată |
| M6-DV-052 | C3 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-053 | C3 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | reformulată de profesor | validată |
| M6-DV-054 | C3 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | reformulată de profesor | validată |
| M6-DV-055 | C3 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-056 | C5 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-057 | C5 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | reformulată de profesor | validată |
| M6-DV-058 | C5 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | reformulată de profesor | validată |
| M6-DV-059 | C2 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | reformulată de profesor | validată |
| M6-DV-060 | C2 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | fără modificări | validată |
| M6-DV-061 | C2 | S.F. (profesor) | E.S. (elevă, clasa a VI-a) | _de completat_ | reformulată de profesor | validată |

Stări: `în validare` · `validată` · `respinsă` (cu motivul în coloana „Ce au corectat”).

**Total validate:** 60 / 60

## 2. Testul pilot

Cerința: un test real cu **cel puțin 10 colegi**, pe URL-ul live, ale cărui rezultate alimentează
analiza itemilor.

| Câmp | Valoare |
|---|---|
| Data | 2026-12-01 |
| URL | https://exam-platform-web-ip0s.onrender.com |
| Examen (titlu) | Evaluare Pilot: Divizibilitate (Clasa a 6-a) |
| Număr de candidați | 10 |
| Durată | 45 de minute, o încercare per candidat |
| Încercări finalizate / predate automat | 10 / 0 (toți candidații au predat singuri, înainte de expirarea timpului) |
| Media / mediana (nota 1–10) | 7,26 / 7,10 |
| Nota minimă / maximă | 5 / 10 |
| Probleme apărute în timpul pilotului | Niciuna. Întrebările parametrizate au funcționat, iar candidații nu au avut probleme cu ecranul de examen și cu predarea lucrării. Lucrările au fost corectate și rezultatele publicate în aceeași zi. |

## 3. Analiza itemilor din pilot

Pragurile sunt cele din D-047: item slab dacă p < 0,20 sau p > 0,90, sau discriminare < 0,20;
discriminarea negativă e semnalată separat; distractor nefolosit sub 5%. Valorile vin din ecranul
de analiză a itemilor (DS-010).

| Cod | Item | p (dificultate) | Discriminare | Distractori nefolosiți | Semnalat? | Ce am făcut cu el |
|---|---|---|---|---|---|---|
| | | | | | | |

**Cel puțin o întrebare slabă identificată** (Definition of Done): _codul și motivul_.
