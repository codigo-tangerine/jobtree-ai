# What I learned testing Shelled AI with JobTree

**Merry Shipmas 2026 · Behind the scenes · Cristian Geerken**  
**Tests conducted December 17–18, 2026.**

## 1. How it started

I wanted to find out what a platform for coordinating agents could bring to JobTree AI beyond what I already got from a coding assistant.

I was exploring how to turn JobTree World into a virtual company where workers, supervisors and operational systems could create realistic situations on the job.

I had several ideas in mind.

- Simulate productivity and absenteeism.
- Plan staffing.
- Make operational decisions that have consequences.
- Assess professional skills.
- Integrate information JobTree AI had already processed.
- Explore how Shelled and Luxor might complement each other.

The underlying question was whether Shelled offered a distinct advantage over building the same systems with conventional coding assistants.

---

## 2. Timeline of the experiment

### Stage one — A company run by agents

**Experiment: Aurora Logistics.**

I asked for a fictional company with ten employees, three absences, 230 orders to fulfill and restrictions on overtime.

Shelled had to coordinate three specialists.

- An operations supervisor.
- A financial analyst.
- An operations auditor.

Each agent had to produce independent deliverables in Markdown and JSON. A lead agent would consolidate them.

**Result.** The logs showed files for Operations and Finance, but the audit and consolidated report remained incomplete. We couldn’t establish whether anyone had verified the contents of the deliverables.

I asked Shelled to resume from the last checkpoint and preserve the existing work. Recovery still left the outstanding tasks unfinished.

This was the first sign that planning a team of agents and getting that team to finish its work were two different challenges.

---

### Stage two — JobTree Skill Lab

**Case 01: assisted development and orchestration.**

I put the multi-agent business simulation on hold and focused on building a professional assessment add-on for JobTree AI.

I wanted to create experiences for data analysts, operations supervisors and project managers.

We tried several model configurations, including GPT-5.5 Pro and Claude Opus for reasoning.

Shelled changed the code and its verifier spotted a specific mobile layout issue. The interface was 742 pixels wide on a 390-pixel screen.

That diagnosis gave us concrete evidence, although it didn’t establish whether the prototype met every requirement.

Other attempts produced errors such as this one.

> Cloud run was not found.

We also triggered recovery through SUPERLOOPER without reaching a verifiable finish.

**Change of strategy.** Reduce the product’s reliance on agents at runtime and use Shelled to build a standalone computational engine.

---

### Stage three — An add-on that reasons through rules

**Case 02: Autonomous Skill Lab.**

I described the experience more precisely.

> “In simple terms, the user sees two or three buttons. The system has thousands of settings so those few steps can deliver big results.”

*The Spanish report preserves the original wording. Quotes here are translated.*

The idea was to use structured data from JobTree AI to generate personalized assessments through several mechanisms.

- Skill graphs.
- Mathematical rules.
- Adaptive difficulty.
- Confidence estimates.
- Procedural generation.
- Two-way JSON contracts.

The engine would run without agents or language models.

**This was one of our first major functional breakthroughs.**

I worked through an assessment, completed fifteen challenges and received JSON containing skills, scores, learning priorities and evidence of professional ability.

I deliberately entered irrelevant answers to test the validation process.

Here’s one of them.

> “I don’t know what to put here yet, but let’s say I put this just to put something.”

The system recorded the following results.

| Metric | Result |
|---|---:|
| Job readiness | 39/100 |
| Confidence in the evidence | 63/100 |
| Skills labeled as demonstrated | 4 |
| Challenges recorded | 15 |

The engine worked and I could reproduce parts of the experience. Yet it still counted nonsense answers as evidence of demonstrated skills. Nobody should treat that label as a valid professional credential.

That was an important discovery. **An assessment can produce mathematical results and well-structured JSON while drawing unreliable conclusions about someone’s professional abilities.**

---

### Stage four — Turning an assessment into an experience

**Case 03: Skill Lab Immersive.**

The previous prototype still didn’t feel like part of JobTree AI.

I wanted the user to enter an office as a new hire, interact with monitors, documents and supervisors, and discover information about the company by exploring the environment.

I asked Shelled to build a cinematic 2.5D experience.

The logs showed changes to two files.

- `App.jsx`
- `App.css`

Both passed the recorded syntax check.

Interactive verification remained incomplete. The built-in browser selected actions it couldn’t perform and failed to establish whether the experience met its goals.

I asked for an inspection of the existing code without rebuilding the application. The run returned `Cloud run was not found` again.

I closed the case and kept what we’d achieved.

**Lesson.** A verifier failure doesn’t necessarily mean the application has a defect. It also leaves the requested experience unverified.

---

### Stage five — Telling a story inside a company

**Case 04: JobTree Skill Lab — First Day.**

The next attempt aimed higher on storytelling.

I wanted the player to walk through each part of a first day at work.

- Building entrance.
- Reception.
- Elevator.
- Hallways.
- Offices.
- Workstation.
- Final meeting.

