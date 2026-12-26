---
title: "What happens when I run an eBPF program?"
description: "Following a Linux kernel program from loading to its first event."
date: 2026-12-19T17:30:00-03:00
formato: article
tags: ["Linux", "eBPF"]
arte: ebpf
---

A program can be loaded without producing output.

## Loading

A userspace tool sends instructions to the kernel. The verifier inspects the possible paths and memory accesses.

```bash
sudo bpftool prog show
```

## Events

Tracing a system call requires attaching the program to an observation point.

```bash
sudo bpftool link show
```

## Two lists

The first command lists programs, the second lists BPF links. Some attachments use other mechanisms.
