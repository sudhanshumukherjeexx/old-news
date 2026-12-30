# Old News

Good writing does not go out of date. Old News is a front page for the best essays, memos, letters, speeches, and blog posts. It has more than 800 texts, and all are free to read.

- **Today:** 30 texts, and a different page each day.
- **Best, past, topics, authors:** the full library, with filters for topic, type, author, age, and reading time.
- **New:** recent posts from 33 engineering blogs.
- **Saved:** your own list. It stays in your browser.

The site uses the plain style of Hacker News. It is not a part of Hacker News or Y Combinator.

## Publish the site

1. Open **Settings**, then **Pages**.
2. Set **Source** to *Deploy from a branch*.
3. Select the branch `main` and the folder `/ (root)`. Press **Save**.
4. Wait for two minutes. GitHub shows the address at the top of the page.

## Add a text

1. Open `content/library.txt`. The other files are `essays.txt`, `classics.txt`, and `blogs.txt`.
2. Add one line: `title|author|year|type|who|topics|url|note`. The note can be empty.
3. Run `python3 tools/build.py`. The program finds the reading time and the Hacker News points.

Add only texts that people can read without payment.

## The daily update

`.github/workflows/refresh.yml` runs each day. It collects new blog posts and updates the points.

## Rights

Each author keeps all rights to the linked text. This repository has only links and our own notes.
