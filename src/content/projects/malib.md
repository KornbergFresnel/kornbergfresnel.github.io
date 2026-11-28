---
title: MALib
description: 'A parallel framework for population-based multi-agent reinforcement learning.'
img: /images/projects/malib/logo.png
img_alt: 'MALib logo'
url: https://malib.io
github: sjtu-marl/malib
github_stars: sjtu-marl/malib
category: Research framework
tech: [Python, Ray, Distributed RL, PSRO, Self-play]
importance: 2
related_publications: [zhou2023malib]
---

## Overview

MALib is a parallel framework for population-based multi-agent reinforcement learning. It provides higher-level abstractions for training paradigms such as Policy Space Response Oracles (PSRO), self-play, and Neural Fictitious Self-Play, enabling efficient code reuse and flexible deployment across distributed computing setups.

## Highlights

- Population-based training with PSRO, self-play, and NFSP.
- Integrations with OpenSpiel, Gym, SMAC, PettingZoo, and Google Research Football.
- Single-stream PSRO, multi-stream PSRO, and distributed MARL scenarios.
- Published in the **Journal of Machine Learning Research** (2023).

## Architecture

![MALib architecture: manager, coordinator, parameter server, dataset server, and learner](/images/projects/malib/architecture.png)

## Links

- [Documentation](https://malib.readthedocs.io/)
- [Paper (JMLR)](https://jmlr.org/papers/v24/22-0169.html)
- [GitHub](https://github.com/sjtu-marl/malib)
