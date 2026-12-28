![Inkpace banner](img/banner.png)

# Inkpace

A calm, minimal place to practise typing in English and Italian. No accounts, no ads, just you and the words.

## Features

- **Two languages:** English and Italian, for both the interface and the texts (Settings or `Esc`)
- **Five modes:** time, words, quote, zen and custom text
- **Options:** punctuation, numbers, quote length and quote search
- **Live feedback:** WPM, accuracy, smooth caret and Caps Lock warning
- **Results:** speed chart, raw WPM, consistency and most missed keys
- **Records:** personal bests and history, stored in your browser
- **Customisation:** four themes (black, white, black orange, white orange), three carets, key sounds
- **Command palette:** press `Esc`

## Getting started

No installation needed. Download or clone the project and open `index.html` in your browser.

## Shortcuts

| Keys | Action |
|---|---|
| `Tab`, then `Enter` | Restart the test |
| `Esc` | Open commands |
| `Shift` + `Enter` | Finish a zen test |

## Project structure

```
inkpace/
├── index.html
├── css/style.css
├── js/app.js      # app logic
├── js/data.js     # words and quotes
├── js/i18n.js     # interface texts (EN, IT)
├── js/protect.js  # blocks Ctrl+U and right click
├── img/           # icon and banner
```


## How the score works

- **WPM:** characters in correct words, divided by five, per minute
- **Raw:** every keystroke, mistakes included
- **Accuracy:** share of correct keystrokes

## Privacy and security

Settings and records stay in your browser's local storage. The page uses a Content Security Policy and loads only one external resource, Google Fonts.

## Author

Made with love by **Giovanni Spezia**: [giospezia.it](https://giospezia.it) · [Instagram](https://www.instagram.com/giospezia06/)
