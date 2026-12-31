# Take Five

**Five good things to read. Then stop, or shuffle.**

[![Take Five shows a list of five texts. The Shuffle button replaces them with five new ones.](docs/shuffle.webp)](https://sudhanshumukherjeexx.github.io/take-five/)

### [Open Take Five](https://sudhanshumukherjeexx.github.io/take-five/)

There is too much to read, and most of it is only new. Take Five gives you five texts that are still good. They come from a vault of more than 900 essays, memos, letters, speeches, and blog posts, from 500 BC to today. All of them are free to read.

You can find Paul Graham, Warren Buffett, Steve Jobs, NASA memos, Nobel lectures, Seneca, Toni Morrison, Vincent van Gogh, and the engineers who write the best blogs.

## What you can do

- **Five:** read five random texts. Press **Shuffle** for five more. No text comes back until you have seen all the others.
- **Filters:** select a topic, a type, a group of people, a length, or a period. Then the shuffle uses only those texts.
- **[Top 100](https://sudhanshumukherjeexx.github.io/take-five/#top):** see the 100 texts that we think are the best for all people.
- **Vault:** see the full list, and sort it.
- **New:** see recent posts from 33 engineering blogs.

On a computer, press `R` to shuffle. There is no account and no tracking.

[![The vault: a list of all the texts with filters above it](docs/vault.png)](https://sudhanshumukherjeexx.github.io/take-five/#vault)

## Topics

| Topic | Texts | Contents |
| --- | --- | --- |
| [Think well](https://sudhanshumukherjeexx.github.io/take-five/#on-think) | 269 | How to see clearly and change your mind |
| [Do good work](https://sudhanshumukherjeexx.github.io/take-five/#on-craft) | 240 | How careful people make things |
| [AI engineering](https://sudhanshumukherjeexx.github.io/take-five/#on-ai) | 157 | How companies build AI systems |
| [Start something](https://sudhanshumukherjeexx.github.io/take-five/#on-start) | 126 | How to begin, find an idea, and get the first customers |
| [Courage](https://sudhanshumukherjeexx.github.io/take-five/#on-courage) | 90 | People who said or did the hard thing |
| [People](https://sudhanshumukherjeexx.github.io/take-five/#on-people) | 112 | Friends, teams, and how to be kind |
| [Focus](https://sudhanshumukherjeexx.github.io/take-five/#on-focus) | 72 | Attention and habits |
| [Lead](https://sudhanshumukherjeexx.github.io/take-five/#on-lead) | 70 | How to guide a team |
| [Money](https://sudhanshumukherjeexx.github.io/take-five/#on-money) | 58 | How to earn it and keep it |
| [Time](https://sudhanshumukherjeexx.github.io/take-five/#on-time) | 58 | Life is short |
| [Hard days](https://sudhanshumukherjeexx.github.io/take-five/#on-hard) | 53 | For the days when life hurts |

One text can have two topics.

## Suggest a text

Do you know a text that belongs here? Please [open an issue](https://github.com/sudhanshumukherjeexx/take-five/issues) with the link and one sentence about it. A good text agrees with these rules:

1. All people can read it without payment.
2. It is still useful after many years, or it will be.
3. The link goes to the author, or to a site that can show the text.

To add it yourself:

1. Add one line to `content/library.txt`: `title|author|year|type|who|topics|url|note`. The note is one or two short sentences.
2. Run `python3 tools/build.py`. The program finds the reading time and the Hacker News points.
3. Send a pull request.

If a link does not work, please open an issue too.

## Grow the vault with Claude

This repository has a [skill](.claude/skills/grow-take-five/SKILL.md) for Claude. Ask Claude to “grow the vault”. It finds new texts, reads them, writes the notes, and checks the links. The tools also work without Claude:

| Tool | Use |
| --- | --- |
| `tools/find.py` | Makes a list of texts that are not in the vault. |
| `tools/read.py` | Shows the title, the year, and a part of a page. |
| `tools/add.py` | Checks new lines and adds the good ones. |
| `tools/check_links.py` | Finds links that do not work. |

## Run it on your computer

```
git clone https://github.com/sudhanshumukherjeexx/take-five
cd take-five
python3 -m http.server
```

Then open `http://localhost:8000`.

The site is plain HTML, CSS, and JavaScript. There is no framework and no build step.

| File | Contents |
| --- | --- |
| `content/` | The lists of texts. Change these files. |
| `content/top100.txt` | The Top 100, in sequence. |
| `data/library.json` | The library that the site reads. `tools/build.py` makes this file. |
| `data/fresh.json` | The new blog posts. `tools/refresh.py` makes this file. |
| `app.js`, `style.css` | The pages |

## Daily update

GitHub runs `.github/workflows/refresh.yml` each day. It collects new blog posts and updates the points.

## Learn AI engineering

[Topple](https://sudhanshumukherjeexx.github.io/topple/) is the course of this project. It explains the 14 parts of a language model with dominoes.

## Credits

- The “Most popular” sequence uses points from [Hacker News](https://news.ycombinator.com).
- The typefaces are Source Serif 4 and Inter, from Google Fonts.
- The notes follow the main rules of ASD-STE100, Simplified Technical English. No official body checked them.
- Made by [Sudhanshu Mukherjee](https://github.com/sudhanshumukherjeexx) with Claude.

Each author keeps all rights to the linked text. This repository has only links and our own notes.