Employees needed natural movements, routines and interactions. The professional assessment would stay invisible during play.

Here’s how I put it.

> “I want a story to unfold as you walk through the offices, instead of the character standing stiff like a doll.”

We recorded eight runs. Seven failed and one was partial.

The last run saved changes but ended with an unverified preview.

We have no final experience demonstrating the requested story, animations or full walkthrough.

---

### Stage six — Recreating our own 3D experience

**Case 05: JobTree World — Last Shift (Último Turno).**

I already had my own 3D experience. I wanted to see how close Shelled could get through instructions alone.

The first obstacle was the Prompt Wizard limit.

> Text request exceeds its reserved input budget.

After I shortened the prompt, Shelled started development but hit a runtime error.

`Uncaught ReferenceError: THREE is not defined`

We couldn’t demonstrate that the 3D warehouse loaded successfully.

Numerous recovery and repair attempts followed.

| Metric | Result |
|---|---:|
| Recorded tokens | **852,977** — the highest usage across all eight cases. |
| Recorded runs | **11** — none marked complete. |

This case made me rethink the strategy.

I stopped repeating the task Shelled was struggling with most and started looking for the kind of development where it could excel.

---

### Stage seven — Playing to its strengths

**Case 06: JobTree Operations Lab.**

I switched from cinematic 3D to a React business simulation focused on computational logic, operational decisions and visual indicators.

The player would supervise a distribution center, assign staff, manage overtime and evaluate the effects on productivity, profitability, fatigue and service.

**This was one of the most promising working prototypes.**

Shelled produced four recorded files.

- `App.jsx`
- `App.css`
- `simulation.mjs`
- `tests.mjs`

The built-in browser ran a plan, advanced to the next round and displayed a partial report.

| Observed result | Value |
|---|---:|
| First decision | 78/100 |
| Reported service level | 100% |
| Reported satisfaction | 97.6% |
| Reported quality | 91.3% |
| Performance after two decisions | 76/100 |

A mobile run also showed no runtime errors or horizontal overflow in the final view inspected.

Reviewing the code revealed several limitations.

- A priority multiplier could artificially inflate service levels.
- The scenario feasibility test didn’t establish whether any strategy could meet the objectives.
- Some metrics needed stronger grounding in actual operations.
- The records didn’t show that all requested tests had passed.

Shelled had built an interactive simulation with internal logic. The business rules still needed validation.

---

### Stage eight — Testing business software

**Case 07: JobTree WMS — Operational Workspace.**

I returned to areas where Shelled might have an advantage, especially CRM, ERP and warehouse management systems.

I requested six connected modules.

1. Receiving.
2. Quality control.
3. Inventory.
4. Picking.
5. Dispatch.
6. Supervision.

The interfaces looked consistent but reminded me of applications earlier AI tools could already build.

My reaction was simple.

> “Hmm… we could already do this with AI years ago.”

I was questioning what set the platform apart as well as how the interface looked.

I spotted specific inventory issues and asked for another pass on the same project.

- Available inventory should have been 1,100 units instead of 1,550.
- A partial shipment should leave the remaining approved stock available.
- Batches on hold needed reinspection procedures.
- Metrics should reflect actual operational state.

The revision made partial changes. We couldn’t verify the complete workflow.

**Known cumulative usage:** 157,679 tokens.

---

### Stage nine — The most unexpected experiment

**Case 08: multimedia generation.**

After researching the platform’s image and multimedia capabilities, I tried something extremely simple.

Here’s the full prompt, translated from Spanish.

> “Create an image.”

Shelled made changes to a React application. I couldn’t verify delivery of a standalone image.

| Metric | Result |
|---|---:|
| Words in the original prompt | 3 |
| Tokens consumed | 81,474 |
| Model calls | 5 |
| Recorded time | 4 min 34 s |
| Files modified | 2 |
| Result | Unverified preview |

I summed it up like this.

> “Want a laugh?”

We filed it as a technical blooper. It also raised serious questions about interpreting intent, selecting tools and using compute efficiently.

The test left Shelled’s native multimedia capabilities open. We couldn’t establish that the configuration we tried used them correctly.

---

## 3. Three moments worth telling

### Moment 1 — When fifteen nonsense answers turned into professional skills

I was testing whether the prototype could tell a valid answer from nonsense. Passing the assessment was beside the point.

Getting a structured report after entering irrelevant text exposed a limitation that a conventional demo might have missed.

**What I learned.** A polished report has little value if it can’t distinguish a valid answer from irrelevant text.

### Moment 2 — When I stopped asking for a video game

After the problems with recovery, animation and 3D execution, I changed direction.

That decision led to Operations Lab. We simplified the visuals and asked for more depth in the calculations.

It gave Shelled a genuine opportunity to show its value after repeated setbacks in a single area.

**What I learned.** A smaller scene let me evaluate the logic without getting stuck on 3D.

### Moment 3 — When asking for an image took more than 81,000 tokens

