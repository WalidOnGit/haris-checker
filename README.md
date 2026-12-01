# Haris Checker

Haris Checker is a Chrome extension I built for my capstone project at Al Akhawayn University (EGR 4402, Fall 2026), supervised by Dr. Hoda Khalafalla. It looks at the email you have open in Gmail and tells you, in French or Arabic, whether it shows signs of phishing and why.

The extension comes out of a study, *Language as an Attack Surface: How Arabic and French Shape Phishing Susceptibility among Moroccan Employees*. Ten participants judged matched Arabic and French emails, and what they missed and how they decided became the requirements for the extension: show where the sender and the links really come from, check the same signs in every language, and explain every warning in plain words.

## What it does

Clicking the icon on an open email shows a risk index (green, orange or red), the main reason, and what to do next. "Pourquoi ?" opens the details: sender, links, attachments, what the email asks for, and pressure or promises, each with its own level.

It reads French, Arabic, English and Moroccan Darija written in Latin letters, including emails that mix Darija and French. The same sign carries the same weight in every language. If it cannot read the sender or the text (for example an email that is only an image), it says the analysis is incomplete instead of showing green.

Since version 1.1.0 it also helps you judge false alarms yourself (objective O3 of the project):

- every warning comes with a "Comment vérifier" line: one concrete way to check that sign yourself;
- when only weak signs were found, or the sender is a known contact or service and nothing strong was found, the popup says the warning may be a false alarm and lists what to verify;
- at the end of the details, "Cet avertissement est faux" lets you mark a warning as wrong. The popup explains what will happen before you click, and what changed after:
  - the sender is added to your known contacts (unless the warning was about the sender itself, such as a lookalike address). From then on, an address that is almost identical to it is flagged;
  - once you have marked two warnings from the same sender as wrong, the weak signs that came back in both (a deadline, a promise, a link to another site) stop counting for that sender. They are still shown, labelled as your choice, and "Les compter de nouveau" turns them back on. Signs of weight 2 or 3 (a password request, a hidden link, a lookalike sender, a dangerous file…) always count, and an email that has one is never softened;
  - "Annuler" removes the mark.

Links that go through a well-known email platform first (Gumroad, Mailchimp, SendGrid, Amazon SES, HubSpot, Substack, Kit, MailerLite, Klaviyo, Constant Contact) are no longer reported as hidden addresses. These platforms act as a middleman: they count the click, then send you to the real site. The popup explains this instead. If the link text shows a protected organization (a bank, an administration), the warning stays.

Everything runs in the browser. Nothing is sent anywhere. The only things saved, in the browser only, are the interface language, the contacts you added and your marks. A mark keeps a short hash of the email, the sender's site (or the address, for free mail such as gmail.com), the ids of the signs found, the language, the index and the date; never the text or the subject.

## Trying it

1. Open `chrome://extensions` and turn on Developer mode.
2. Click Load unpacked and pick this folder.
3. Open an email in Gmail and click the Haris Checker icon, or click Démo in the popup to try it on the study emails.

## How the code is organised

There is no framework and no build step for the extension, only plain JavaScript loaded by `manifest.json`.

- `src/gmail.js` reads the open email from Gmail's page. It is the only file that depends on Gmail's layout.
- `src/darija.js` splits the email into sentences, works out the language of each one and applies the Darija rules.
- `src/engine.js` holds the detection rules and computes the risk index. The same file runs in Chrome and in Node for the tests.
- `src/config.js` has the weights, the thresholds and the trusted contacts (the study's fictional contact list and a few real Moroccan services).
- `src/i18n.js` has all the popup text in French and Arabic. `_locales/` only holds the name and description Chrome shows for the extension.
- `popup.html`, `popup.css` and `popup.js` draw the result. `src/content.js` and `src/background.js` connect Gmail, the popup and the icon badge.
- `demo/` is a small inbox with copies of the study emails, plus four legitimate emails that show the false-alarm help.

Each rule returns one cue with an id and a weight: 1 is a weak sign, 2 or 3 a warning. The risk index grows with the weights and levels off. Since it comes from rule weights, it is an index, not a probability.

To add a rule: give it an id and a weight in `config.js`, write it in the `RULES` object of `engine.js`, say which popup section it belongs to in `SECTION_OF`, and add its French and Arabic title, explanation and "how to check" line (`cues` and `how`) in `i18n.js`.

## Darija words

The Darija words and the rules that combine them are in `lexicon/Haris_Darija_Lexicon.xlsx`. The extension does not read the Excel file directly. After changing it, run

```
python tools/build_lexicon.py
```

(it needs `openpyxl`) to regenerate `src/darija-lexicon.js`. Spellings vary a lot in Latin-script Darija (khassek, 5assk, khask), so most words are compared by their consonants; short or ambiguous words have to match exactly.

## Tests

```
node tests/test.js
node tests/harness.js tests/fixtures/tuning.json --detail
```

`test.js` runs all the automated checks and fails if a result changes: the Darija sentences, language detection, French versus Darija results on the study emails, the expected results of the study emails, incomplete emails, context cases such as notifications versus real requests and lookalike domains, and the false-alarm help (every sign has its texts in both languages, the hint follows its rule, is the same in French and Arabic, and never appears on a study phishing email). `harness.js` prints the verdict and the cues for each email.

`tests/fixtures/` holds the examples I used while building the rules. `tests/fixtures-heldout/` holds four study email pairs picked at random (see `split.json`), kept aside for the final evaluation rather than for adjusting the rules.

## Limitations

- Detection is rule-based, so an email that avoids the listed signs is not flagged.
- The trusted contacts are the study's, plus the senders the user adds by marking a warning as wrong.
- Gmail can change its page structure, which would break `src/gmail.js`.
- Darija written in Arabic letters is not covered.
- A phishing email sent through one of the listed email platforms, with a link whose text does not show a protected organization, does not get the hidden-link warning (its other signs still count).
- Attachments are only checked by file name, and domains are split using a short list of suffixes rather than the full Public Suffix List.

## Credits

The Darija word list is adapted from the Darija Open Dataset (DODa) by Aissam Outchakoucht and Hamza Es-Samaali ([github.com/darija-open-dataset/dataset](https://github.com/darija-open-dataset/dataset); *The Evolution of Darija Open Dataset: Introducing Version 2*, arXiv:2405.13016, 2024), licensed under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). I selected the email-related words, added spelling variants and email-specific terms, grouped them by meaning and wrote the detection rules on top. The adapted list is shared under the same licence.
