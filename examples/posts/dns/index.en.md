---
title: "How does a Pod find a service by name?"
description: "Exploring Kubernetes DNS with two namespaces and one Service."
date: 2026-12-15T17:30:00-03:00
formato: lab
tags: ["Kubernetes", "Networking"]
arte: dns
---

A service called api responded to a short name only in its own namespace.

## The starting point

In a test Pod, I checked the DNS search suffixes.

```bash
cat /etc/resolv.conf
```

## Two names

Compare the queries for a service in the loja namespace.

```bash
nslookup api
nslookup api.loja
```

## Context

Specifying the namespace makes the lookup independent of the caller’s namespace.
