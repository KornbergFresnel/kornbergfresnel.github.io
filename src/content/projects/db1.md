---
title: DB1
description: 'One Transformer for language, vision, and control, evaluated on 870 decision tasks.'
img: /images/projects/db1/mascot.jpg
img_alt: 'Digital Brain Laboratory mascot'
github: Shanghai-Digital-Brain-Laboratory/BDM-DB1
github_stars: Shanghai-Digital-Brain-Laboratory/BDM-DB1
category: Foundation model
tech: [Transformer, Multi-modal, Offline RL, Multi-task learning]
importance: 3
related_publications: [wen2022db1]
---

## The problem

Decision-making research is organized by environment. Robotics has its simulators, games have theirs, and scheduling has another. Each comes with its own observation format, action space, and evaluation protocol. Results are hard to compare, and very little accumulates across them.

DB1 starts from a different premise. If one model can read text and describe an image, it should also be able to act. The environment can live in the input. The architecture does not have to change with it.

## One decoder for every task

Every task is serialized into tokens. Text stays text. Images become patch sequences. A game frame, a robot state, and a traveling-salesman instance become token sequences in the same vocabulary. The prompt names the task. A single next-token objective trains the model on all of it.

The arrangement has three consequences. One set of weights sees every task, which gives shared structure such as objects, counts, and cause and effect a chance to transfer. Adding a task means adding data, not a new head or loss function. Evaluation becomes uniform, because the same decoder and scoring code run across every benchmark.

It also has costs. Sequence length grows with observation complexity, so a pixel-based game consumes far more tokens than a low-dimensional control task. Tokenization decides what the model can see, and more data cannot fix a bad tokenizer. Continuous actions must be discretized, which puts a ceiling on precision.

## What we measured

The pretrained model has 1.2 billion parameters. We evaluated it on 870 simulated decision tasks, spanning pixel games, continuous control, and combinatorial problems, alongside text generation and image captioning. It reached at least half the expert score on 76% of them. The paper reports human-level performance on 453 tasks.

Those numbers need context. Half the expert score is a low bar for deployment and a reasonable bar for transfer. The useful question is where the same model fails, and whether the failure follows the task or the data.

## Where it breaks

Long-horizon tasks remain hard. A token-level loss gives no direct signal about the consequence of an action a hundred steps later, and sparse rewards make the problem worse. Precise continuous control suffers from action discretization. Multi-agent settings add non-stationarity: the data distribution moves as other agents learn, and a fixed pretrained model cannot follow it without online adaptation.

Evaluation is the other weak point. Eight hundred tasks make a good headline and a poor diagnostic. A model can pass many easy tasks and fail the few that matter. Per-task slices are more informative than one aggregate score.

## Reproduction

The repository reproduces the GATO-style pipeline and adds evaluation scripts, checkpoints, and a small set of expert data. Reproduction is part of the argument. A foundation-model claim is only as good as the pipeline behind it, and that pipeline has many choices a paper cannot fully specify.

![Digital Brain Laboratory](/images/projects/db1/banner.png)

## Links

- [Paper (arXiv)](https://arxiv.org/abs/2212.12669)
- [GitHub](https://github.com/Shanghai-Digital-Brain-Laboratory/BDM-DB1)
