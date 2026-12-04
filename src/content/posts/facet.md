---
title: 'FACET: Keep the Recording, Change the Training View'
date: 2026-12-04
description: 'FACET keeps robot recordings intact so you can change which frames to train on without recomputing their annotations.'
tags: [robotics, robot-learning, data-engineering]
categories: [research]
---

Suppose a quality check flags one frame in the middle of a robot demonstration. You've already computed depth and optical flow for the recording. Dropping the frame won't change the depth of its neighbors. But if the filter writes a shorter clip and renumbers the frames, the old annotations no longer line up by index.

We built **FACET** so that a change to a filter doesn't become a dataset migration. It keeps the original [LeRobot v3 recordings](https://huggingface.co/docs/lerobot/lerobot-dataset-v3) intact and gives each pipeline a different job. Filtering decides what training can sample. Annotation decides what supervision is available.

## One recording, two pipelines

The **Data Filtering Pipeline (DFP)** records which source intervals to exclude and why. A check can flag a suspicious event without excluding any data. For example, a team can inspect sudden jumps in joint measurements before deciding how aggressively to filter them.

The **Data Annotation Pipeline (DAP)** derives supervision without reading the filtering decisions. FACET provides ten filters and ten annotation products, including depth, visual features, object tracks, and subtask labels. Each product keeps its own references. A depth map belongs to one camera frame, optical flow to a frame pair, and a subtask label to an interval.

Both pipelines preserve source episode, camera, and time references where they apply. The training code uses those references to build a _training view_: the retained spans together with the annotations a learner needs. DAP may spend time annotating frames that one view excludes. The payoff comes when another view needs those frames and can reuse their annotations.

## A gap is not a transition

Take a nine-frame episode. Exclude frames 0, 1, and 5, and two spans remain: frames 2–4 and frames 6–8. A training window must stay within one span. Frames 4 and 6 don't become consecutive just because frame 5 is absent from the view.

This matters even for targets attached to a retained frame. In FACET, the optical-flow record at frame 6 represents the transition from 5 to 6. The record still describes the source recording, but the training view must skip it because one endpoint is missing. Source alignment tells the training code where a target came from; it doesn't tell the code whether that target is usable under a particular mask.

## Where the time goes

LeRobot v3 can store multiple episodes in one file. In DFP, a worker can load a shared Parquet file once and evaluate its episodes together. DAP can group dense video work by file to share reads and decoding. It can also schedule episodes separately, preparing one input or writing one result while another task runs inference. Overlap changes how many tasks are in flight, not the model's batch size.

We ran five trajectory checks across more than **6,700 hours** from ABC-130K, AgiBotWorld, RoboTwin, and ABC-Sim. The checks flagged more than 10% of frames in every dataset, counting each frame once. That measures coverage, not whether excluding those frames improves a policy.

- **Filtering: a 16.8× execution-time speedup.** On 6,400 ABC-130K episodes, execution fell from 1,948.8 to 115.9 seconds. The faster configuration ran eight tasks with four processes each, versus one task with one process. The measurement excludes data preparation, queueing, and uploads.
- **Annotation: a 3.43× speedup for CLIP on AgiBotWorld.** On a subset of the dataset, the fastest CLIP configuration took about 2.1 minutes, down from 7.2 with one in-flight task per worker. We measured each annotation configuration once. This is a node-level comparison, not a speedup for the whole annotation pipeline.

## Do the annotations help a policy?

We used [Fast-WAM](https://arxiv.org/abs/2603.16666) as a baseline on [RoboTwin](https://arxiv.org/abs/2506.18088). We trained every policy on the same clean split without applying DFP. Each variant added a training loss for one annotation product. At deployment, every policy still received only RGB views, joint positions, and a task instruction.

The table reports success rates averaged over 50 tasks, with 100 episodes per task for each recipe and setting. The clean setting uses seen instructions. The randomized setting uses randomized scenes and unseen instructions.

| Training recipe      |  Clean | Randomized |
| -------------------- | -----: | ---------: |
| Baseline             | 70.56% |      4.24% |
| + Optical flow       | 73.08% |      5.32% |
| + Depth              | 73.08% |      4.46% |
| + Edges              | 72.68% |      4.90% |
| + DINOv2             | 71.84% |      4.08% |
| + Surface normals    | 71.50% |      4.72% |
| + End-effector trace | 71.42% |      3.92% |
| + Subtask semantics  | 71.34% |      3.70% |
| + CLIP               | 70.54% |      4.00% |

Optical flow, depth, edges, and normals scored above the baseline in both settings. All four recipes used video-latent denoising as the auxiliary objective. Even the best randomized score stayed below 6%.

These are exploratory comparisons, not a ranking of annotation products. We trained each recipe with one seed and evaluated the policies on unpaired scenes. The recipes also differ in their objectives and optimization settings. The experiment shows how to use FACET's annotations in training, but it doesn't isolate the effect of a particular target or measure the benefit of filtering.

The system contribution is independent of those policy scores. **Keep the recording fixed and let the training view change.** A new filter can change which windows the learner sees without asking the annotation models to process the same observations again.
