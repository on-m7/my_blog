import os
import json
from unittest.mock import patch
import tempfile
import unittest
from pathlib import Path
from xml.etree import ElementTree

from blog import ROOT, demo_site, generate, hugo, indexes, load_views


class BlogTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(cls.tmp.cleanup)
        cls.root = Path(cls.tmp.name)
        demo_site(cls.root)
        for name, extra in [("draft", "draft: true"), ("later", "publishDate: 2099-01-01"),
                            ("expired", "expiryDate: 2021-10-10")]:
            folder = cls.root / "content" / "posts" / name
            folder.mkdir()
            (folder / "index.md").write_text(f"---\ntitle: Test\ndate: 2020-01-01\n{extra}\n---\n")
        (cls.root / "content/off-topic/cvt/index.en.md").unlink()
        sample = cls.root / "content/posts/lab-cka/index.md"
        with sample.open("a") as f:
            f.write('\n{{< youtube id="0RKpf3rK57I" >}}\n')
        cls.data = generate(cls.root, ROOT / "examples/views.json")
        with patch.dict(os.environ, {"CI": "false"}):
            hugo("--quiet", root=cls.root)
        cls.out = cls.root / "public"

    def test_dates_and_visibility(self):
        self.assertEqual(self.data["pt"]["recent"], ["/posts/lab-cka", "/posts/ebpf",
                                                     "/posts/dns", "/posts/sort", "/posts/rabbitmq",
                                                     "/posts/git", "/off-topic/cvt", "/off-topic/writing"])
        self.assertEqual([g["month"] for g in self.data["pt"]["archive"]], ["2026-12","2026-11"])
        for name in ("draft", "later", "expired"):
            self.assertFalse((self.out / "posts" / name / "index.html").exists())

    def test_languages(self):
        self.assertEqual(self.data["en"]["off"], ["/off-topic/writing"])
        self.assertEqual(self.data["pt"]["off"], ["/off-topic/cvt", "/off-topic/writing"])
        text = (self.out/"en/index.html").read_text()
        self.assertIn('href="/en/posts/ebpf/"', text)
        self.assertNotIn("Fluence",text)
        self.assertNotIn("/off-topic/cvt/",text)
        self.assertIn("Novembro 2026", (self.out/"archive/index.html").read_text())

    def test_carousel(self):
        self.assertEqual(self.data["pt"]["top"], ["/posts/lab-cka", "/posts/ebpf", "/posts/dns"])
        self.assertEqual((self.out/"index.html").read_text().count('class="feature slide"'), 3)
        self.assertEqual(self.data["en"]["top"][-1], "/posts/dns")

    def test_feed(self):
        rss = ElementTree.parse(self.out/"index.xml")
        self.assertEqual(len(rss.findall("channel/item")), 8)
        off = ElementTree.parse(self.out/"off-topic/index.xml")
        self.assertEqual(len(off.findall("channel/item")), 2)

    def test_article(self):
        page = (self.out/"posts/lab-cka/index.html").read_text()
        self.assertIn('youtube.com/embed/0RKpf3rK57I', page)
        self.assertNotIn('disqus.com/embed.js', page)
        self.assertNotIn('disqus.com/count.js', (self.out / "index.html").read_text())
        self.assertIn('data-preview="true"', page)
        self.assertIn('hextra-code-block', page)
        self.assertIn('<title>Como montei meu laboratório de Kubernetes - m7.blog.br</title>', page)
        self.assertIn('<meta name="author" content="Mateus Sena">', page)
        self.assertIn('<meta property="og:site_name" content="m7">', page)

    def test_brand_identity(self):
        home = (self.out/"index.html").read_text()
        self.assertIn('<title>m7.blog.br</title>', home)
        self.assertIn('href="/favicon.svg"', home)
        manifest = json.loads((self.out / "site.webmanifest").read_text())
        self.assertEqual(manifest["name"], "Blog m7")
        for name in ("favicon.svg", "favicon.ico", "favicon-96x96.png", "apple-touch-icon.png",
                     "site.webmanifest"):
            self.assertIn(f'href="/{name}"', home)
            self.assertEqual((self.out / name).read_bytes(), (ROOT / "static" / name).read_bytes())
        for icon in manifest["icons"]:
            name = icon["src"].lstrip("/")
            self.assertEqual((self.out / name).read_bytes(), (ROOT / "static" / name).read_bytes())
        rss = ElementTree.parse(self.out/"index.xml")
        self.assertEqual(rss.findtext("channel/title"), "Blog m7")
        self.assertEqual(rss.find("channel/item").findtext("{http://purl.org/dc/elements/1.1/}creator"),
                         "Mateus Sena")

    def test_reference_layout(self):
        html = (self.out/"index.html").read_text()
        for item in ('id="side"', 'class="primary"', 'id="pals"', 'id="mode"',
                     'id="search"', 'data-layout="grid"', 'class="sliderControls"',
                     'class="art"', 'class="meta"', 'id="search-dialog"', 'class="tags"',
                     'eBPF<small>1', 'Kubernetes<small>2', 'Linux<small>2',
                     'Da criação das máquinas virtuais ao primeiro Pod'):
            self.assertIn(item, html)
        self.assertEqual(html.count('data-pal="'), 12)
        self.assertNotIn('/posts/lab-cka/',html.split('id="items"')[1])
        self.assertIn('circle r="39"', html)
        self.assertNotIn('hextra-nav-container',html)

    def test_palette_choices(self):
        slugs = "grafite azul salvia areia lavanda terracota bordo petroleo papel oliva indigo nevoa".split()
        css = (ROOT / "assets/css/custom.css").read_text()
        for prefix, names in (("", ["Papel", "Oliva", "Índigo", "Névoa"]),
                              ("en/", ["Paper", "Olive", "Indigo", "Mist"])):
            home = (self.out / prefix / "index.html").read_text()
            for i, slug in enumerate(slugs):
                self.assertIn(f'data-pal="{i}" data-slug="{slug}"', home)
            for i, name in enumerate(names, 8):
                self.assertIn(f'<i></i>{name}<svg', home)
                self.assertIn(f'[data-m="light"][data-p="{i}"]', css)

    def test_filters(self):
        for section, count in {'notes':2, 'labs':3, 'off-topic':2,
                               'tags/linux':2, 'tags/ebpf':1, 'en/notes':2}.items():
            html = (self.out/section/'index.html').read_text()
            self.assertEqual(html.count('class="post"'),count,section)
            rss = ElementTree.parse(self.out/section/'index.xml')
            self.assertEqual(len(rss.findall('channel/item')),count,section)

    def test_search(self):
        for lang in ("", "en"):
            home = (self.out/lang/"index.html").read_text()
            self.assertIn('action="https://duckduckgo.com/"', home)
            self.assertNotIn('data-index=', home)
        self.assertFalse(list(self.out.glob("search-*.json")))
        self.assertIn("site:m7.blog.br ", next((self.out/"js").glob("blog.*.js")).read_text())

    def test_settings(self):
        home = (self.out/"about/index.html").read_text()
        self.assertIn("<title>Sobre - m7.blog.br</title>", home)
        self.assertIn('role="switch"', home)
        self.assertIn('id="languages"', home)
        self.assertIn('href="/en/about/" hreflang="en-US"', home)
        cvt = (self.out/"off-topic/cvt/index.html").read_text()
        self.assertIn('href="/en/" hreflang="en-US"', cvt)
        self.assertIn('Sem tradução', cvt)

    def test_english_paths(self):
        for language, prefix in (("pt", ""), ("en", "en/")):
            sitemap = ElementTree.parse(self.out / language / "sitemap.xml")
            urls = {loc.text for loc in sitemap.findall(".//{*}loc")}
            home = (self.out / prefix / "index.html").read_text()
            self.assertIn('href="https://www.linkedin.com/in/mateus-sena-almeida/"', home)
            for path in ("about", "labs", "archive", "notes", "off-topic/writing",
                         "tags/networking", "tags/study"):
                url = f"/{prefix}{path}/"
                self.assertIn("https://m7.blog.br" + url, urls)
                self.assertTrue((self.out / prefix / path / "index.html").is_file())
                if path in ("about", "labs", "archive", "notes"):
                    self.assertIn(f'href="{url}"', home)
            for old in ("sobre", "laboratorios", "arquivo", "notas"):
                self.assertFalse((self.out / prefix / old / "index.html").exists())
        self.assertIn("Redes<small>", (self.out / "index.html").read_text())

    def test_back_to_top(self):
        for file in self.out.rglob("*.html"):
            html = file.read_text()
            if '<footer>' not in html:
                continue
            label = "Back to top" if file.relative_to(self.out).parts[0] == "en" else "Voltar ao topo"
            self.assertEqual(html.count('id="top"'), 1, file)
            button = html.split('id="top"', 1)[1].split('</button>', 1)[0]
            self.assertIn('aria-hidden="true"', button, file)
            self.assertIn(label, button, file)

    def test_blog_policies(self):
        for lang, prefix, alt in (("pt", "", "en/"), ("en", "en/", "")):
            folder = self.out / prefix
            path = f"/{prefix}policies/"
            page = (folder / "policies/index.html").read_text()
            self.assertIn('class="label site-title">Blog m7</div>', page)
            self.assertIn(f'href="/{alt}policies/" hreflang=', page)
            for anchor in ("comments", "terms", "copyright"):
                self.assertIn(f'<h2 id="{anchor}">', page)
            self.assertNotIn('id="discussion"', page)
            self.assertNotIn("disqus.com/", page)
            self.assertIn(f'href="{path}"', (folder / "index.html").read_text())
            post = (folder / "posts/ebpf/index.html").read_text()
            self.assertIn(f'href="{path}#comments"', post)
            sitemap = ElementTree.parse(self.out / lang / "sitemap.xml")
            self.assertIn("https://m7.blog.br" + path,
                          {loc.text for loc in sitemap.findall(".//{*}loc")})
            self.assertNotIn(path, (folder / "index.xml").read_text())

    def test_path_redirects(self):
        rules = {src: (dst, code) for src, dst, code in
                 (line.split() for line in (ROOT / "static/_redirects").read_text().splitlines()
                  if line.strip() and not line.startswith("#"))}
        for prefix in ("/", "/en/"):
            for old, new in [("sobre", "about"), ("arquivo", "archive"),
                             ("laboratorios", "labs"), ("notas", "notes")]:
                for suffix in (["/"] if old == "sobre" else ["/", "/index.xml"]):
                    target = prefix + new + suffix
                    self.assertEqual(rules[prefix + old + suffix], (target, "301"))
                    dest = target.lstrip("/") + ("index.html" if suffix == "/" else "")
                    self.assertTrue((self.out / dest).is_file())

    def test_comment_providers(self):
        with tempfile.TemporaryDirectory() as work:
            root = Path(work)
            demo_site(root)
            (root/"data/demo.json").unlink()
            config = root/"hugo.yaml"
            initial = config.read_text()
            generate(root)
            post = root/"public/posts/ebpf/index.html"
            def render(settings):
                config.write_text(settings)
                hugo("--quiet", "--baseURL", "https://m7.blog.br/", root=root)
                return post.read_text()
            home = root / "public/index.html"
            disabled = initial.replace('disqusShortname: "m7blog"', 'disqusShortname: ""')
            self.assertNotIn('id="comments"', render(disabled))
            self.assertNotIn('disqus.com/count.js', home.read_text())
            disqus = render(initial)
            self.assertIn('https://m7blog.disqus.com/embed.js', disqus)
            self.assertIn('data-url="https://m7.blog.br/posts/ebpf/"', disqus)
            for html in (disqus, (root / "public/en/posts/ebpf/index.html").read_text()):
                self.assertIn('<div id="discussion">', html)
                self.assertEqual(html.count('id="disqus_thread"'), 1)
                self.assertNotIn('aria-controls="discussion"', html)
                self.assertEqual(html.count('https://m7blog.disqus.com/embed.js'), 1)
            self.assertNotIn('disqus.com/count.js', disqus)
            self.assertEqual(home.read_text().count('https://m7blog.disqus.com/count.js'), 1)
            self.assertIn('data-disqus-identifier="/posts/ebpf/"', home.read_text())
            self.assertIn('data-disqus-identifier="/posts/git/"', home.read_text())
            self.assertIn('data-disqus-identifier="/en/posts/ebpf/"', (root / "public/en/index.html").read_text())
            self.assertNotIn('disqus.com/', (root / "public/about/index.html").read_text())
            hugo("--quiet", "--baseURL", "https://preview.example.org/", root=root)
            self.assertNotIn("disqus.com/", home.read_text() + post.read_text())
            self.assertIn('data-identifier="/posts/ebpf/"', disqus)
            self.assertNotIn('data-repo=', disqus)
            settings = initial.replace('commentProvider: disqus', 'commentProvider: giscus')
            self.assertNotIn('id="comments"', render(settings))
            settings = settings.replace('repoID: ""','repoID: sample').replace('categoryID: ""','categoryID: test')
            giscus = render(settings)
            self.assertIn('data-repo-id="sample"', giscus)
            self.assertIn('data-category-id="test"', giscus)
            self.assertNotIn('data-disqus=', giscus)
            self.assertNotIn('disqus.com/', home.read_text())
            md = root/"content/posts/ebpf/index.md"
            md.write_text(md.read_text().replace("---", "---\ncomments: false", 1))
            self.assertNotIn('id="comments"', render(settings))

            self.assertNotIn('id="comments"', render(initial))
            self.assertNotIn('data-disqus-identifier="/posts/ebpf/"', home.read_text())

    def test_empty_blog_layout(self):
        with tempfile.TemporaryDirectory() as work:
            import shutil
            src = Path(work)
            for folder in ("themes","content","assets","layouts"):
                shutil.copytree(ROOT / folder,src / folder)
            for folder in ("posts","off-topic"):
                for item in (src / "content" / folder).iterdir():
                    if item.is_dir():
                        shutil.rmtree(item)
            shutil.copy2(ROOT/"hugo.yaml",src/"hugo.yaml")
            generate(src)
            hugo("--quiet",root=src)
            home = (src / "public/index.html").read_text()
            for part in ('class="feature intro"', 'Nenhum artigo publicado', 'id="side"',
                         'class="primary"', 'class="art"'):
                self.assertIn(part,home)
            self.assertNotIn("disqus.com/", home)
            self.assertNotIn("Artigo de exemplo",home)
            self.assertNotIn("Como montei meu laboratório",home)

    def test_reject_counts(self):
        p = self.root/"bad.json"
        for invalid in (-1, True, 0.4, "123"):
            p.write_text(json.dumps({"cvt":invalid}))
            with self.assertRaises(ValueError):
                load_views(p)

    def test_timezone_fallback_and_ties(self):
        rows = [dict(title="A",section="posts",kind="page",path=f"content/posts/{key}/index.md",
                     date=f"2026-03-01T0{hour}:00:00Z") for key,hour in (("a",1),("c",2),("b",2))]
        result = indexes(rows, {})["pt"]
        self.assertEqual(result["top"], ["/posts/b","/posts/c","/posts/a"])
        self.assertEqual(result["archive"][0]["month"], "2026-02")
        with self.assertRaises(ValueError):
            indexes(rows + rows, {})

    def test_empty(self):
        self.assertEqual(indexes([], {})["pt"]["top"], [])


if __name__ == "__main__":
    unittest.main()
