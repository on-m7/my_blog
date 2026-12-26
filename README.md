# m7 — Mateus Sena

O site usa a marca **m7**, com Mateus Sena como autor, e será publicado em <https://m7.blog.br/>. O endereço local permanece <http://localhost:1313/>.

Esta base local usa Python para organizar as publicações e Hugo Extended com Hextra para gerar as páginas em português e inglês. O layout do blog está em layouts, assets/css/custom.css e assets/js/blog.js. Os arquivos do Hextra em themes permanecem intactos. A prévia privada continua independente.

## Rodar no Ubuntu do WSL

Extraia a pasta my_blog na sua pasta pessoal do Linux e abra o terminal nela. Use Python 3.10 ou superior com venv e dados de fuso horário. Se faltar algum desses pacotes, instale com `sudo apt update && sudo apt install python3 python3-venv tzdata`.

```bash
bash iniciar.sh demo
```

Abra http://localhost:1313/ ou http://localhost:1313/en/. Use Ctrl+C para parar. A primeira execução cria um ambiente Python em .venv e instala o binário Hugo Extended via pacote hugo do PyPI. O tema está incluído. A instalação precisa de internet. A busca carrega um índice JSON local por idioma. O ambiente testado foi Linux x86-64 com Python 3.12 e Hugo Extended 0.158.0.

A demonstração usa uma pasta temporária, oito textos de exemplo em dois idiomas e números fictícios. Os exemplos ficam fora de content e não entram na publicação. O modo serve usa o conteúdo real. Começa sem artigos.

## Escrever o primeiro artigo

Na pasta do projeto, rode `mkdir -p content/posts/lab-cka` e crie `content/posts/lab-cka/index.md` no editor. Exemplo de conteúdo para começar:

```markdown
---
title: "Meu laboratório Kubernetes para a CKA"
date: 2026-12-25T15:40:00-03:00
draft: true
description: "Meu primeiro laboratório e os testes de conectividade entre os nós."
formato: lab
arte: lab-cka
tags: [Kubernetes, CKA]
---

## O que eu queria descobrir

## Como montei o ambiente

## Como testei
```

Rode `bash iniciar.sh serve` e abra http://localhost:1313/posts/lab-cka/. O servidor local inclui rascunhos em URLs diretas. O índice Python só inclui artigos publicados. Troque draft para false quando quiser incluir o texto nas listas. Use datas reais e verifique o fuso. Salvar um Markdown no modo serve atualiza os índices. Se um horário de publicação agendado passar, gere o site de novo.

- Para a tradução, salve o texto em inglês em index.en.md na mesma pasta com seus próprios título, data e estado de rascunho. A tradução é opcional e manual.
- Para Off-topic, use content/off-topic/fluence/index.md. Dê a cada artigo um nome de pasta curto e único entre as duas seções. Use o mesmo nome para as versões em português e inglês.
- Para incorporar um vídeo, escreva `{{< youtube id="ID_DO_VIDEO" >}}` em uma linha do texto e substitua o ID.
- Para inserir uma imagem local, coloque a imagem junto ao artigo e escreva `![Descrição](foto.webp)`.
- Para ativar os comentários em produção, preencha params.disqusShortname em hugo.yaml com o identificador do seu site no Disqus e ajuste baseURL. O campo vem vazio. Cada URL terá a sua conversa. Use `comments: false` para desligar em um artigo.

## Visual e navegação

O cabeçalho e o menu lateral ficam disponíveis mesmo sem artigos. Até o primeiro post, a capa mostra a apresentação de Sobre. Edite content/sobre.md e content/sobre.en.md para personalizá-la. O seletor de idioma e o RSS ficam na lateral, depois de GitHub. Em telas estreitas, use o menu no canto superior esquerdo. O título principal é “m7 — Mateus Sena”; páginas de artigos usam “{Título do artigo} — m7”.

- Defina `formato: lab` para Laboratórios, `formato: note` para Notas rápidas ou omita o campo para um artigo comum. A pasta off-topic define a seção de textos pessoais.
- Use uma lista de tags. A lateral mostra o número de artigos publicados por tópico no idioma atual.
- Use `description` para o resumo. Se faltar, o Hugo extrai um trecho do texto.
- O campo opcional `arte` seleciona o símbolo do destaque. Use lab-cka, ebpf, dns, sort, rabbitmq, git, cvt ou escrever. A ilustração padrão tem um terminal.
- A página inicial evita repetir o primeiro destaque na lista imediatamente abaixo dele. O Arquivo mantém todos os artigos.
- Use / para buscar, Esc para fechar e as setas para navegar quando o carrossel estiver em foco. Paleta, tema e modo de exibição ficam salvos no navegador.
- O modo demo trabalha em uma cópia temporária. Reinicie-o depois de editar os templates ou os exemplos. O modo serve acompanha os arquivos de trabalho.

## O papel do Python

1. O comando `hugo list published` lê os metadados do próprio Hugo. O script usa as páginas de posts e off-topic. Exclui rascunhos, publicações futuras e textos expirados.
2. O script blog.py separa as versões por idioma, classifica por data e hora, agrupa o arquivo por mês no fuso America/Bahia e monta a lista de destaques.
3. O script grava os caminhos internos em data/indices.json. O Hugo resolve os links e títulos de cada idioma e aplica o tema. Esse JSON é descartável. Não o edite à mão.

### Acessos

Para usar números reais, forneça um arquivo views.json na raiz do projeto com o total acumulado por ID de pasta. Exemplo fictício:

```json
{"lab-cka": 18, "fluence": 7}
```

As duas traduções compartilham o total. Cada idioma só mostra textos que existem nele. Os três maiores totais aparecem no carrossel, com desempate por publicação mais recente e depois por ID. Sem estatísticas, os três mais recentes ocupam as vagas. Com menos artigos, só aparecem os disponíveis.

O gerador lê uma fotografia dos acessos a cada build. Ainda não coleta eventos nem consulta a base da prévia. Também aceita um arquivo externo com `bash iniciar.sh build --views /caminho/leituras.json`. Não inclua credenciais ou dados pessoais nesse arquivo.

## Comandos

| Comando | Resultado |
| --- | --- |
| bash iniciar.sh demo | Mostra exemplos em um servidor local isolado |
| bash iniciar.sh serve | Acompanha edições nos seus artigos e mostra os rascunhos localmente |
| bash iniciar.sh index | Gera apenas os índices |
| bash iniciar.sh build | Atualiza os índices e gera a pasta public sem rascunhos |
| source .venv/bin/activate && python -m unittest discover -s tests -v | Roda os testes após a primeira execução |

A pasta public é saída gerada e pode ser limpa a cada build. Guarde os originais em content. O build não publica o site. O domínio configurado é https://m7.blog.br/; o servidor local continua em localhost:1313. Antes de hospedar, confira o texto de apresentação, os idiomas e o Disqus. Ao usar CI, execute o build pelo script para manter os índices sincronizados. Em um repositório público, até rascunhos versionados ficam visíveis no Git.

## Tema

Os arquivos necessários do Hextra v0.11.1 estão em themes/hextra, com a licença MIT original. Projeto de origem em https://github.com/imfing/hextra. Os ajustes próprios ficam em layouts e assets/css. O RSS do projeto substitui o template da versão incluída para funcionar com o Hugo utilizado.
