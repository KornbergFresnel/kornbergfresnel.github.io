---
title: MALib
description: 'A parallel framework for population-based multi-agent RL, built around a stateless task scheduler.'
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

## The problem

Population-based multi-agent RL is a family of methods, not a single algorithm. PSRO trains a population, evaluates policies against one another, and adds new policies to exploit the current mixture. Self-play and NFSP reach similar goals by different routes. The shared structure is a loop over populations, not a loop over gradient steps.

That loop is awkward to run. Rollouts are parallel and throughput-bound. Training is GPU-bound. Evaluation and payoff computation follow their own patterns. A naive implementation puts all of them in one process and runs them in sequence, so most of the hardware sits idle most of the time.

## Separate control from computation

MALib splits the system into a stateless task controller and stateful workers. The controller decides what should run next. Workers perform rollouts, training, and evaluation. Parameters and data live in independent servers.

The split matters beyond speed. A failed worker loses one task, not the whole run. The controller can restart without losing state. Work can be placed where it fits: rollout on CPU nodes, training on GPUs, evaluation wherever there is spare capacity. The algorithm code does not need to know any of this.

![MALib architecture: manager, coordinator, parameter server, dataset server, and learner](/images/projects/malib/architecture.png)

## Policies as first-class objects

The second design choice is to make the policy pool explicit. A population is a set of policies with identity and version. Once the pool exists as an object, PSRO, self-play, and NFSP become different schedulers over the same primitives: sample from the pool, train a best response, evaluate it, update the pool.

This is where the abstraction earns its keep. A researcher changes the selection rule or the best-response algorithm. The data path, parameter server, and evaluation harness stay put. The framework defines the contract and the paradigm fills it in.

## What it took

Most of the engineering is in the interfaces. Policies need serialization and versioning. Datasets need to be addressable by producer and consumer without shared memory. A task description must be complete enough to retry. Evaluation has to stay reproducible while the pool changes underneath it.

These problems are unglamorous, and they are where distributed RL systems usually fail. A clever scheduler that loses a policy version under load is worse than a simple loop.

## What it includes

MALib ships with PSRO, self-play, and NFSP, and supports single-stream PSRO, multi-stream PSRO, and distributed MARL. Adapters connect it to OpenSpiel, Gym, SMAC, PettingZoo, and Google Research Football. The JMLR paper describes the scheduling model and the training abstraction.

## What it costs

Population-based training is sample-hungry by construction. Every new policy needs rollouts, and every payoff entry needs games. Parallelism reduces wall-clock time, not sample cost. Debugging is also harder, because a failure can come from the algorithm, the scheduler, or the data path, and the logs are spread across processes.

MALib does not remove those costs. It keeps them out of the algorithm code and makes them visible in one place.

## Links

- [Documentation](https://malib.readthedocs.io/)
- [Paper (JMLR)](https://jmlr.org/papers/v24/22-0169.html)
- [GitHub](https://github.com/sjtu-marl/malib)
