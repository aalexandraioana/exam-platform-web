# SUBMISSION · P13 · Alexandra-Ioana Oaida

- **Live URL:** https://exam-platform-web-ip0s.onrender.com (API: https://exam-platform-api-hwy2.onrender.com)
- **Repo:** https://github.com/aalexandraioana/exam-platform-web
- **Video:** [Video_Project.mp4 (Google Drive)](https://drive.google.com/file/d/1JlDh2LxAp55pV5JWBbym_tFY_JD71pXx/view?usp=drive_link)
- **Conturi de test** (separate de cele din pilot, cu o bancă proprie, copie a celei reale, coduri `T-M6-DV-…`):
  - Examinator: `demo.examiner@example.com` · parola: nu e publicată în repo (risc de securitate); se dă la cerere
  - Candidat pentru verificare (toate cele 3 încercări libere): `demo.candidate@example.com` · parola: nu e publicată în repo (risc de securitate); se dă la cerere
  - Al doilea Candidat, cu o încercare deja predată și corectată: `demo.candidate2@example.com` · parola: nu e publicată în repo (risc de securitate); se dă la cerere
  - Un Candidat nou se poate înregistra pe site și intra în „Clasa de test” cu codul `APV-K2B`.
  - Examenul de test: „Evaluare Demo”, 5 minute, 3 încercări, deschis până pe 10.12.2026, 18:35.
- **Rulare locală:** `docker compose up -d`, apoi frontend-ul cu `npm install && npm run dev` (vezi README, „Run locally”)
- **Comenzi de teste:** `docker compose exec api ./vendor/bin/pest` (backend) · `npm run test` (frontend, Vitest) · `npx playwright test` (e2e și capturi de ecran) · `python3 docs/agents/tools/ledger-lint.py`
- **Client real:** profesor de matematică de gimnaziu (INTERVIEW.md); validatori: S.F. (profesor) și E.S. (elevă, clasa a VI-a) (BANK.md)
- **Variabile:**
  - Disciplina: Matematică, clasa a VI-a, Divizibilitate; banca de 60 de întrebări reale (`backend/database/seeders/data/questions.yaml`, BANK.md)
  - Punctare: 10 puncte din oficiu; Subiectul I = 6 itemi × 5 p, corectați automat, totul sau nimic; Subiectul II = 3 probleme × 20 p, corectate de Examinator cu punctaj parțial pe barem; fără penalizare la greșit (D-005, D-062, D-031)
  - Grace la expirare: 30 s (D-004, `backend/config/attempts.php`); toleranță numerică: 0, potrivire exactă (D-006, D-064)

## Self-check Definition of Done

| Item DoD | Status | Dovadă |
|---|---|---|
| Banca reală e pe live | OK | `questions.yaml` (60 de întrebări, M6-DV-001…061, fără 006), încărcate pe live pe 2026-12-01 (60 Ready, 0 Draft) cu `app:load-questions` (`backend/tests/Feature/Console/LoadQuestionsTest.php`); validare 60/60 în BANK.md §1 |
| Testul pilot cu minim 10 colegi a rulat, rezultatele în BANK.md | OK | 10 candidați pe URL-ul live, pe 2026-12-01: media 7,26, mediana 7,10, note între 5 și 10; corectat și publicat în aceeași zi; BANK.md §2 |
| Refresh-ul și pierderea conexiunii nu pierd răspunsuri (test) | OK | `frontend/e2e/exam-resilience.spec.ts`: „refreshing mid-exam loses nothing…”, „closing the tab and opening the exam again loses nothing”, „losing the connection loses nothing…”; `backend/tests/Feature/Attempts/SaveTest.php`: „loses nothing on a refresh…”, „keeps the highest version: repeated and late saves change nothing” |
| Întrebările parametrizate dau valori diferite și corecte per încercare (teste cu seed) | OK | `backend/tests/Unit/Math/ValueDrawerTest.php`: „gives the same values, statement and answer for the same seed”, „varies between seeds, stays in range…”; `backend/tests/Feature/Attempts/StartTest.php`: „rebuilds exactly the stored snapshot from the seed, as a contest needs”, „computes the drawn answer from the drawn values…”; D-006 |
| Analiza itemilor identifică corect minim o întrebare slabă din pilot | OK | din pilot: M6-DV-037 (discriminare negativă, răspunsuri la nivelul ghicitului; proprietatea sumei folosită invers) și M6-DV-007 (prea dificilă, marcată ușoară); cheile verificate, toate corecte; calcule: `backend/app/Support/Analysis/ItemAnalysis.php`, `backend/tests/Unit/Analysis/ItemAnalysisTest.php` (inclusiv cazurile degenerate: toți corect, toți greșit, o singură încercare); praguri D-047; întrebarea slabă din pilot: BANK.md §3 |
| Nicio evaluare de formulă nu folosește eval pe input arbitrar | OK | `backend/app/Support/Math/Expression.php` (bibliotecă `nxp/math-executor` cu listă albă, D-013); `backend/tests/Unit/Math/ExpressionTest.php`: „refuses anything that is not plain arithmetic on known names”, „never evaluates a refused formula” |

### Cerințe tehnice din fișă

| Cerință | Status | Dovadă |
|---|---|---|
| Încercarea e o mașină de stări, test pe fiecare tranziție invalidă | OK | `backend/tests/Unit/Attempts/TransitionsTest.php`: „allows exactly the four transitions”, „refuses every other transition” |
| Autosave idempotent, răspunsuri sosite dezordonat (versiune per răspuns) | OK | `backend/app/Support/Attempts/Saver.php`; `SaveTest.php`: „keeps the highest version: repeated and late saves change nothing” |
| Job programat care predă încercările expirate cu browserul închis | OK | `backend/app/Support/Attempts/Sealer.php`; `backend/tests/Feature/Attempts/SealTest.php`: „seals every expired open Attempt from the command…”, „is scheduled every five minutes”, „seals from the cron endpoint with the right secret only”; D-044 |
| Răspuns după expirare + grace respins | OK | `SaveTest.php`: „accepts answers through the Grace Period and refuses them after it (D-004)”; `SubmitTest.php`: „seals a late submit at the deadline, keeping the answers saved in time” |
| Recalculare dacă profesorul corectează o întrebare după examen | OK | `backend/app/Support/Grading/KeyCorrection.php`; `backend/tests/Feature/Grading/KeyCorrectionTest.php`; D-046 |

## Ce nu am terminat și de ce

- Tipul de întrebare „ordonare” nu există: profesorul nu îl folosește; la Subiectul I folosește răspuns scurt, completare, alegere multiplă și alegere duală (INTERVIEW.md, întrebarea 7; D-065).
- Punctarea nu se configurează per examen: e fixată după regulile profesorului (10 puncte din oficiu, Subiectul I totul sau nimic, Subiectul II pe barem). Penalizarea la greșit și punctajul parțial la alegere multiplă sunt excluse (D-005), așa că nu există setări pentru ele sau pentru rotunjire.
- Toleranța numerică absolută sau relativă nu e implementată: răspunsurile numerice se potrivesc exact (toleranță 0, D-006), cum cere precizia problemelor de clasa a VI-a; în schimb, se acceptă virgula sau punctul zecimal și, unde întrebarea permite, puterile (D-064).
- Retragerea unei întrebări din biblioteca comună: publicarea e deocamdată definitivă; e dorită și rămâne pentru după predare (Q-101).
- Modificarea manuală a punctajului de la Subiectul I pentru un singur candidat: Subiectul I rămâne corectat automat; o cheie greșită se corectează în bancă și recalculează toate încercările (D-046). Examinatorul vede toată lucrarea unui candidat, fără s-o poată modifica (DS-019); modificarea manuală rămâne o posibilitate viitoare (Q-102).

## Cum verifici twist-ul în 2 minute

Examenul de test durează 5 minute: pașii 1–6 se fac cât rulează, pasul 7 după expirare.

1. **Cronometrul e pe server.** Intră ca `demo.candidate@example.com` și pornește „Evaluare Demo”. Notează timpul rămas: vine de la server, nu din ceasul browserului (`backend/tests/Feature/Attempts/ReadTest.php`, „shows the Candidate their Attempt as drawn, with the server time”; `frontend/src/pages/candidate/ExamRoomTimer.test.tsx`, „counts down on the server clock and shows the attempt in the header”).
2. **Refresh-ul și tab-ul închis nu pierd nimic.** Răspunde la doi itemi, apasă F5, apoi închide tab-ul și deschide examenul din nou: răspunsurile sunt acolo, iar cronometrul a continuat, nu a repornit.
3. **Pierderea conexiunii nu pierde nimic.** În DevTools → Network alege „Offline” și răspunde la un item: apare „Fără conexiune · 1 răspuns în așteptare”. Revino „Online”: răspunsul se trimite singur și apare „Salvat”.
4. **Alte valori la fiecare încercare.** Itemul 6 de la Subiectul I se extrage din două variante, ambele parametrizate. Notează numerele din enunțul itemului 6 din încercarea ta. Apoi, într-o fereastră privată, intră ca `demo.examiner@example.com` → „Evaluare Demo” → „Previzualizează ca un candidat” și apasă de câteva ori „Altă extragere”: la itemul 6 apare una dintre cele două variante, de fiecare dată cu alte valori și cu răspunsul așteptat calculat pe server din ele. Răspunsurile numerice se potrivesc exact (toleranță 0, D-006; vezi „Ce nu am terminat”). Fiecare încercare își face extragerea dintr-un seed salvat, iar valorile se refac exact din el, pentru contestații: `backend/tests/Feature/Attempts/StartTest.php`, „rebuilds exactly the stored snapshot from the seed, as a contest needs”.
5. **Ce a văzut candidatul.** Tot ca Examinator: „Evaluare Demo” → „Corectează” → „Pe candidat” → „Vezi toată lucrarea” (încercarea lui `demo.candidate2@example.com` e deja corectată): fiecare item cu valorile extrase, răspunsul candidatului și răspunsul corect. La itemul 6, valorile diferă de cele notate la pasul 4.
6. **Analiza itemilor, cazul degenerat.** Înapoi la „Evaluare Demo” → „Analiza itemilor”: cu o singură încercare corectată, ecranul spune că are nevoie de cel puțin 2 („un singur student”). Celelalte cazuri degenerate și corectitudinea calculelor sunt acoperite de teste: `backend/tests/Unit/Analysis/ItemAnalysisTest.php`, „matches p and r computed independently on a reference set”, „shows p and flags it too easy when everyone is correct; r is not enough data”, „gives neither p nor r, and no flags, with one Attempt”. Analiza pe datele reale din pilot, cu întrebarea slabă M6-DV-037, e în BANK.md §3.
7. **Expirarea și grace-ul.** După cele 5 minute, încercarea de la pasul 1 se predă singură, chiar cu browserul închis: job-ul programat rulează la fiecare 5 minute (`backend/tests/Feature/Attempts/SealTest.php`, „is scheduled every five minutes”). Nu trebuie așteptat: orice cerere care deschide sau listează încercarea după termen o predă imediat (D-044), deci e predată deja când o cauți la „Corectează”. Un răspuns sosit la 2 s după expirare e încă acceptat (grace de 30 s, configurabil prin `ATTEMPT_GRACE_SECONDS`); unul sosit după cele 30 s e respins: `backend/tests/Feature/Attempts/SaveTest.php`, „accepts answers through the Grace Period and refuses them after it (D-004)”. Corectează această încercare și deschide din nou „Analiza itemilor”: acum apar dificultatea și discriminarea fiecărui item.
