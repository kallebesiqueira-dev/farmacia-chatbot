<div align="center">

<img src="docs/assets/anim/header-it.svg" alt="Farmacia AI" width="900">

<img src="docs/assets/anim/typing-it.svg" alt="" width="760">

<sub>🇬🇧 <a href="README.md">English</a> · 🇮🇹 <a href="README.it.md">Italiano</a></sub>

**Dici come stai. Ti fa tre domande di sicurezza, poi ti indica il banco, il medico o il 112.**

[![CI](https://github.com/kallebesiqueira-dev/farmacia-chatbot/actions/workflows/ci.yml/badge.svg)](https://github.com/kallebesiqueira-dev/farmacia-chatbot/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Django](https://img.shields.io/badge/Django-5.2_LTS-092E20?logo=django&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-offline-0a7a55)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

<img src="docs/assets/demo-it.gif" alt="Demo: tosse e naso chiuso, tre domande, i consigli e la scheda con il QR" width="900">

<sub>▶️ <a href="docs/assets/demo-it.mp4">Guarda in HD (MP4)</a> · 🌐 <a href="https://famarcia-chatbot.vercel.app">Apri l'app</a></sub>

</div>

> [!IMPORTANT]
> È una demo con una farmacia di esempio. Non fa diagnosi, non dà dosi e non sostituisce medico e farmacista. In emergenza chiama il **112**.

<p align="center"><img src="docs/assets/anim/divider.svg" width="900" alt=""></p>

## <img src="docs/assets/icons/why.svg" height="44" align="absmiddle" alt=""> Perché è diverso

| Un chatbot di salute qualunque | Farmacia AI |
|---|---|
| Un modello scrive la risposta, e può inventarla | Ogni frase è scritta da persone e sta in un solo file |
| Parte dal prodotto | Parte dai segnali di allarme |
| Tratta tutti allo stesso modo | Bambini, gravidanza e altri farmaci passano al farmacista, senza prodotti |
| Manda la tua salute a un server | La versione online risponde nel browser e non salva nulla |
| Finisce con un testo | Finisce con una scheda che il farmacista inquadra al banco |

## <img src="docs/assets/icons/how.svg" height="44" align="absmiddle" alt=""> Come funziona

<div align="center">
<img src="docs/assets/uml-it.gif" alt="UML animato: diagrammi di stato, di sequenza e dei componenti" width="900">

<sub>▶️ <a href="docs/assets/uml-it.mp4">Guarda l'UML in HD (MP4)</a></sub>
</div>

1. **Prima il pericolo.** Dolore al petto, difficoltà a respirare, un sovradosaggio o pensieri di suicidio fermano tutto il resto, in ogni momento della chat.
2. **Segnali di allarme.** Ogni disturbo ha il suo elenco, dalle pagine per i pazienti dell'NHS. Due disturbi insieme uniscono gli elenchi.
3. **Chi e che altro.** Solo un adulto sano che non prende altro vede dei prodotti, sempre come cosa da chiedere.
4. **La scheda.** Le risposte diventano un QR disegnato sul dispositivo. Si può mostrare, copiare o mandare su WhatsApp a chi vuoi tu.

<details>
<summary><b>Diagramma di stato</b></summary>

```mermaid
stateDiagram-v2
    [*] --> Messaggio
    Messaggio --> 112: parole di pericolo
    Messaggio --> signs: un disturbo
    signs --> 112: segnale urgente
    signs --> Medico: segnale da medico
    signs --> who: nessuno
    who --> Farmacista: bambino o gravidanza
    who --> meds: adulto
    meds --> Farmacista: sì
    meds --> Consigli: no
```
</details>

<details>
<summary><b>Diagramma di sequenza</b></summary>

```mermaid
sequenceDiagram
    actor P as Persona
    participant C as Chat (React)
    participant E as Motore
    participant K as knowledge.json
    P->>C: "Ho la tosse"
    C->>E: reply(message, state)
    E->>E: pericolo? no
    E->>K: topics.cough
    K-->>E: segnali, consigli, fonte
    E-->>C: blocchi tipizzati + stato
    C-->>P: prima domanda
```
</details>

<details>
<summary><b>Diagramma delle classi</b></summary>

```mermaid
classDiagram
    class Request {
        +string message
        +string choice
        +Lang lang
        +State state
    }
    class State {
        +string[] topics
        +Step step
        +Lang lang
    }
    class Reply {
        +string intent
        +Block[] blocks
        +Option[] options
        +State state
    }
    class Product {
        +string slug
        +decimal price
        +int stock
        +bool prescription
        +string[] topics
    }
    class ChatMetric {
        +string intent
        +string language
        +bool ai_helped
        +int duration_ms
    }
    Request --> State
    Reply --> State
    Reply ..> Product : mostra
    ChatMetric ..> Reply : conta, senza testo
```
</details>

## <img src="docs/assets/icons/features.svg" height="44" align="absmiddle" alt=""> Cosa fa

- **Capisce parole semplici**: saluto e sintomo nella stessa frase, due disturbi insieme, italiano o inglese
- **Apertura in tempo reale**: sull'orologio della farmacia. La croce verde si accende solo quando è aperta
- **Dalla marca al principio attivo**: scrivi Tachipirina, trovi il paracetamolo, con prezzo e scorte
- **Per tutti**: testo grande, lettura ad alta voce, tema scuro, tastiera e lettore di schermo
- **Si installa**: funziona offline dopo la prima visita

## <img src="docs/assets/icons/screens.svg" height="44" align="absmiddle" alt=""> Schermate

<img src="docs/assets/site-it.webp" alt="Sito" width="900">

<img src="docs/assets/app-it.webp" alt="App: segnali di allarme, consigli, scheda con QR, emergenza e prodotti" width="900">

## <img src="docs/assets/icons/architecture.svg" height="44" align="absmiddle" alt=""> Una verità, due motori

```mermaid
flowchart LR
    K["shared/knowledge.json"] --> TS["engine.ts<br/>browser"]
    K --> PY["engine.py<br/>Django API"]
    C["shared/cases.json<br/>prove"] -. prova .-> TS
    C -. prova .-> PY
    TS --> W["Sito e app"]
    PY --> O["Altri canali"]
    PY --> DB[("Prodotti")]
```

Il sito non ha bisogno di un server. Con `VITE_API_URL` usa l'API Django, con scorte vere e pannello di gestione; se l'API cade, risponde il browser.

Con `OPENAI_API_KEY` e `OPENAI_MODEL` sull'API, i messaggi non capiti vanno a OpenAI, che **sceglie solo un argomento da un elenco chiuso**. Non scrive mai alla persona.

## <img src="docs/assets/icons/safety.svg" height="44" align="absmiddle" alt=""> Sicurezza e privacy

Nessun messaggio salvato, niente HTML nelle risposte, limiti su ogni campo e richiesta, tutto chiuso di base in produzione. Dettagli e segnalazioni: [SECURITY.md](SECURITY.md).

## <img src="docs/assets/icons/run.svg" height="44" align="absmiddle" alt=""> Avviarlo

Solo il sito (Node 22 o successivo):

```bash
git clone https://github.com/kallebesiqueira-dev/farmacia-chatbot.git
cd farmacia-chatbot/frontend
npm install
npm run dev
```

Anche con l'API (Python 3.13), in un secondo terminale:

```bash
cd farmacia-chatbot/backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_products
python manage.py createsuperuser   # per il pannello, /admin/
python manage.py runserver
```

Poi scrivi `VITE_API_URL=http://localhost:8000` in `frontend/.env`.

## <img src="docs/assets/icons/api.svg" height="44" align="absmiddle" alt=""> API

| | |
|---|---|
| `POST /api/chat/` | Una risposta. Lo stato viaggia con la richiesta, quindi non si salva nulla |
| `GET /api/products/?lang=en` | Prodotti, prezzi e scorte |
| `GET /api/pharmacy/?lang=en` | Orari, servizi e se è aperta adesso |
| `GET /api/health/` | Per chi ospita il servizio |

```bash
curl -X POST localhost:8000/api/chat/ -H 'Content-Type: application/json' -d '{"message": "Ho la tosse", "lang": "it"}'
```

## <img src="docs/assets/icons/tests.svg" height="44" align="absmiddle" alt=""> Prove

```bash
cd frontend && npm run lint && npm test && npm run build
cd backend  && ruff check . && pytest
```

Le stesse conversazioni girano sui due motori a ogni pull request, insieme alle prove dell'API e a un avvio vero dell'immagine Docker.

## <img src="docs/assets/icons/deploy.svg" height="44" align="absmiddle" alt=""> Deploy

- **Sito**: Vercel, root directory `frontend`. Le intestazioni di sicurezza sono in `vercel.json`
- **API**: `docker build -f backend/Dockerfile -t farmacia-ai-api .` con `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `DATABASE_URL` e `NUM_PROXIES=1` dietro un proxy

## <img src="docs/assets/icons/structure.svg" height="44" align="absmiddle" alt=""> Struttura

```text
shared/     knowledge.json, cases.json
frontend/   src/engine  src/components  src/pages  src/lib  src/styles
backend/    chatbot (engine, API)  pharmacy (products)  config  tests
docs/       video, immagini e animazioni
```

## <img src="docs/assets/icons/license.svg" height="44" align="absmiddle" alt=""> Licenza e autore

[MIT](LICENSE). Fatto da **Kallebe Gallo**, FullStack AI Engineer · [GitHub](https://github.com/kallebesiqueira-dev)
