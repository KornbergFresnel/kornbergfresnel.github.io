---
title: DB1
description: 'A large-scale multi-modal, multi-task pretrained decision model.'
img: /images/projects/db1/mascot.jpg
img_alt: 'Digital Brain Laboratory mascot'
github: Shanghai-Digital-Brain-Laboratory/BDM-DB1
github_stars: Shanghai-Digital-Brain-Laboratory/BDM-DB1
category: Foundation model
tech: [Transformer, Multi-modal, Offline RL, Multi-task learning]
importance: 3
related_publications: [wen2022db1]
---

## Overview

Digital Brain 1 (DB1) is a large-scale multi-modal, multi-task pretrained decision model. It uses a Transformer to model natural language, image captioning, and decision-making tasks — including pixel-based games, continuous control, and combinatorial problems — within a single sequence-decoding framework.

This repository is a reproduction of GATO and provides evaluation scripts, model checkpoints, and minimal expert data for reproducing the reported results.

## Scale

- **1.2B parameters** in the pretrained model.
- Evaluated on **870 simulated decision-making tasks**.
- Achieves **≥ 50% expert performance on 76%** of those tasks.
- Unified multi-modal pretraining across language, vision, and control.

## Links

- [Paper (arXiv)](https://arxiv.org/abs/2212.12669)
- [GitHub](https://github.com/Shanghai-Digital-Brain-Laboratory/BDM-DB1)

![Digital Brain Laboratory](/images/projects/db1/banner.png)
