# Take Five

**Five good things to read. Then stop, or shuffle.**

[![Take Five shows five cards. The Shuffle button turns them, and five new texts appear.](docs/shuffle.webp)](https://sudhanshumukherjeexx.github.io/old-news/)

### [Open Take Five](https://sudhanshumukherjeexx.github.io/old-news/)

There is too much to read, and most of it is only new. Take Five gives you five texts that are still good. They come from a vault of more than 800 essays, memos, letters, speeches, and blog posts, from 500 BC to today. All of them are free to read.

You can find Paul Graham, Warren Buffett, Steve Jobs, NASA memos, Nobel lectures, Seneca, Toni Morrison, Vincent van Gogh, and the engineers who write the best blogs.

## What you can do

- **Five:** read five random texts. Press **Shuffle** for five more. No text comes back until you have seen all the others.
- **Filters:** select a topic, a type, a group of people, a length, or a period. Then the shuffle uses only those texts.
- **Vault:** see the full list, and sort it.
- **New:** see recent posts from 33 engineering blogs.
- **Saved:** press the ribbon to keep a text for later.

On a computer, press `R` to shuffle. There is no account and no tracking. Your list stays in your browser.

[![The vault: a list of all the texts with filters above it](docs/vault.png)](https://sudhanshumukherjeexx.github.io/old-news/#vault)

## Topics

| Topic | Texts | Contents |
| --- | --- | --- |
| [Think well](https://sudhanshumukherjeexx.github.io/old-news/#on-think) | 227 | How to see clearly and change your mind |
| [Do good work](https://sudhanshumukherjeexx.github.io/old-news/#on-craft) | 226 | How careful people make things |
| [AI engineering](https://sudhanshumukherjeexx.github.io/old-news/#on-ai) | 150 | How companies build AI systems |
| [Start something](https://sudhanshumukherjeexx.github.io/old-news/#on-start) | 101 | How to begin, find an idea, and get the first customers |
| [Courage](https://sudhanshumukherjeexx.github.io/old-news/#on-courage) | 80 | People who said or did the hard thing |
| [People](https://sudhanshumukherjeexx.github.io/old-news/#on-people) | 70 | Friends, teams, and how to be kind |
| [Focus](https://sudhanshumukherjeexx.github.io/old-news/#on-focus) | 59 | Attention and habits |
| [Lead](https://sudhanshumukherjeexx.github.io/old-news/#on-lead) | 57 | How to guide a team |
| [Money](https://sudhanshumukherjeexx.github.io/old-news/#on-money) | 45 | How to earn it and keep it |
| [Time](https://sudhanshumukherjeexx.github.io/old-news/#on-time) | 44 | Life is short |
| [Hard days](https://sudhanshumukherjeexx.github.io/old-news/#on-hard) | 38 | For the days when life hurts |

One text can have two topics.

## Suggest a text

Do you know a text that belongs here? Please [open an issue](https://github.com/sudhanshumukherjeexx/old-news/issues) with the link and one sentence about it. A good text agrees with these rules:

1. All people can read it without payment.
2. It is still useful after many years, or it will be.
3. The link goes to the author, or to a site that can show the text.

To add it yourself:

1. Add one line to `content/library.txt`: `title|author|year|type|who|topics|url|note`. The note is one or two short sentences.
2. Run `python3 tools/build.py`. The program finds the reading time and the Hacker News points.
3. Send a pull request.

If a link does not work, please open an issue too.

## Run it on your computer

```
git clone https://github.com/sudhanshumukherjeexx/old-news
cd old-news
python3 -m http.server
```

Then open `http://localhost:8000`.

The site is plain HTML, CSS, and JavaScript. There is no framework and no build step.

| File | Contents |
| --- | --- |
| `content/` | The lists of texts. Change these files. |
| `data/library.json` | The library that the site reads. `tools/build.py` makes this file. |
| `data/fresh.json` | The new blog posts. `tools/refresh.py` makes this file. |
| `app.js`, `style.css` | The pages |

## Daily update

GitHub runs `.github/workflows/refresh.yml` each day. It collects new blog posts and updates the points.

## Learn AI engineering

[Topple](https://sudhanshumukherjeexx.github.io/topple/) is the course of this project. It explains the 14 parts of a language model with dominoes.

## Credits

- The “Most popular” sequence uses points from [Hacker News](https://news.ycombinator.com).
- The typefaces are Bagel Fat One and Figtree, from Google Fonts.
- The notes follow the main rules of ASD-STE100, Simplified Technical English. No official body checked them.
- Made by [Sudhanshu Mukherjee](https://github.com/sudhanshumukherjeexx) with Claude.

Each author keeps all rights to the linked text. This repository has only links and our own notes.
