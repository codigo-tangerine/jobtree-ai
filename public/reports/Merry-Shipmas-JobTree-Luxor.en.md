# Luxor in JobTree World: from remote viewer to shift audit

**Merry Shipmas 2026 · Behind the scenes · Cristian Geerken**  
**Tests conducted December 17–19, 2026.** Here’s how we tested Luxor in JobTree World, what ran in the sandbox, what the browser still handled and what we couldn’t verify on the public site.

## 1. Our starting question

I didn’t want to put Luxor on a diagram just because it was one of the power-ups. What work made sense to **move off the web app** and onto a Linux machine in the cloud? A browser and an ordinary server can already handle a player making a choice and JobTree saving the result.

We explored a simulated company with absences, holidays, employees and staffing decisions. We discussed sharing a base machine to avoid starting a Linux instance per person, and resuming or branching an operation from a common starting point. These ideas helped shape the product. **We didn’t implement** a payroll simulator, a multiuser system or an Aurora branching test.

## 2. First test: running Aurora inside Luxor

I ran the Luxor CLI from WSL with a test sandbox configured for **1 vCPU, 1 GiB of RAM and 5 GiB of disk space**, with a **10-minute compute limit**. I served `aurora.html` on Linux inside the sandbox and verified the integrity of the served file. The engine ran, logged a count and gave me a PNG of the scene.

**A screenshot left the interaction question open.** The remote viewer had too much latency for the navigation we wanted. I couldn’t verify that it registered clicks reliably enough to use. Network access was also restricted. I couldn’t resolve or reach Shelled from that machine. This finding applies to **that configuration and that test**. Luxor worked independently. We couldn’t demonstrate a connection to Shelled.

We made a decision. **Players wouldn’t have to log into Ubuntu.** The street, office, camera, controls and simulation would run in the browser as JobTree World pages. The sandbox could perform a specific task and return a file or result. We could avoid keeping a VM open per visitor or making every interaction wait for a remote call.

## 3. Second test: prepare ahead of time, load when needed

We split the warehouse into two acts. The first starts with materials the browser can build locally. For the second, I prepared a texture atlas for the floor and metal surfaces in Luxor, exported it as lossless WebP and served it later as a static JobTree file.

| Floor and metal atlas measurement | Result |
| --- | ---: |
| Dimensions | 576 × 384 px |
| Equivalent PNG | 217,412 bytes |
| Lossless WebP used | 137,610 bytes |
| File size reduction | 79,802 bytes, about **36.7%** |
| Image comparison | Verified pixel for pixel |

The file is `luxor-floor-metal.bd90dce8.webp`. When the shift starts, the browser begins loading it without blocking play. In Act 2 it applies the atlas if available. Otherwise it keeps the procedural materials. I verified that the browser fetched the asset at the start and tested texture application in isolation. **I didn’t measure how many seconds this saved in a full session with a cold cache.**

I also tested advance packaging for other areas. Here’s what I found in the code snapshot I reviewed.

| Area | What Luxor prepared | What JobTree still handles |
| --- | --- | --- |
| Sales | The current CSS matched the gzip package prepared earlier. The current JS had changed since packaging. | The browser requests the preload. The local Node server compresses the new JS. The scene can run without an active VM. |
| Interview | The gzip package for Batán’s shared mesh matched the file I checked. The current office module differed from the earlier version. | When players check in with Lucía, the browser prepares the office and character as they walk. It builds the geometry locally. |
| Warehouse | WebP floor and metal atlas prepared before play for Act 2. | The browser downloads, adjusts and applies the asset, keeping the local materials if it never arrives. |

**What this establishes.** Generating or compressing an asset in Luxor tells us who prepared it. It doesn’t show that Luxor serves the page, loads the map during play or draws the scene. We’d need separate measurements to establish a performance gain.

## 4. Third test: asking Luxor to check the end of a shift

The clearest use case was **optional reconciliation** at the end of the warehouse’s second act. JobTree moves the conveyor and handles gameplay locally. The remote audit compares outcomes. It can’t authorize a load or change the score.

Here’s how the local demo works.

1. The closing screen offers **Reconcile with Luxor** when you use the launcher that enables it.
2. The app sends five fictional records to `POST /api/luxor/dispatch`. Each includes a batch, expected destination, confirmed arrival and diversion count. Résumés, aliases, chat and real business data stay out of the request.
3. Node validates the request and uses WSL and the CLI to resume the test sandbox.
4. A small Python script runs inside Linux. It compares expected destinations with arrivals, separates reconciled batches from pending ones and counts diversions.
5. The service validates the command output and returns the result with Luxor identified as the source. On shutdown it tries to pause the machine and verify its state. If the call returns no valid report, the service leaves reconciliation unconfirmed.

### What I actually saw in the test

We tested the connection from the local API to a **real Luxor sandbox** using a synthetic manifest. Here’s the response.

| Observation | Result |
| --- | --- |
| Batches evaluated | **5** |
| Reconciled | **4** |
| Arrival unconfirmed | **Batch 63** |
| Diversions recorded | **3** |
| Final sandbox state | **Pause confirmed** |

Diversions count recorded events or attempts. They don’t represent additional rejected batches. The test established the **local API → CLI → sandbox → local API** path. It **didn’t** establish that someone played through Act 2 and clicked the button in the final interface, or that Vercel runs the audit.

## 5. What each component can verify

These references apply to the local demo only.

| File or entry point | What it shows |
| --- | --- |
| `server/luxor-bake-floor-metal.py` | Generates the floor and metal atlas. |
| `public/world/predio/deposito/luxor-textures.mjs` and `game.js` | Asset download, application in Act 2 and local fallback. Diagnostic markers distinguish requesting the asset from applying it. |
| `server/luxor-sales/manifest.json` and `server/luxor-interview/manifest.json` | Identify earlier packages. Compare them with current files before assuming they’re up to date. |
| `server/world-preview.mjs` | Which file the server serves, which package it validates and where it mounts the local service. |
| `server/luxor-audit.mjs` | Five-batch contract, validation, CLI execution, sandbox output and pause. |
| `GET /api/luxor/dispatch/status` and `POST /api/luxor/dispatch` | Configuration status and reconciliation request. An enabled status alone can’t establish that an audit ran. |
| `PROBAR-LUXOR-CIERRE.bat` | Optional local demo launcher, usually on port 4291. The standard launcher is `PROBAR-V5.bat`. |

## 6. What I wouldn’t attribute to Luxor

- Luxor doesn’t render the street, interview, sales floor or warehouse live.
- It doesn’t control clocking in, the conveyor, the character’s arms, box approvals or shift scores. We discussed those ideas, but they weren’t in the code we tested.
- We couldn’t verify a connection to Shelled or any involvement in Batán’s chats. AI dialogue uses a separate integration.
- The viewer didn’t work for **our** walkthrough under the conditions tested. Other sandbox setups may support interactive remote 3D.
- We have no measured cost per user or shift and no latency guarantee. Estimated machine uptime guided our decision to avoid a VM per person. Those estimates aren’t a bill.

## 7. My takeaway

**The web app simulates the shift. Luxor checks the outcome.** Luxor can also prepare an asset before play for the web app to serve later. Those are two distinct jobs worth showing separately.
