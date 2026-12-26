---
title: "How I built my Kubernetes lab"
description: "From creating virtual machines to running the first Pod while studying for the CKA exam."
date: 2026-12-22T17:30:00-03:00
formato: lab
tags: ["Kubernetes", "Networking"]
arte: lab-cka
---

How can I tell which machine received a Pod? I used a lab with three virtual machines.

## The topology

One machine runs the control plane. The other two run workloads. After setting up the network, I checked that all three nodes were ready.

```bash
kubectl get nodes -o wide
```

## The first Pod

I started an Nginx Pod and looked for the NODE and IP columns.

```bash
kubectl run web --image=nginx:alpine
kubectl get pod web -o wide
```

## What to check

Compare the addresses of the node and the Pod. What changes if you run the query inside another Pod?
