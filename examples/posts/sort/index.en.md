---
title: "Why I use sort -hr to check disk usage"
description: "What changes when sorting sizes such as 900M and 2G?"
date: 2026-12-11T17:30:00-03:00
formato: note
tags: ["Linux", "Shell"]
arte: sort
---

900 is larger than 2, but 900 MB is less than 2 GB.

## A small test

GNU sort interprets size suffixes with -h and reverses the order with -r.

```bash
printf '900M\n2G\n32K\n' | sort -hr
```

## Checking directories

The output may also include the total for the current directory.

```bash
du -h --max-depth=1 . | sort -hr
```

## Two meanings

The first -h formats sizes. The second interprets those sizes.
