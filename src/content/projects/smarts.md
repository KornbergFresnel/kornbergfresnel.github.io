---
title: SMARTS
description: 'A multi-agent driving simulator built for controlled experiments on interaction.'
img: /images/projects/smarts/cover.jpg
img_alt: 'SMARTS simulation of a highway merge with an autonomous vehicle'
url: https://smarts.readthedocs.io/
github: huawei-noah/SMARTS
github_stars: huawei-noah/SMARTS
category: Research platform
tech: [Python, Reinforcement learning, Autonomous driving, Multi-agent simulation]
importance: 1
related_publications: [zhou2021smarts]
---

## The problem

Driving is a multi-agent problem. A planner is judged by how it interacts with other road users. Those road users differ from one another and from one day to the next. Studying that requires more than a map and a car. It requires a way to compose traffic, vary behavior, and repeat the same experiment.

SMARTS was built for that job. The full name is Scalable Multi-Agent RL Training School. The school part matters. The platform exists to train behavior models, accumulate them, and reuse them as traffic.

## The scenario is the unit of experiment

A map is the usual unit of content in a driving simulator. SMARTS treats the scenario as the main asset: a map, a set of traffic actors, their behaviors, and a mission for the ego agent. Scenarios can be versioned, replayed, and varied one factor at a time.

That matters for research design. To test whether a planner handles dense merging traffic, change traffic density and hold everything else fixed. To test distribution shift, swap the behavior models. A benchmark that cannot do this measures itself.

## Behavior models as reusable artifacts

Traffic in SMARTS can come from scripted policies, logged human driving, or learned models. The platform supports training these models, storing them in a zoo, and composing them into scenarios.

This is the choice that makes SMARTS a research platform. Other road users stop being fixed scenery and become a controlled variable. A planner can be trained against one population and tested against another. Its dependence on the weaknesses of a particular behavior model becomes measurable.

## Decoupling the engine from the learner

SMARTS separates the simulation engine from the agent interface. Observation and action providers translate between the engine and whatever API the learner expects. The engine does not know whether it is driving a Gym agent, an RLlib trainer, or a script.

The same separation supports scale. Actors can run in process, in parallel, or headless on a cluster. Envision, the visualization client, attaches to a running simulation for debugging. Training does not need the renderer, and the renderer does not slow training down.

## What it costs

Simulation is always an approximation. SMARTS models vehicle dynamics and traffic at a fidelity chosen for learning experiments. Behavior models carry the biases of the data they were trained on, and a planner that performs well against them may still fail against a human who does something unusual.

No platform enumerates the edge cases. The value here is a shared, repeatable way to construct them.

## Recognition

SMARTS received the Best System Paper Award at CoRL 2020. We built it at Huawei Noah's Ark Lab as part of the XingTian suite.

![SMARTS scenario maps](/images/projects/smarts/map.jpg)

## Links

- [Documentation](https://smarts.readthedocs.io/)
- [Paper (arXiv)](https://arxiv.org/abs/2010.09776)
- [GitHub](https://github.com/huawei-noah/SMARTS)
