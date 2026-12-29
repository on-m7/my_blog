---
title: "Como um Pod encontra outro serviço pelo nome?"
description: "Uma investigação do DNS no Kubernetes com dois namespaces, um Service e algumas consultas."
date: 2026-12-15T17:30:00-03:00
formato: lab
tags: ["Kubernetes", "Networking"]
arte: dns
---

Um serviço chamado api respondia pelo nome curto dentro do próprio namespace. De outro namespace, eu precisava informar mais uma parte do endereço.

## O ponto de partida

Em um Pod de teste com as ferramentas de DNS instaladas, comecei olhando os sufixos de busca configurados pelo cluster.

```bash
cat /etc/resolv.conf
```

## Dois nomes

Com o Service api no namespace loja, comparei as duas consultas a partir de outro namespace. O segundo nome identifica explicitamente onde está o serviço.

```bash
nslookup api
nslookup api.loja
```

## A diferença

O nome curto depende do contexto de quem consulta. Informar o namespace evita que uma mudança de ambiente leve a consulta para o lugar errado.
