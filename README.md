# [m7.blog.br](https://m7.blog.br/)

Meu blog pessoal, onde escrevo sobre Linux, DevOps, programação e o que mais estiver estudando.

Uso [Hugo](https://gohugo.io/) com uma versão personalizada do tema [Hextra](https://github.com/imfing/hextra). Um script em Python organiza os artigos por idioma e gera os índices do blog.

## Desenvolvimento local

Você precisa de Git, Bash e Python 3.10+ com `venv`. O script instala o Hugo na primeira execução.

```bash
git clone https://github.com/on-m7/my_blog.git
cd my_blog
bash iniciar.sh serve
```

Abra [localhost:1313](http://localhost:1313/) ou [localhost:1313/en/](http://localhost:1313/en/) para a versão em inglês.

## Outros comandos

```bash
bash iniciar.sh demo   # Rodar com artigos de exemplo
bash iniciar.sh index  # Atualizar apenas os índices
bash iniciar.sh build  # Gerar o site em public/
```

## Revisão local

Use `bash iniciar.sh demo` para ver artigos de exemplo nos dois idiomas. A busca com `/` ou com a lupa abre o DuckDuckGo em outra aba, com o filtro `site:m7.blog.br`. Os artigos disponíveis somente no computador não aparecem no buscador.

A paleta, o modo de cor e a visualização da lista ficam no armazenamento local do navegador. As chaves são `ms_p`, `ms_m` e `ms_v`. O idioma segue a URL. Se faltar a tradução de uma página, o menu sinaliza a opção de ir ao início no outro idioma.

### Comentários

Em `hugo.yaml`, selecione um valor de `params.commentProvider`.

- `disqus` usa o identificador público do site em `params.disqusShortname`. Em produção, listas com artigos que aceitam comentários carregam o contador do Disqus. O identificador é o caminho do artigo em cada idioma. A conversa completa só carrega ao abrir os comentários.
- `giscus` usa um repositório público com Discussions e o aplicativo Giscus instalado. Copie os valores de `data-repo`, `data-repo-id`, `data-category` e `data-category-id` do [configurador](https://giscus.app/pt) para `repo`, `repoID`, `category` e `categoryID` em `params.giscus`. A categoria precisa existir no repositório. Cada URL de artigo tem uma conversa própria.
- `none` desliga a seção. Para desativá-la em um único artigo, defina `comments: false` no front matter.

Sem os identificadores, a seção fica oculta no site público. A demonstração e o servidor local mostram apenas a interface, sem carregar serviços externos de comentários. No domínio principal, o provedor configurado carrega quando o leitor abre a seção ou retorna da autenticação do Giscus.

## Descoberta de páginas

O Hugo copia `static/robots.txt`, `static/BingSiteAuth.xml` e a chave pública do IndexNow para a raiz do site. Mantenha o XML de verificação enquanto usar o Bing Webmaster Tools.

O plugin local da Netlify usa apenas módulos nativos do Node.js. Em produção na `main`, ele compara o conteúdo principal das páginas dos dois sitemaps com o último inventário público em `/indexnow.json`. O primeiro envio inclui as páginas publicadas. Os seguintes incluem as URLs adicionadas, editadas ou removidas. Alterações apenas na navegação não geram novos avisos.

O envio ocorre em `onSuccess` após verificar a versão e a chave em `m7.blog.br`. Uma falha no serviço não bloqueia o site. Confira as linhas `[IndexNow]` no log do deploy. HTTP 200 indica recebimento e 202 indica validação pendente. Se um envio falhar, verifique o motivo e reenvie as URLs afetadas pelo Bing Webmaster Tools. A lista `routes` é substituída a cada publicação.

Execute `node --test tests/indexnow.test.js` com Node.js 20 ou superior para simular os avisos sem fazer requisições externas.
