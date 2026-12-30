# Old News

**Good writing does not go out of date.**

[![The front page of Old News: a yellow bar above a ranked list of texts](docs/front-page.png)](https://sudhanshumukherjeexx.github.io/old-news/)

### [Open Old News](https://sudhanshumukherjeexx.github.io/old-news/)

Most websites show you what is new. This one shows you what is still good. It has more than 800 essays, memos, letters, speeches, and blog posts, from 500 BC to today. All of them are free to read.

You can find Paul Graham, Warren Buffett, Steve Jobs, NASA memos, Nobel lectures, Seneca, Toni Morrison, Vincent van Gogh, and the engineers who write the best blogs.

## What you can do

- **Today:** read a new front page each day. It has 30 texts, and all visitors see the same page.
- **Best:** search the full library. Filter by topic, type, author, and reading time.
- **Past:** select a period, from before 1800 to this decade. The year label becomes more yellow when a text is older, as paper does.
- **New:** see recent posts from 33 engineering blogs.
- **Saved:** press the triangle to keep a text for later.
- **Random:** let the library select for you.

On a computer, press `J` and `K` to move, `O` to open, `S` to save, and `W` to see why to read a text.

There is no account and no tracking. Your list stays in your browser.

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

1. Add one line to `content/library.txt`: `title|author|year|type|who|topics|url|note`. The note can be empty.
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

The site is plain HTML, CSS, and JavaScript. There is no framework, no build step, and no font to download.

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

- The points and the discussions come from [Hacker News](https://news.ycombinator.com). This site uses its plain style, but it is not a part of Hacker News or Y Combinator.
- The notes follow the main rules of ASD-STE100, Simplified Technical English. No official body checked them.
- Made by [Sudhanshu Mukherjee](https://github.com/sudhanshumukherjeexx) with Claude.

Each author keeps all rights to the linked text. This repository has only links and our own notes.
