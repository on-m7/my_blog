---
title: "RabbitMQ and the message that returned to the queue"
description: "What happens when a consumer disconnects before acknowledging a message?"
date: 2026-12-07T17:30:00-03:00
formato: lab
tags: ["RabbitMQ"]
arte: rabbitmq
---

The lab uses one consumer and manual acknowledgements.

## Delivery

I inspected pending messages before the consumer sent the acknowledgement.

```bash
rabbitmqctl list_queues name messages_ready messages_unacknowledged
```

## Disconnection

Closing the connection made the message available for redelivery.

## The consequence

Test what happens when the same order ID is processed twice.
