<div align="center">

<img src="docs/assets/anim/header-en.svg" alt="Farmacia AI" width="900">

<img src="docs/assets/anim/typing-en.svg" alt="" width="760">

<sub>🇬🇧 <a href="README.md">English</a> · 🇮🇹 <a href="README.it.md">Italiano</a></sub>

**You say how you feel. It asks three safety questions, then points you to the counter, the doctor or 112.**

[![CI](https://github.com/kallebesiqueira-dev/farmacia-chatbot/actions/workflows/ci.yml/badge.svg)](https://github.com/kallebesiqueira-dev/farmacia-chatbot/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Django](https://img.shields.io/badge/Django-5.2_LTS-092E20?logo=django&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-offline-0a7a55)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

<img src="docs/assets/demo-en.gif" alt="Demo: a cough and a blocked nose, three questions, advice and the card with the QR code" width="900">

<sub>▶️ <a href="docs/assets/demo-en.mp4">Watch in HD (MP4)</a> · 🌐 <a href="https://famarcia-chatbot.vercel.app">Open the app</a></sub>

</div>

> [!IMPORTANT]
> This is a demo with a sample pharmacy. It makes no diagnosis, gives no doses and does not replace a doctor or a pharmacist. In an emergency call **112**.

<p align="center"><img src="docs/assets/anim/divider.svg" width="900" alt=""></p>

## <img src="docs/assets/icons/why.svg" height="44" align="absmiddle" alt=""> Why it is different

| A usual health chatbot | Farmacia AI |
|---|---|
| A model writes the answer, and may invent it | Every sentence is written by people and kept in one file |
| Starts from the product | Starts from the warning signs |
| Treats everyone the same | Children, pregnancy and other medicines go to the pharmacist, with no products shown |
| Sends your health to a server | The online version answers in the browser and saves nothing |
| Ends with a text | Ends with a card the pharmacist scans at the counter |

## <img src="docs/assets/icons/how.svg" height="44" align="absmiddle" alt=""> How it works

<div align="center">
<img src="docs/assets/uml-en.gif" alt="Animated UML: state, sequence and component diagrams" width="900">

<sub>▶️ <a href="docs/assets/uml-en.mp4">Watch the UML in HD (MP4)</a></sub>
</div>

1. **Danger first.** Chest pain, trouble breathing, an overdose or thoughts of suicide stop everything else, at any point of the chat.
2. **Warning signs.** Each problem has its own list, from the NHS patient pages. Two problems together merge their lists.
3. **Who and what else.** Only a healthy adult who takes nothing else sees products, always as something to ask about.
4. **The card.** The answers become a QR code drawn on the device. It can be shown, copied or sent on WhatsApp to a contact you pick.

<details>
<summary><b>State diagram</b></summary>

```mermaid
stateDiagram-v2
    [*] --> Message
    Message --> 112: danger words
    Message --> signs: a problem
    signs --> 112: urgent sign
    signs --> Doctor: sign for a doctor
    signs --> who: none
    who --> Pharmacist: child or pregnancy
    who --> meds: adult
    meds --> Pharmacist: yes
    meds --> Advice: no
```
</details>

<details>
<summary><b>Sequence diagram</b></summary>

```mermaid
sequenceDiagram
    actor P as Person
    participant C as Chat (React)
    participant E as Engine
    participant K as knowledge.json
    P->>C: "I have a cough"
    C->>E: reply(message, state)
    E->>E: danger? no
    E->>K: topics.cough
    K-->>E: signs, advice, source
    E-->>C: typed blocks + next state
    C-->>P: first question
```
</details>

<details>
<summary><b>Class diagram</b></summary>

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
    Reply ..> Product : shows
    ChatMetric ..> Reply : counts, no text
```
</details>

## <img src="docs/assets/icons/features.svg" height="44" align="absmiddle" alt=""> What it does

- **Understands plain words**: greeting and symptom in the same sentence, two problems at once, Italian or English
- **Live opening status**: on the pharmacy's clock. The green cross lights up only when it is open
- **Brand to ingredient**: type Tachipirina, find paracetamol, with price and stock
- **Made for everyone**: large text, read aloud, dark theme, keyboard and screen reader
- **Installable**: works offline after the first visit

## <img src="docs/assets/icons/screens.svg" height="44" align="absmiddle" alt=""> Screens

<img src="docs/assets/site-en.webp" alt="Website" width="900">

<img src="docs/assets/app-en.webp" alt="App: warning signs, advice, card with QR, emergency and products" width="900">

## <img src="docs/assets/icons/architecture.svg" height="44" align="absmiddle" alt=""> One truth, two engines

```mermaid
flowchart LR
    K["shared/knowledge.json"] --> TS["engine.ts<br/>browser"]
    K --> PY["engine.py<br/>Django API"]
    C["shared/cases.json<br/>test cases"] -. tests .-> TS
    C -. tests .-> PY
    TS --> W["Site and app"]
    PY --> O["Other channels"]
    PY --> DB[("Products")]
```

The website needs no server. Set `VITE_API_URL` and it uses the Django API, with real stock and an admin panel; if the API is down, the browser takes over.

With `OPENAI_API_KEY` and `OPENAI_MODEL` on the API, messages the rules did not understand are sent to OpenAI, which **only picks a subject from a closed list**. It never writes to the person.

## <img src="docs/assets/icons/safety.svg" height="44" align="absmiddle" alt=""> Safety and privacy

No stored messages, no HTML in answers, limits on every field and request, closed by default in production. Details and how to report a problem: [SECURITY.md](SECURITY.md).

## <img src="docs/assets/icons/run.svg" height="44" align="absmiddle" alt=""> Run it

Website only (Node 22 or later):

```bash
git clone https://github.com/kallebesiqueira-dev/farmacia-chatbot.git
cd farmacia-chatbot/frontend
npm install
npm run dev
```

With the API too (Python 3.13), in a second terminal:

```bash
cd farmacia-chatbot/backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_products
python manage.py createsuperuser   # for the admin panel, /admin/
python manage.py runserver
```

Then put `VITE_API_URL=http://localhost:8000` in `frontend/.env`.

## <img src="docs/assets/icons/api.svg" height="44" align="absmiddle" alt=""> API

| | |
|---|---|
| `POST /api/chat/` | One answer. The state travels with the request, so nothing is stored |
| `GET /api/products/?lang=en` | Products, prices and stock |
| `GET /api/pharmacy/?lang=en` | Hours, services and whether it is open now |
| `GET /api/health/` | For the host |

```bash
curl -X POST localhost:8000/api/chat/ -H 'Content-Type: application/json' -d '{"message": "I have a cough", "lang": "en"}'
```

## <img src="docs/assets/icons/tests.svg" height="44" align="absmiddle" alt=""> Tests

```bash
cd frontend && npm run lint && npm test && npm run build
cd backend  && ruff check . && pytest
```

The same conversations run against both engines on every pull request, plus API tests and a real start of the Docker image.

## <img src="docs/assets/icons/deploy.svg" height="44" align="absmiddle" alt=""> Deploy

- **Website**: Vercel, root directory `frontend`. Security headers are in `vercel.json`
- **API**: `docker build -f backend/Dockerfile -t farmacia-ai-api .` with `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `DATABASE_URL` and `NUM_PROXIES=1` behind a proxy

## <img src="docs/assets/icons/structure.svg" height="44" align="absmiddle" alt=""> Structure

```text
shared/     knowledge.json, cases.json
frontend/   src/engine  src/components  src/pages  src/lib  src/styles
backend/    chatbot (engine, API)  pharmacy (products)  config  tests
docs/       videos, images and animations
```

## <img src="docs/assets/icons/license.svg" height="44" align="absmiddle" alt=""> License and author

[MIT](LICENSE). Made by **Kallebe Gallo**, FullStack AI Engineer · [GitHub](https://github.com/kallebesiqueira-dev)
