# ScamLens Chakra — Description

ScamLens Chakra is a dependable decision system that helps ordinary people judge a suspicious message before they act on it. Built by Aryan Kumar Shah for the Student Chakra hackathon, it turns that uneasy feeling into a clear, typed decision — ALLOW, WARN, BLOCK or ESCALATE — with plain-language reasons. It gives a decision, the evidence behind it, and a human where the evidence is weak.

The system is rules-first. Eleven text rules and six URL checks, plus brand lookalike detection, scan messages, links, job offers and payment requests for real scam patterns: urgency, OTP requests, advance fees, fake prizes, impersonation, suspicious jobs, guaranteed returns, card and password demands, UPI tricks, QR traps and fake KYC threats. Shortened links, plain-http pages, raw IP addresses and copycat bank domains are checked too. No AI decides anything. An AI only explains a result, only when the user taps Explain, using the user's own key, which stays on their device.

Every decision passes through a confidence gate. High-confidence results are decided automatically, medium-confidence results warn and let the user decide, and low-confidence cases are escalated to a human instead of being guessed. Every decision is written to a decision log with its reasons and matched rules. Nothing is ever deleted from the log: a human can undo a decision, and the undo is recorded as a new entry, so the history stays honest and reversible.

The numbers are honest too. A built-in evaluation runs the real rules over thirty real examples — twelve scams, twelve safe messages, six tricky safe ones — and shows every result, misses included. The current build gets twenty-five of thirty right, catches all twelve scams, and says plainly where it over-warns and where it asks a human. No fake data, no demo results, no hidden failures.

Everything runs on the user's own device. Checks work offline as a PWA, pasted text is never uploaded, and photos of messages are read with on-device OCR. ScamLens Chakra is free, needs no signup, for anyone with a phone, a bank account and a message they are not sure about.
