---
title: "Por que uso sort -hr para investigar espaço em disco"
description: "Uma nota sobre a diferença entre ordenar números e ordenar tamanhos como 900M e 2G."
date: 2026-12-11T17:30:00-03:00
formato: note
tags: ["Linux", "Shell"]
arte: sort
---

O número 900 é maior que 2. Só que 900 MB ocupam menos espaço que 2 GB. Foi isso que me fez revisar uma opção do sort.

## Um teste pequeno

No GNU sort, a opção -h interpreta os sufixos de tamanho. A opção -r inverte o resultado.

```bash
printf '900M\n2G\n32K\n' | sort -hr
```

## Na prática

Para investigar diretórios, combino o comando com a saída do du. O primeiro item também pode ser o total do diretório analisado.

```bash
du -h --max-depth=1 . | sort -hr
```

## O detalhe

O h de du escolhe como exibir o tamanho. O h de sort ensina o segundo comando a interpretar essa saída.
