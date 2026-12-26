---
title: "What does git pull --ff-only protect?"
description: "How Git handles two lines of development that have diverged."
date: 2026-11-28T17:30:00-03:00
formato: note
tags: ["Git"]
arte: git
---

Two people can change the same branch independently.

## Before integrating

Compare the commits on both sides of an upstream branch.

```bash
git fetch
git log --oneline --left-right HEAD...@{u}
```

## Fast-forward

When both branches contain unique commits, this operation stops.

```bash
git pull --ff-only
```

## Why it helps

It leaves time to review the changes before integrating them.
