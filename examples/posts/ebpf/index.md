---
title: "O que acontece quando executo um programa eBPF?"
description: "Do carregamento ao primeiro evento, seguindo o caminho de um programa dentro do kernel Linux."
date: 2026-12-19T17:30:00-03:00
formato: article
tags: ["Linux", "eBPF"]
arte: ebpf
---

Eu queria entender por que um programa pode estar carregado no kernel sem produzir uma única linha de saída.

## Quem carrega

Uma ferramenta em espaço de usuário entrega as instruções ao kernel. Antes de aceitar o programa, o verificador analisa os caminhos possíveis de execução e os acessos à memória.

```bash
sudo bpftool prog show
```

## De onde vem o evento

Para observar uma chamada de sistema, por exemplo, é preciso ligar o programa a um ponto de observação. O programa executa quando o evento correspondente acontece.

```bash
sudo bpftool link show
```

## O que aprendi

A primeira lista mostra os programas carregados. A segunda mostra vínculos do tipo BPF link. Alguns mecanismos de conexão usam outros caminhos, então uma lista vazia não encerra a investigação.
