# Diretrizes do projeto my_blog

## Contexto e objetivo

- Blog pessoal de Mateus Sena sobre administração Linux, DevOps, infraestrutura, automação, estudos e experiências pessoais.
- Marca: `m7`; domínio canônico: `https://m7.blog.br/`; autor: Mateus Sena.
- Título principal: `m7 — Mateus Sena`. Títulos de artigos e páginas internas: `{Título} — m7`.
- O logotipo usa o ícone de terminal existente e o texto `m7`.
- Os artigos são escritos por Mateus. Não criar, completar nem publicar artigos ou relatos em nome dele.
- Trabalhar em português brasileiro e explicar decisões técnicas de forma direta.
- Conduzir o trabalho por etapas, preservando o design aprovado.

## Stack

- Ubuntu 24.04 via WSL, Python 3.12 e Hugo Extended 0.158.0.
- Hextra personalizado, Markdown, Git/GitHub via SSH e Netlify como opção principal de hospedagem.
- Português e inglês, com traduções escritas separadamente; Disqus para comentários.

## Requisitos de produto

- Preservar menu superior e lateral, quatro paletas, temas claro e escuro e layout responsivo.
- Manter Laboratórios, Notas rápidas, Off-topic, busca, tags e contadores, arquivo cronológico e RSS.
- Manter destaques de até três artigos, sumário, syntax highlighting e cópia de código, embed responsivo do YouTube, Mermaid, matemática e Disqus.
- Manter SEO, sitemap, Open Graph e geração de índices por Python.
- Manter demonstração isolada do conteúdo e da configuração de produção. Nunca publicar exemplos ou dados fictícios em produção.

## Regras para alterações

- Antes de editar, ler as instruções locais, verificar o estado do Git e entender os arquivos afetados. Se existir `.codegraph/`, consultar CodeGraph antes de buscar ou ler código.
- Preservar o design e as customizações existentes. Não substituir a implementação por tema ou conteúdo de referência sem necessidade explícita.
- Não incluir credenciais, dados pessoais desnecessários ou segredos no repositório. Manter artefatos gerados, ambientes virtuais e contagens privadas fora do versionamento.
- Ao criar artigos, usar apenas fatos e conteúdo fornecidos por Mateus. Conferir idioma, datas, `draft`, descrição, seção e tags.
- Após modificações, executar `source .venv/bin/activate && python -m unittest discover -s tests -v` e os builds relevantes; relatar resultados e limitações observadas.
- Não fazer commit, push, publicação ou deploy sem autorização explícita de Mateus.
- Não alterar funcionalidades fora da etapa em andamento. Registrar recomendações e pendências antes de avançar para uma etapa diferente.

## Comandos do projeto

- `bash iniciar.sh demo`: prévia isolada com conteúdo de exemplo.
- `bash iniciar.sh serve`: servidor local do conteúdo do projeto, incluindo rascunhos.
- `bash iniciar.sh index`: atualizar índices.
- `bash iniciar.sh build`: gerar o site sem rascunhos em `public/`.
- `source .venv/bin/activate && python -m unittest discover -s tests -v`: executar testes.
