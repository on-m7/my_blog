---
title: "O que o git pull --ff-only protege?"
description: "Um exemplo de como o Git lida com duas linhas de desenvolvimento que se separaram."
date: 2026-11-28T17:30:00-03:00
formato: note
tags: ["Git"]
arte: git
---

Quando duas pessoas alteram a mesma branch, o histórico local pode seguir por um caminho diferente do remoto.

## Antes de integrar

Atualizo as referências remotas e comparo os commits exclusivos de cada lado. O exemplo pressupõe uma branch com upstream configurado.

```bash
git fetch
git log --oneline --left-right HEAD...@{u}
```

## O avanço direto

Se a branch local está apenas atrasada, o Git pode mover a referência para o commit mais recente. Se cada lado tiver commits próprios, a operação abaixo para.

```bash
git pull --ff-only
```

## Por que uso

Essa pausa me dá tempo para examinar a divergência e decidir com a equipe como integrar as mudanças.
