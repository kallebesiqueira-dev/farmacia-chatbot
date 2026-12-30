# Changelog

## 2.0.0

Rebuilt from the ground up.

### Added
- Safety triage: warning signs, who it is for, other medicines
- Emergency and crisis answers that come before anything else
- Card for the pharmacist with a QR code drawn on the device
- New website and app: light and dark, large text, read aloud, offline, Italian and English
- One knowledge base for the browser and the API, with shared test cases
- CI, Docker image and security headers

### Changed
- Django 4.2 to 5.2, TypeScript in place of JavaScript
- Product search reads real stock and understands brand names
- The optional AI picks a subject and no longer writes answers

### Removed
- Public chat history and every stored message
- Default WhatsApp number: the person now chooses who gets the card
