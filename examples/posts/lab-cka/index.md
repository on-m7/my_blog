---
title: "Como montei meu laboratório de Kubernetes"
description: "Da criação das máquinas virtuais ao primeiro Pod no ar, com foco nos estudos para a certificação CKA."
date: 2026-12-22T17:30:00-03:00
formato: lab
tags: ["Kubernetes", "Redes"]
arte: lab-cka
---

Comecei com uma pergunta simples. Se eu mandar o Kubernetes criar um Pod, como descubro em qual máquina ele foi parar? Para enxergar essa decisão, separei o laboratório em três máquinas virtuais.

## A topologia

Uma máquina ficou com o plano de controle e as outras duas, com as cargas de trabalho. Depois de configurar a rede do cluster, conferi se os três nós estavam disponíveis.

```bash
kubectl get nodes -o wide
```

## O primeiro Pod

Criei um Pod com o Nginx e pedi uma saída mais detalhada. A coluna NODE mostra a máquina escolhida pelo agendador. A coluna IP mostra o endereço do Pod dentro da rede do cluster.

```bash
kubectl run web --image=nginx:alpine
kubectl get pod web -o wide
```

## O que observar

O IP do Pod e o IP do nó aparecem em consultas diferentes. Comparar as duas saídas foi o primeiro passo para entender por onde uma requisição passa. Meu próximo teste é repetir a consulta de dentro de outro Pod.
