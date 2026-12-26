---
title: "RabbitMQ e a mensagem que voltou para a fila"
description: "O que acontece quando o consumidor cai antes de confirmar o processamento."
date: 2026-12-07T17:30:00-03:00
formato: lab
tags: ["RabbitMQ"]
arte: rabbitmq
---

No laboratório, usei uma fila com um consumidor e confirmação manual. A ideia era observar o intervalo entre receber uma mensagem e confirmar que o trabalho terminou.

## A entrega

Ao receber a mensagem, o consumidor ainda não tinha enviado a confirmação ao broker. Consultei a fila para enxergar o que estava pendente.

```bash
rabbitmqctl list_queues name messages_ready messages_unacknowledged
```

## A interrupção

Fechei a conexão antes da confirmação. Sem outro consumidor ativo, a mensagem ficou disponível para uma nova entrega.

## A consequência

Se o consumidor já tiver gravado o resultado antes da queda, uma segunda entrega pode repetir o efeito. Por isso vale testar o mesmo identificador de pedido duas vezes.
