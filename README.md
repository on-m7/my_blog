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
