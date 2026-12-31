---
title: "Como eu criei meu blog"
description: "Gastei R$ 76 com o domínio e, em dois diazinhos, coloquei o blog no ar. Vou mostrar como fiz, do primeiro Markdown até o deploy na Netlify."
date: 2026-12-31T00:00:00-03:00
draft: false
formato: article
tags: ["Hugo", "Python", "GitHub Actions", "Netlify", "DevOps"]
---

Bom, para começar, eu tinha um interesse pessoal em criar algo que, ao mesmo tempo, servisse para guardar minhas anotações pessoais e demonstrasse meu conhecimento em certos assuntos, minha evolução como ser humano e meus novos aprendizados em diversas áreas.

No entanto, com tantas coisas na vida pessoal e profissional, eu nunca parei para pensar realmente nisso. Até que, navegando na internet, vi que o Fábio Akita tinha atualizado o próprio blog e escrito sobre a trajetória dele ao longo desses anos em [Meu Novo Blog - Como Eu Fiz](https://akitaonrails.com/2025/09/10/meu-novo-blog-como-eu-fiz/).

Lendo o artigo, percebi que, com algumas ferramentas, ficou bem mais simples criar o próprio blog. Então pensei, “talvez seja esse o momento de criar o meu”.

Parafraseando Isaac Newton, “se vi mais longe, foi por estar sobre os ombros de gigantes”.

Então, seguindo a ideia dele, tcharam... criei o meu próprio blog. Lendo o artigo do Akita, reparei como era difícil antigamente criar e manter portais, mas hoje em dia é facinho, coisa simples.

## Começando pelo começo

Um dos requisitos era o baixo custo de manutenção, em termos de tempo mesmo. Queria pouca dor de cabeça e velocidade na criação. Lendo o artigo do Akita, reparei que a forma como ele montou o novo blog dele tinha tudo isso e ainda um plus, o baixo custo financeiro.

No total, só gastei mesmo **R$ 76** com a compra de um domínio, que eu não tinha. Fora isso, o restante foi até que moleza.

Pra quem já quer saber o que eu usei e pra quê, fiz um mapinha.

| O que eu precisava fazer | O que eu usei |
| --- | --- |
| Escrever e organizar os artigos | [Markdown](https://www.markdownguide.org/basic-syntax/) e [Python](https://www.python.org/) |
| Gerar as páginas e personalizar o visual | [Hugo](https://gohugo.io/) e [Hextra](https://imfing.github.io/hextra/) |
| Versionar o código e rodar os testes | [Git](https://git-scm.com/), [GitHub](https://github.com/on-m7/my_blog) e [GitHub Actions](https://docs.github.com/pt/actions) |
| Gerenciar o DNS e guardar as imagens | [Cloudflare DNS](https://developers.cloudflare.com/dns/) e [R2](https://developers.cloudflare.com/r2/) |
| Fazer o deploy e hospedar o blog | [Netlify](https://www.netlify.com/) |
| Pesquisar no blog e trocar ideia nos artigos | [DuckDuckGo](https://duckduckgo.com/) e [Disqus](https://disqus.com/) |

## Seguindo o Akita

Seguindo as instruções do Mestre Akita, escolhi o [Hugo](https://gohugo.io/), um gerador de sites estáticos, open source. Basicamente, eu escrevo o artigo em Markdown, o Hugo pega o que escrevi, aplica o template e gera a página que você tá lendo agora. Escolhi o [Hextra](https://imfing.github.io/hextra/) como tema e fui deixando ele do meu jeito.

Para subir o blog localmente, uso o Ubuntu no WSL. Na raiz do [repositório do blog](https://github.com/on-m7/my_blog) tem um script em Bash chamado [`iniciar.sh`](https://github.com/on-m7/my_blog/blob/main/iniciar.sh). Ele já vem junto quando você clona o projeto.

Com o Git, o Python 3.12 e o módulo `venv` instalados, é só rodar esses três comandos.

```bash
git clone https://github.com/on-m7/my_blog.git
cd my_blog
bash iniciar.sh serve
```

Na primeira execução, o `iniciar.sh` cria o ambiente virtual do Python e instala o Hugo Extended. Com o argumento `serve`, ele chama o [`blog.py`](https://github.com/on-m7/my_blog/blob/main/blog.py), que gera os índices e sobe o servidor local. Aí é só abrir [localhost:1313](http://localhost:1313/).

Por baixo dos panos, o comando do Hugo é esse aqui. Se o servidor já estiver rodando, não precisa executar de novo.

```bash
source .venv/bin/activate
hugo server --disableFastRender --bind 127.0.0.1 --port 1313 --buildDrafts
```

O `--buildDrafts` me permite visualizar os rascunhos pelo endereço de cada artigo, como [localhost:1313/posts/how-i-built-my-blog/](http://localhost:1313/posts/how-i-built-my-blog/).

## E onde entra o Python?

Para organizar o conteúdo, escolhi o Python porque tenho mais familiaridade com ele. Uso todo dia, então era a ferramenta mais fácil ao meu alcance.

Com ele, organizo os artigos por idioma (PT-BR e EN) e data de publicação, gero o [arquivo](https://m7.blog.br/archive/) por mês e ano e separo as seções. Também valido o título, a data e a estrutura das pastas e confiro se tem algum ID duplicado no mesmo idioma, pra não chegar tudo zoado em produção.

O script gera o `data/indices.json`, que também alimenta o carrossel da página inicial com até três artigos. Com os dados de acesso no `views.json`, entram os mais acessados. Sem eles, entram os mais recentes.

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
  A["Artigos em Markdown"] --> B["Hugo lista os publicados"]
  B --> C["Python organiza e valida"]
  C --> D["data/indices.json"]
  D --> E["Hugo + Hextra"]
  A --> E
  E --> F["Páginas, RSS e sitemap"]
  F --> G["Netlify · m7.blog.br"]
  G --> H["Navegador do leitor"]
  I["Imagens no R2"] --> H
```

## Domínio, imagens e hospedagem

Depois de configurar o Hugo e definir como ia funcionar a publicação, precisava decidir quem ia gerenciar o DNS do meu domínio e onde eu ia hospedar o site e as imagens que eventualmente fosse utilizar.

A escolha do DNS foi fácil e configurar também foi tranquilo. Já fiz isso dezenas de vezes nas empresas onde trabalhei. Escolhi a Cloudflare mesmo, pela confiança no serviço.

O armazenamento de objetos deles também me chamou a atenção. Gostei do R2. Posso usar o armazenamento Standard sem pagar nada enquanto ficar dentro da [franquia mensal de armazenamento e operações](https://developers.cloudflare.com/r2/pricing/).

Configurei o domínio `images.m7.blog.br` pra servir as imagens. Por enquanto, vou fazer o upload manualmente mesmo. Quando alguém abre um artigo e a imagem já tá no [cache da Cloudflare](https://developers.cloudflare.com/r2/buckets/public-buckets/#caching), ela pode ser entregue sem precisar buscar o arquivo de novo no R2. Isso ajuda a economizar requisições. Só stonks kkkk.

Após isso, precisava decidir onde eu iria hospedar meu blogzinho. Foi aí que a leitura do artigo do Akita, [Meu Novo Blog - Como Eu Fiz](https://akitaonrails.com/2025/09/10/meu-novo-blog-como-eu-fiz/), ajudou. Eu estava pensando em colocá-lo no [GitHub Pages](https://pages.github.com/), mas o Akita comentou que testou a [Netlify](https://www.netlify.com/) e gostou, então decidi testar para ver como é que funcionava.

E então, me surpreendi. É bem facinho configurar e subir seu site. A Netlify é um dos PaaS mais fáceis com que já mexi.

Conectei o repositório do GitHub, defini a branch de produção, o comando de build e a pasta que ela tinha que publicar. Rapidinho.

Quando subi o blog, o [plano gratuito](https://www.netlify.com/pricing/) oferecia 300 créditos mensais. Pra ter uma ideia de [como a Netlify faz a conta](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/), cada deploy em produção consome 15 créditos, 1 GB de transferência consome 20 e 10 mil requisições HTTP consomem 2.

Então, se eu publicar um artigo por semana, num mês com quatro publicações, lá se vão 60 créditos só de deploy. Se no mês inteiro o blog transferir 1 GB e receber 10 mil requisições, são mais 22. Nesse exemplo, deu **82 dos 300 créditos**.

## Agora falta o CI/CD

Agora, com o código, a plataforma e o domínio configurados, faltava o CI/CD.

Como uso mais o GitHub, juntei o útil ao agradável e utilizei o GitHub Actions mesmo para a integração contínua.

Antes, montei os testes automatizados pra rodar localmente. São 20 testes unitários e de integração em Python e mais 3 em JavaScript, que rodam com o [Node.js](https://nodejs.org/) e validam o plugin do IndexNow. Já já explico pra que serve.

O workflow roda em três situações.

- Quando abro ou atualizo um pull request (PR) pra `main`.
- Quando acontece um push na `main`, inclusive depois do merge.
- Quando eu mando executar manualmente pelo GitHub Actions.

Dividi em dois jobs. O primeiro, **Run Tests**, roda os 23 testes. Se passar, o **Build and Validate Site** monta o blog com o Hugo e confere as páginas iniciais, os feeds RSS, os índices de busca, os artigos e as tags nos dois idiomas.

Pra quem quiser dar uma olhada, esse é o YAML completo que usei.

```yaml {filename=".github/workflows/ci.yml" fold="Ver o workflow completo do GitHub Actions"}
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

Fiz alguns ajustes nas [regras do repositório](https://docs.github.com/pt/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets) para exigir um PR, a branch atualizada e os dois jobs passando antes do merge na `main`. Também bloqueei a exclusão da branch e o force push.

Como só eu mantenho o blog, deixei o número de aprovações obrigatórias em zero. Eu mesmo confiro as alterações e decido se faço o merge. Se algum teste falhar, corrijo na mesma branch, faço outro push e os testes rodam de novo.

E a parte do deploy, o CD? Essa ficou com a própria Netlify. O caminho de um artigo até chegar aqui é esse.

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
  A["Artigo na minha branch"] --> B["PR para a main"]
  B --> C["Run Tests · 23 testes"]
  C --> D["Build and Validate Site"]
  D --> E["Branch atualizada e CI verde"]
  E --> F["Reviso e faço o merge"]
  F --> G["Push na main"]
  G --> H["Novo CI"]
  G --> I["Deploy na Netlify"]
  I --> J["Aviso via IndexNow"]
```

Repare que, depois do merge, as coisas acontecem em paralelo. Quem barra o código com erro antes de chegar à `main` são as verificações do PR. Assim que a `main` muda, a Netlify já pode começar o build dela.

No [netlify.toml](https://github.com/on-m7/my_blog/blob/main/netlify.toml), o trecho que faz isso é bem pequeno.

```toml
[build]
  publish = "public"

[context.production]
  command = "HUGO_BASEURL=https://m7.blog.br/ bash iniciar.sh build"
```

## E pra publicar um artigo novo?

Depois desse trabalho todo, a parte que vou repetir toda vez que quiser publicar alguma coisa ficou bem simples. Vou usar este artigo aqui como exemplo.

```bash
git switch main
git pull --ff-only
git switch -c post/how-i-built-my-blog
mkdir -p content/posts/how-i-built-my-blog
```

Dentro dessa pasta, crio o `index.md`. No começo do arquivo, coloco um cabeçalho com as informações do artigo. O Hugo chama isso de [front matter](https://gohugo.io/content-management/front-matter/).

```yaml
---
title: "Como eu criei meu blog"
description: "Gastei R$ 76 com o domínio e, em dois diazinhos, coloquei o blog no ar. Vou mostrar como fiz, do primeiro Markdown até o deploy na Netlify."
date: 2026-12-31T00:00:00-03:00
draft: true
formato: article
tags: ["Hugo", "Python", "GitHub Actions", "Netlify", "DevOps"]
---
```

Depois dos três últimos hifens, é só escrever.

Uso o `bash iniciar.sh serve` pra reler o texto. Quando estiver tudo certinho, troco `draft: true` por `draft: false` e confiro a data de publicação. É nessa hora que o artigo passa a entrar nos índices, desde que a data já tenha chegado.

Paro o servidor com `Ctrl+C` e rodo os testes e o build local. Pra rodar os testes do IndexNow, uso o Node.js 24.

```bash
source .venv/bin/activate
python -m unittest discover -s tests -v
node --test tests/indexnow.test.js
bash iniciar.sh build
```

Esse último comando atualiza os índices e roda `hugo --minify --cleanDestinationDir`. A pasta `public/` fica com o site prontinho. E o que eu mando pro GitHub?

```bash
git add content/posts/how-i-built-my-blog/index.md
git commit -m "Publica o artigo Como eu criei meu blog"
git push -u origin post/how-i-built-my-blog
```

Só o arquivo que escrevi. A pasta `public/` a própria Netlify gera lá. Aí abro o PR, confiro os testes, faço o merge e pronto.

## E como é que o pessoal vai achar meu blog?

Depois disso tudo, fui pesquisar como fazia pra deixar meu blog pesquisável no Google. E aí fui aprender um pouco mais sobre duas coisas que eu já sabia que existiam, mas, mesmo subindo sites há anos, nunca tinha parado pra entender direito. Uma é a indexação e a outra é o SEO.

Resumidamente, o buscador descobre o endereço de uma página, acessa essa página e analisa o conteúdo. Quando ele guarda as informações dela no índice de pesquisa, ela pode aparecer nos resultados. Essa parte de entrar pro índice é a tal da **indexação**.

Já o [SEO](https://developers.google.com/search/docs/fundamentals/seo-starter-guide?hl=pt-br) (*Search Engine Optimization*) é um conjunto de práticas pra ajudar os buscadores a entenderem o conteúdo e melhorar a visibilidade do site nas pesquisas. Se vai aparecer em primeiro lugar, aí já são outros quinhentos.

Fiz umas coisinhas aqui no blog pra ajudar nesse processo.

| Recurso | Pra que serve |
| --- | --- |
| [robots.txt](https://m7.blog.br/robots.txt) | Orienta os robôs sobre o que podem rastrear e indica onde tá o sitemap. |
| [sitemap.xml](https://m7.blog.br/sitemap.xml) | Aponta pros dois sitemaps do blog, um por idioma. |
| [Google Search Console](https://search.google.com/search-console/) | Uso pra enviar o sitemap, inspecionar uma URL e acompanhar o blog no Google. |
| [Bing Webmaster Tools](https://www.bing.com/webmasters/) | Faço o mesmo acompanhamento no Bing. |
| [IndexNow](https://www.indexnow.org/documentation) | Avisa os buscadores compatíveis quando uma página é criada, alterada ou removida. |
| Meta description | É aquele resuminho que escrevo no campo `description` e que o buscador pode mostrar no resultado. |
| URLs amigáveis | Dá pra ter uma ideia do que tem na página só de ler o endereço, como em `/about/`. |

Uma dúvida que eu mesmo tive foi se ia precisar mandar um sitemap novo pro Google a cada deploy. Imagina ter que fazer isso toda vez que eu escrevesse um artigo. O HTML é gerado de novo, o sitemap também, mas o endereço dele continua o mesmo. Cadastrei esse endereço uma vez no Google e no Bing.

Lembra dos três testes em JavaScript? São do [plugin do IndexNow](https://github.com/on-m7/my_blog/blob/main/plugins/netlify-plugin-indexnow/index.js) que roda na Netlify. Como ele sabe o que mudou se o Hugo gera o site todo de novo?

Ele lê as páginas que estão nos sitemaps e calcula um *hash*, uma espécie de impressão digital do conteúdo principal de cada página. Guarda isso no [indexnow.json](https://m7.blog.br/indexnow.json) e compara com a versão que tá no ar. Assim dá pra saber quais endereços entraram, mudaram ou sumiram. Se o deploy de produção der certo, ele avisa os buscadores compatíveis sobre esses endereços.

Inclusive, no primeiro envio apareceu isso aqui no log da Netlify.

```text
[IndexNow] URLs alteradas: 18
[IndexNow] HTTP 202 URLs enviadas: 18
```

Esse `202` me deixou com uma pulga atrás da orelha. A API recebeu as URLs e a validação da chave ainda estava pendente. Dizer que o buscador recebeu 18 endereços é uma coisa. Saber quantos deles já aparecem na pesquisa é outra.

## Como cheguei no Indexador...

Fui atrás dessa parte de indexação porque queria que a pesquisa aqui do blog utilizasse o DuckDuckGo, assim como a do Akita. Ele mesmo explica o motivo da troca [neste commit](https://github.com/akitaonrails/akitaonrails.github.io/commit/69f58a39b40ce5751ce5660ab4fac1d3374f3ea7). No blog dele, a busca do tema Hextra, o FlexSearch, já mandava uns 14 MB de índice pro navegador e ainda dava uma travada quando o pessoal começava a digitar.

Como o Akita já tinha mostrado o caminho das pedras, fui direto no DuckDuckGo para evitar esse problema.

Faz o teste. Se você digitar `Hugo` na busca aqui do blog, o que eu mando pro [DuckDuckGo](https://duckduckgo.com/?q=site%3Am7.blog.br%20Hugo) é isso aqui.

```text
site:m7.blog.br Hugo
```

Esse `site:` limita a pesquisa ao meu domínio. O DuckDuckGo usa [várias fontes, entre elas o Bing](https://duckduckgo.com/duckduckgo-help-pages/results/sources/), e aí entra a importância de o conteúdo estar indexado. Posso acabar de publicar um artigo, você abrir a página pelo link e, se for pesquisar pelo título aqui no blog, ainda não encontrar nada.

## E se a comunidade quiser interagir comigo?

Para ter a participação do público, caso alguém venha ler e queira conversar sobre o assunto, implementei o [Disqus](https://disqus.com/), uma plataforma de gerenciamento de comentários. Fiz a integração com JavaScript e os comentários e o campo pra comentar já aparecem no fim do artigo.

Tava considerando colocar o [Giscus](https://giscus.app/pt), outra plataforma que faz a mesma coisa, maaas ele utiliza o GitHub Discussions e, como nem todo mundo tem conta no GitHub, preferi o Disqus.

O Disqus permite [comentários como visitante](https://help.disqus.com/en/articles/1717211-guest-commenting). Com essa opção habilitada, dá pra comentar sem precisar criar uma conta. Nesse caso, eu preciso aprovar o comentário antes de ele aparecer. É uma barreira a menos para a interação dos leitores e, quanto menos barreiras, melhor.

E tcharam, aqui está o blog. Em dois diazinhos, na calma, coloquei ele no ar e este é meu primeiro artigo.

Muito legal escrever. Gosto de falar e escrever sobre as coisas. Acho que vai ser uma boa forma de melhorar meu raciocínio e minha compreensão dos conceitos e do que fiz, além de demonstrar meu conhecimento com minhas próprias palavras.

Espero que curtam. Um grande abraço e até o próximo artigo kkkk!