This is the easiest episode to explain and probably the most memorable.

A simple request led to an expensive response that missed the goal.

**What I learned.** Tool selection matters as much as model choice. When I ask for an image and the agent edits an app, all that effort gets me no closer to the result.

---

## 4. Overall findings

| Metric | Result |
|---|---:|
| Documented cases | **8** |
| Recorded runs | **49** |
| Minimum recorded usage | **1,900,113 tokens** |
| Projects with confirmed end-to-end acceptance | **0/8** |

### Run status

| Status | Runs |
|---|---:|
| Complete | 2 |
| Partial | 18 |
| Failed | 20 |
| Paused | 8 |
| Canceled | 1 |

The two completed runs are individual execution statuses. Neither establishes acceptance of a whole project.

Detailed usage was missing for 21 of the 49 runs. The token count represents a recorded minimum. Actual usage may have been higher.

### Selected overall performance indicators

| Dimension | Observed performance |
|---|---|
| Prompt Wizard | 🟩🟩🟩🟩🟩🟩🟩🟩🟩⬜ 9/10 |
| Creativity | 🟩🟩🟩🟩🟩🟩🟩🟩⬜⬜ 8/10 |
| Visual prototyping | 🟩🟩🟩🟩🟩🟩🟩🟩⬜⬜ 8/10 |
| JSON generation | 🟨🟨🟨🟨🟨🟨🟨⬜⬜⬜ 7/10 |
| Transparency | 🟨🟨🟨🟨🟨🟨🟨⬜⬜⬜ 7/10 |
| Technical diagnosis | 🟨🟨🟨🟨🟨🟨⬜⬜⬜⬜ 6/10 |
| Subtask management | 🟧🟧🟧🟧🟧⬜⬜⬜⬜⬜ 5/10 |
| Verification | 🟧🟧🟧🟧⬜⬜⬜⬜⬜⬜ 4/10 |
| Immersive development | 🟧🟧🟧🟧⬜⬜⬜⬜⬜⬜ 4/10 |
| Collaborative orchestration | 🟥🟥🟥⬜⬜⬜⬜⬜⬜⬜ 3/10 |
| Business rule validity | 🟥🟥🟥⬜⬜⬜⬜⬜⬜⬜ 3/10 |
| Incremental maintainability | 🟥🟥🟥⬜⬜⬜⬜⬜⬜⬜ 3/10 |
| Context efficiency | 🟥🟥⬜⬜⬜⬜⬜⬜⬜⬜ 2/10 |
| Cloud reliability | 🟥🟥⬜⬜⬜⬜⬜⬜⬜⬜ 2/10 |
| Native multimedia generation | ⚪ Unconfirmed |
| Advantage over Codex | ⚪ No equivalent benchmark |

These scores reflect our qualitative assessment of these experiments. They don’t measure universal product performance.

---

## 5. How this work relates to JobTree AI

We explored different ways to build JobTree. Only some of those ideas led to product features.

| Element | Relationship to JobTree |
|---|---|
| Aurora Logistics | Independent orchestration experiment. |
| Skill Lab | Professional assessment add-on prototype. |
| Skill Lab Immersive | Exploration of a companion experience. |
| First Day | Storytelling experiment. |
| Último Turno | Attempt to approximate our existing experience. |
| Operations Lab | Business simulation prototype. |
| WMS Workspace | Business application research. |
| Multimedia | Independent capability test. |

**We have no record of any of these Shelled deliverables making it into the final version of JobTree AI in full.**

The contributions we could verify were mainly experimentation, discovering possibilities, building prototypes and evaluating alternative architectures.

We built JobTree’s original 3D experience independently of Shelled.

---

## 6. What I could verify

| Test | Verified | Still unverified |
|---|---|---|
| Aurora Logistics | Partial deliverables from Operations and Finance. | Audit, consolidation and acceptance of the complete package. |
| Skill Lab | I completed 15 challenges and received JSON results. | Assessment validity. Four skills counted as demonstrated after irrelevant answers. |
| Skill Lab Immersive and First Day | Code changes and partial checks. | The complete story and its interactions. |
| Último Turno | I observed a dependency error, `THREE is not defined`. | Whether players could walk through the prototype warehouse. |
| Operations Lab | I ran two rounds and opened a partial report. | Validity of all rules and end-to-end tests. |
| WMS Workspace | I recorded interface deliverables and partial fixes. | The full inventory, hold and dispatch workflow. |
| Image test | Two files in a React app changed. | Delivery of a standalone image. |

## 7. My takeaway

I kept testing after the first failure. I changed the requests, adjusted the scope and moved from a video game to operations, where I could play rounds and question the results. That helped me see what Shelled contributed. It got me to a prototype I could test. It also forced me to separate three things demos often blur together. Seeing an interface, completing a task and checking whether a decision makes sense each require their own evidence.

The most useful test for JobTree was simple. I gave the simulator an answer or state it should reject and watched what happened. That gave me something concrete to fix and report as feedback.
