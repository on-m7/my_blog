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

- `disqus` usa o identificador público do site em `params.disqusShortname`.
- `giscus` usa um repositório público com Discussions e o aplicativo Giscus instalado. Copie os valores de `data-repo`, `data-repo-id`, `data-category` e `data-category-id` do [configurador](https://giscus.app/pt) para `repo`, `repoID`, `category` e `categoryID` em `params.giscus`. A categoria precisa existir no repositório. Cada URL de artigo tem uma conversa própria.
- `none` desliga a seção. Para desativá-la em um único artigo, defina `comments: false` no front matter.

Sem os identificadores, a seção fica oculta no site público. A demonstração e o servidor local mostram apenas a interface, sem carregar serviços externos de comentários. No domínio principal, o provedor configurado carrega quando o leitor abre a seção ou retorna da autenticação do Giscus.
