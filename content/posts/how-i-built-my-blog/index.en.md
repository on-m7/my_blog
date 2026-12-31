---
title: "How I Built My Blog"
description: "I spent R$76 on a domain and had my blog online in two days. Here's how I did it, from the first Markdown file to deploying on Netlify."
date: 2026-12-31T00:00:00-03:00
draft: false
formato: article
tags: ["Hugo", "Python", "GitHub Actions", "Netlify", "DevOps"]
---

Well, for starters, I wanted a place where I could keep my personal notes, share what I know about certain subjects, and look back at how I've grown as a person and what I've learned along the way.

Between work and everything else going on in my life, I never really sat down to think it through. Then one day, while browsing the web, I saw that Fábio Akita had updated his blog and written about his experience over the years in [Meu Novo Blog - Como Eu Fiz](https://akitaonrails.com/2025/09/10/meu-novo-blog-como-eu-fiz/).

Reading his post, I realized how much easier a few tools have made it to start a blog these days. I thought, “Maybe now's the time to start mine.”

To paraphrase Isaac Newton, “If I have seen further, it is by standing on the shoulders of giants.”

So I followed his lead and ta-da... I built my own blog! Reading Akita's post made me realize how hard it used to be to build and maintain web portals. These days it's pretty easy.

## First things first

One of my requirements was to keep maintenance costs low. And by cost, I meant time. I wanted to get the site up quickly and avoid headaches down the road. The way Akita built his new blog checked both boxes, with the added bonus of being easy on the wallet.

All I spent was **R$76** on a domain, since I didn't have one. The rest was pretty straightforward.

Here's a quick rundown of what I used and why.

| What I needed to do | What I used |
| --- | --- |
| Write and organize posts | [Markdown](https://www.markdownguide.org/basic-syntax/) and [Python](https://www.python.org/) |
| Generate pages and customize the layout | [Hugo](https://gohugo.io/) and [Hextra](https://imfing.github.io/hextra/) |
| Track changes and run tests | [Git](https://git-scm.com/), [GitHub](https://github.com/on-m7/my_blog) and [GitHub Actions](https://docs.github.com/en/actions) |
| Manage DNS and store images | [Cloudflare DNS](https://developers.cloudflare.com/dns/) and [R2](https://developers.cloudflare.com/r2/) |
| Deploy and host the blog | [Netlify](https://www.netlify.com/) |
| Search the blog and chat with readers | [DuckDuckGo](https://duckduckgo.com/) and [Disqus](https://disqus.com/) |

## Following Akita's lead

Taking a cue from the master himself, I went with [Hugo](https://gohugo.io/), an open-source static site generator. Basically, I write a post in Markdown, Hugo takes what I wrote, applies a template and generates the page you're reading right now. I picked [Hextra](https://imfing.github.io/hextra/) as the theme and started making it my own.

I run the blog locally on Ubuntu under WSL. There's a Bash script called [`iniciar.sh`](https://github.com/on-m7/my_blog/blob/main/iniciar.sh) at the root of the [blog repository](https://github.com/on-m7/my_blog). You get it when you clone the project.

With Git, Python 3.12 and the `venv` module installed, all it takes is three commands.

```bash
git clone https://github.com/on-m7/my_blog.git
cd my_blog
bash iniciar.sh serve
```

The first time you run `iniciar.sh`, it creates a Python virtual environment and installs Hugo Extended. With the `serve` argument, it calls [`blog.py`](https://github.com/on-m7/my_blog/blob/main/blog.py), which builds the indexes and starts the local server. Then you can open [localhost:1313](http://localhost:1313/).

Here's the Hugo command that runs under the hood. If the server is already running, you can skip this step.

```bash
source .venv/bin/activate
hugo server --disableFastRender --bind 127.0.0.1 --port 1313 --buildDrafts
```

The `--buildDrafts` flag lets me preview drafts at their own URLs, like [localhost:1313/en/posts/how-i-built-my-blog/](http://localhost:1313/en/posts/how-i-built-my-blog/).

## Where does Python come in?

I picked Python to organize the content because I'm comfortable with it. I use it every day, so it was the easiest tool to reach for.

I use it to organize posts by language (PT-BR and EN) and publication date, build the [archive](https://m7.blog.br/en/archive/) by month and year, and separate the sections. I also check titles, dates, folder structure and duplicate IDs within each language so I don't end up shipping a mess to production.

The script generates `data/indices.json`, which also feeds the homepage carousel. With view counts in `views.json`, it shows up to three of the most popular posts. Otherwise it shows the most recent ones.

```mermaid
---
config:
  htmlLabels: false
  fontFamily: Arial, sans-serif
  flowchart:
    rankSpacing: 28
    nodeSpacing: 20
    padding: 18
---
flowchart TD
  A["Markdown posts"] --> B["Hugo lists published posts"]
  B --> C["Python sorts and validates"]
  C --> D["data/indices.json"]
  D --> E["Hugo + Hextra"]
  A --> E
  E --> F["Pages, RSS and sitemap"]
  F --> G["Netlify · m7.blog.br"]
  G --> H["Reader’s browser"]
  I["Images on R2"] --> H
```

## Domain, images and hosting

After setting up Hugo and figuring out how publishing would work, I had to decide who would handle DNS for my domain and where to host the blog and any images I might use.

Picking a DNS provider was easy, and so was setting it up. I've done it dozens of times for companies I've worked for. I went with Cloudflare because I trust the service.

Their object storage caught my eye too. I liked R2. I can use Standard storage for free as long as I stay within the [monthly storage and operations allowances](https://developers.cloudflare.com/r2/pricing/).

I set up `images.m7.blog.br` to serve images. For now, I'll just upload them manually. If someone opens a post and the image is already in [Cloudflare's cache](https://developers.cloudflare.com/r2/buckets/public-buckets/#caching), Cloudflare can serve it without fetching it from R2 again. That saves me some requests. Stonks, hahaha.

Then I had to decide where to host my little blog. That's where Akita's post, [Meu Novo Blog - Como Eu Fiz](https://akitaonrails.com/2025/09/10/meu-novo-blog-como-eu-fiz/), came in handy. I was thinking of using [GitHub Pages](https://pages.github.com/), but Akita mentioned he'd tried [Netlify](https://www.netlify.com/) and liked it, so I decided to give it a shot.

Honestly, I was surprised. It's really easy to set up and get your site online. Netlify is one of the easiest PaaS platforms I've worked with.

I connected the GitHub repository, picked the production branch, set the build command and told Netlify which folder to publish. That was quick.

When I launched the blog, the [free plan](https://www.netlify.com/pricing/) included 300 credits a month. To give you an idea of [how Netlify calculates usage](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/), each production deploy costs 15 credits, 1 GB of bandwidth costs 20 and 10,000 HTTP requests cost 2.

So if I publish once a week in a month with four posts, that's 60 credits just for deploys. If the blog transfers 1 GB and gets 10,000 requests over the whole month, that's another 22. In this example, I've used **82 of my 300 credits**.

## Next up, CI/CD

With the code, platform and domain ready, I still needed to set up CI/CD.

I already use GitHub quite a bit, so GitHub Actions was a natural choice for continuous integration.

First I set up the automated tests locally. There are 20 Python unit and integration tests and 3 JavaScript tests that run on [Node.js](https://nodejs.org/) and check the IndexNow plugin. I'll get to that in a minute.

The workflow runs in three situations.

- When I open or update a pull request (PR) targeting `main`.
- On a push to `main`, including after a merge.
- When I trigger it manually from GitHub Actions.

I split it into two jobs. **Run Tests** runs all 23 tests. If they pass, **Build and Validate Site** builds the blog with Hugo and checks the homepages, RSS feeds, search indexes, posts and tags in both languages.

Here's the full YAML file if you'd like to take a look.

```yaml {filename=".github/workflows/ci.yml" fold="View the full GitHub Actions workflow"}
name: Test and Build Hugo Site

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: ci-m7-${{ github.ref }}
  cancel-in-progress: true

jobs:
  tests:
    name: Run Tests
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - name: Check Out Repository
        uses: actions/checkout@de0fac2e4500dabe0009e67214ff5f5447ce83dd # v6.0.2
        with:
          persist-credentials: false
      - name: Set Up Python
        uses: actions/setup-python@83679a892e2d95755f2dac6acb0bfd1e9ac5d548 # v6.1.0
        with:
          python-version: '3.12'
          cache: pip
          cache-dependency-path: requirements.txt
      - name: Install Dependencies
        run: python -m pip install -r requirements.txt
      - name: Set Up Node.js
        uses: actions/setup-node@2028fbc5c25fe9cf00d9f06a71cc4710d4507903 # v6.0.0
        with:
          node-version: '24'
          package-manager-cache: false
      - name: Run Unit Tests
        run: python -m unittest discover -s tests -v
      - name: Run IndexNow Tests
        run: node --test tests/indexnow.test.js

  build:
    name: Build and Validate Site
    needs: tests
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - name: Check Out Repository
        uses: actions/checkout@de0fac2e4500dabe0009e67214ff5f5447ce83dd # v6.0.2
        with:
          persist-credentials: false
      - name: Set Up Python
        uses: actions/setup-python@83679a892e2d95755f2dac6acb0bfd1e9ac5d548 # v6.1.0
        with:
          python-version: '3.12'
          cache: pip
          cache-dependency-path: requirements.txt
      - name: Build Hugo Site
        run: bash iniciar.sh build
      - name: Validate Pages, Feeds, Posts and Tags
        shell: python
        run: |
          import json
          from pathlib import Path
          from xml.etree import ElementTree

          root = Path("public")
          indices = json.loads(Path("data/indices.json").read_text())
          for lang, home in (("pt", root), ("en", root / "en")):
              if not (home / "index.html").stat().st_size:
                  raise ValueError(f"Página inicial vazia em {lang}")
              ElementTree.parse(home / "index.xml")
              search, = root.glob(f"search-{lang}.*.json")
              posts = json.loads(search.read_text())
              if len(posts) != len(indices[lang]["recent"]):
                  raise ValueError(f"Busca e índice divergem em {lang}")
              for post in posts:
                  url = post["url"]
                  if not (root / url.strip("/") / "index.html").is_file():
                      raise ValueError(f"Artigo sem página: {url}")
                  tags = post["tags"]
                  if not isinstance(tags, list) or any(
                      not isinstance(t, str) or not t.strip() for t in tags
                  ):
                      raise ValueError(f"Tags inválidas em {url}")
                  if len({t.strip().casefold() for t in tags}) != len(tags):
                      raise ValueError(f"Tag repetida em {url}")
              print(f"{lang}: {len(posts)} artigos verificados")
```

I adjusted the [repository rules](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets) to require a PR, an up-to-date branch and both jobs passing before merging into `main`. I also blocked branch deletion and force pushes.

Since I'm the only one maintaining the blog, I set the required approval count to zero. I go over the changes myself and decide whether to merge. If a test fails, I fix it on the same branch, push again and the tests run again.

And the deployment part, the CD? Netlify handles that. Here's how a post gets from my machine to your screen.

```mermaid
---
config:
  htmlLabels: false
  fontFamily: Arial, sans-serif
  flowchart:
    rankSpacing: 28
    nodeSpacing: 20
    padding: 18
---
flowchart TD
  A["Post on my branch"] --> B["PR into main"]
  B --> C["Run Tests · 23 tests"]
  C --> D["Build and Validate Site"]
  D --> E["Branch up to date, CI green"]
  E --> F["I review and merge"]
  F --> G["Push to main"]
  G --> H["CI runs again"]
  G --> I["Netlify deploys"]
  I --> J["IndexNow notification"]
```

Notice how things happen in parallel after the merge. The checks on the PR are what catch errors before the code reaches `main`. As soon as `main` changes, Netlify can start its own build.

It only takes a few lines in [netlify.toml](https://github.com/on-m7/my_blog/blob/main/netlify.toml).

```toml
[build]
  publish = "public"

[context.production]
  command = "HUGO_BASEURL=https://m7.blog.br/ bash iniciar.sh build"
```

## How do I publish a new post?

After all that work, the part I'll repeat every time I want to publish something is pretty simple. I'll use this post as an example.

```bash
git switch main
git pull --ff-only
git switch -c post/how-i-built-my-blog
mkdir -p content/posts/how-i-built-my-blog
```

In that folder I create `index.md` for Portuguese and `index.en.md` for English. At the top of each file I add some information about the post. Hugo calls this [front matter](https://gohugo.io/content-management/front-matter/). Here's the English version.

```yaml
---
title: "How I Built My Blog"
description: "I spent R$76 on a domain and had my blog online in two days. Here's how I did it, from the first Markdown file to deploying on Netlify."
date: 2026-12-31T00:00:00-03:00
draft: true
formato: article
tags: ["Hugo", "Python", "GitHub Actions", "Netlify", "DevOps"]
---
```

After the last three hyphens, I just start writing.

I run `bash iniciar.sh serve` to read the post over. When I'm happy with it, I change `draft: true` to `draft: false` and check the publication date. That puts the post in the indexes as long as the publication date has arrived.

I stop the server with `Ctrl+C` and run the tests and build locally. I use Node.js 24 for the IndexNow tests.

```bash
source .venv/bin/activate
python -m unittest discover -s tests -v
node --test tests/indexnow.test.js
bash iniciar.sh build
```

That last command updates the indexes and runs `hugo --minify --cleanDestinationDir`. The site is ready to go in the `public/` folder. So what do I push to GitHub?

```bash
git add content/posts/how-i-built-my-blog/index.md content/posts/how-i-built-my-blog/index.en.md
git commit -m "Publish How I Built My Blog"
git push -u origin post/how-i-built-my-blog
```

Just the files I wrote. Netlify generates the `public/` folder on its end. Then I open the PR, check the tests, merge and that's it.

## How will people find my blog?

Once I had all that working, I started looking into how to get my blog to show up on Google. That's when I learned a bit more about two things I'd heard of but never really looked into, even after years of deploying websites. One was indexing and the other was SEO.

In a nutshell, a search engine discovers a page's URL, visits the page and analyzes its content. Once it stores information about the page in its search index, the page can appear in search results. That's indexing.

[SEO](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) (*Search Engine Optimization*) is a set of practices that help search engines understand your content and make your site more visible in searches. Whether you rank first is a whole other story.

Here's what I set up for the blog.

| Resource | What it does |
| --- | --- |
| [robots.txt](https://m7.blog.br/robots.txt) | Tells crawlers what they can crawl and where to find the sitemap. |
| [sitemap.xml](https://m7.blog.br/sitemap.xml) | Points to the blog's two sitemaps, one per language. |
| [Google Search Console](https://search.google.com/search-console/) | I use it to submit the sitemap, inspect URLs and monitor the blog on Google. |
| [Bing Webmaster Tools](https://www.bing.com/webmasters/) | I do the same for Bing here. |
| [IndexNow](https://www.indexnow.org/documentation) | Notifies participating search engines when a page is added, updated or removed. |
| Meta description | The short summary I write in the `description` field that a search engine might display in the results. |
| Readable URLs | You can get a sense of what's on the page from its address, like `/en/about/`. |

One question I had was whether I'd have to submit a new sitemap to Google on every deploy. Imagine doing that every time I wrote a post! Hugo regenerates both the HTML and the sitemap, but the sitemap's URL stays the same. I submitted that URL once to Google and Bing.

Remember those three JavaScript tests? They're for the [IndexNow plugin](https://github.com/on-m7/my_blog/blob/main/plugins/netlify-plugin-indexnow/index.js) that runs on Netlify. How does it know what changed if Hugo rebuilds the entire site?

It reads the pages listed in the sitemaps and calculates a *hash*, a kind of fingerprint of each page's main content. It saves those fingerprints in [indexnow.json](https://m7.blog.br/indexnow.json) and compares them with the version that's live. That tells it which URLs were added, changed or removed. Once the production deploy succeeds, the plugin notifies participating search engines about those URLs.

Here's what I saw in the Netlify log the first time it ran.

```text
[IndexNow] URLs alteradas: 18
[IndexNow] HTTP 202 URLs enviadas: 18
```

That `202` had me wondering. The API had received the URLs and was still validating the key. Knowing the search engine got 18 URLs is one thing. Knowing how many of them actually show up in search results is another.

## How I got into indexing...

I started looking into indexing because I wanted the search box on my blog to use DuckDuckGo, just like Akita's. He explains the switch in [this commit](https://github.com/akitaonrails/akitaonrails.github.io/commit/69f58a39b40ce5751ce5660ab4fac1d3374f3ea7). On his blog, Hextra's built-in search, FlexSearch, was already sending about 14 MB of index data to the browser and lagging when people started typing.

Since Akita had already figured that out, I went straight to DuckDuckGo to avoid the same problem.

Give it a try. If you type `Hugo` in the blog's search box, here's what I send to [DuckDuckGo](https://duckduckgo.com/?q=site%3Am7.blog.br%20Hugo).

```text
site:m7.blog.br Hugo
```

The `site:` operator limits the search to my domain. DuckDuckGo uses [several sources, including Bing](https://duckduckgo.com/duckduckgo-help-pages/results/sources/), and that's where indexing comes in. I can publish a post and you can open it from a direct link, but if you search for its title here on the blog, you might not find it right away.

## What if the community wants to get in touch?

If anyone reads a post and wants to talk about it, I'd love to hear from them. That's why I added [Disqus](https://disqus.com/), a comment management platform. I integrated it with JavaScript, so the comments and the comment box show up automatically at the end of each post.

I was considering [Giscus](https://giscus.app/), which does much the same thing, buuut it uses GitHub Discussions. Since not everyone has a GitHub account, I went with Disqus.

Disqus allows [guest comments](https://help.disqus.com/en/articles/1717211-guest-commenting). With that option enabled, you can leave a comment without creating an account. In that case, I have to approve it before it shows up. That's one less barrier to joining the conversation, and the fewer barriers, the better.

And ta-da, here's the blog! I took my time, got it online in two days, and this is my very first post.

Writing this was fun. I like talking and writing about things. I think this will be a good way to organize my thoughts, get a better grasp of the concepts and what I've done, and explain what I know in my own words.

Hope you enjoyed it. See you in the next post, hahaha!
