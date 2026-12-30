# Security

## Report a problem

Please don't open a public issue. Use **[Report a vulnerability](https://github.com/kallebesiqueira-dev/farmacia-chatbot/security/advisories/new)**, or write to kallebesiqueira@gmail.com. Say what happens, how to repeat it and what it could cause.

A wrong or missing medical warning counts as a security problem here: report it the same way.

## What the project does

| Risk | Answer |
|---|---|
| Health messages leaking | The website answers in the browser. The API keeps no text, address or session: only subject, language and time |
| Old public chat history | Endpoint removed. Migration `0002_forget_conversations` deletes the stored messages |
| Script injection | Answers are typed blocks drawn by React. No HTML is ever inserted |
| Forged requests | Every field has a type, a list of values or a maximum length. Unknown subjects are ignored |
| Abuse | 60 requests a minute per visitor, 16 KB per request |
| Forgotten settings | Debug is off by default, and production does not start without its own secret key |
| Invented advice | The optional AI only picks a subject from a closed list. It never writes to the person |

## Before using it with real people

The content must be reviewed by a pharmacist or a doctor, and the privacy notice by whoever is responsible for data protection. This repository is a demo, not a medical device.
