# Fetch.ai in JobTree: what if AI could show you where it read that?

**Merry Shipmas 2026 · Behind the scenes · Cristian Geerken**

From finding opportunities by skill to practicing an interview at a virtual company, here’s our journey with ASI:One and Agentverse, from early tests to what we could verify in JobTree World. Historical figures describe specific snapshots. The service’s current state may differ.

## 1. How it started

I wanted to solve a specific problem. Someone might spend years reorganizing processes, training teams and automating tasks without knowing which job title to type into a search box. If they type “consultant” and see one listing, is demand low? Did they choose the wrong keyword? Or could the search engine barely see the market?

At first we tried to answer the user’s question better. Then we changed the question. What might we discover if we started with what people had done, searched across sources and showed exactly which part of each listing matched their experience?

That ambition led us to use Fetch.ai in three distinct ways. ASI:One provided models to interpret and review information. Agentverse and the chat protocol gave JobTree an identity people could message from outside the app. In World, the model played characters at a virtual company. Each integration had its own definition of success.

## 2. Timeline

### Stage one — From a phrase to a tree

Early versions of JobTree combined a catalog with a planner. ASI1 Mini could turn a query into search terms and suggest a career direction. The software handled job boards, geography and presentation. Local alternatives were available if interpretation failed.

The first lesson was uncomfortable. Even a well-written query could return very few listings. One test turned up six results for digital transformation consulting in Argentina. Another found one related to Business Intelligence Manager. Those were observations from individual sessions. Treating them as Argentine labor market statistics would have been a mistake.

In Pro, we deliberately designed Discover to search titles and descriptions by keyword without spending a model call reinterpreting every query. Users retained control of their terms. We also collapsed the intro when a search began because results were appearing below the fold where people couldn’t see them.

### Stage two — Beginner, profiles and guidance

Conversational mode let people start with their circumstances, such as being a student, having work experience or wanting to change fields. Mini handled several distinct tasks. It could identify skills in text, rank existing suggestions and help formulate guidance from the profile we assembled. The interface managed questions, choices and navigation.

Trouble arose when plausible answers passed for evidence. Mentioning a tool, seeing a team use it and using it independently are three different claims. That’s why we cared about permitted vocabulary, response validation and letting users correct their profiles.

JobTree owns the Beginner chat bubble in Pro and the browser’s conversation history. The external ASI:One chat has a separate conversation. We have no basis for claiming they automatically share résumés or memory.

### Stage three — Express and search waves

The browser read the PDF and retained signals, time periods and references to the text. Optional interpretation with Mini could suggest paths and connect responsibilities to job titles. Once the user chose a path, the search grouped requests into batches and combined the index with Radar and available sources. A second model pass could review potential matches in the context of the person’s career.

Users wanted to see results while research continued. That led to waves of searches, a control for exploring more sources and partial results. The ×20 intensity setting governed effort. We had no evidence that it produced twenty times as many unique listings.

In one session, the interface itself reported “HTTP 500,” zero of four batches received and zero queries reported. The local profile had loaded. The failure occurred during result retrieval, and that screen couldn’t establish whether the model was responsible. We worked on making the search engine and indexed history work together. We saw a qualitative recovery afterward. We still need repeated latency and coverage tests by country.

Classification posed another problem. A job could be close in day-to-day duties but far away in seniority, education, leadership or years of experience. The tree needed to show that distance instead of automatically hiding every imperfect opportunity. Training and certification recommendations remained a weak point. We lack measurements to establish that all recommendations are relevant.

### Stage four — Separating web retrieval from analysis

We isolated the experiments in empleo.html and laboratorio.html. The lab started with PDF reading, a Mini credential and our geographic research into job boards. We wanted to control which posting each agent read and prevent independent searches from mixing evidence.

Our first proposal assigned three portals per wave to nine Mini agents, three ASI1 supervisors and one Ultra. Delays pushed us to simplify. We tested having Mini agents analyze listings while a supervisor focused on duplicates. Later we moved deeper review into index preparation. That first design was a hypothesis. Adding those agents to later teams would wrongly imply they all worked together.

There’s an important exception. JobTree’s resource research chat includes a route that uses Mini’s web_search tool. The lab and farm use their own readers and send limited material for analysis. It would be inaccurate to say we disabled AI web access throughout JobTree.

### Stage five — Investigating missing listings

Our goal of getting wait times close to ten seconds changed the architecture. Visiting thousands of pages after each résumé arrived was expensive and fragile. We started building an index before users arrived. Ten seconds was a product target. We never established a worldwide guarantee.

The initial diagnostic dataset contained 1,212 records and 60 reader IDs in mini_diag. When problems surfaced, we developed hypotheses, tested them, tried recovery strategies, recovered links and reread pages. A hypothesis about a source became useful only when a reader could retrieve a usable listing.

A later snapshot contains 1,283 geographic references, 1,269 distinct URLs and 53 nonempty country codes. One URL can serve multiple countries. The requested order was country, region, continent and finally legacy sources. The inventory alone can’t establish that every search followed that order or that coverage was adequate in all 53 markets.

### Stage six — The farm and the work nobody could see

The farm separated tasks we had previously bundled into one search.

1. **Discovery.** Local processes scan sources and organize links. HTTP readers fetch text. A network failure alone doesn’t mean a vacancy has expired.
2. **Indexing.** Mini interprets postings in batches. The software handles structure, dates, duplicates and storage. A posting without an explicit publication date should never inherit the date we read it.
3. **Enrichment.** We revisit incomplete records to find company details, location, language, work arrangements, dates and requirements. Deep review shares resources with other tasks.
4. **Quality.** Mini agents examine publication date, vacancy status, work arrangements and requirements separately. Each judgment must retain the relevant passage from the listing so someone can review it.
5. **Supervision.** ASI1 checks the judgments. Local rules validate quotes and structure. Outcomes split into confirmation, rejection and further review.
6. **Second review.** Ultra handles escalations and distinguishes confirmation, disagreement and insufficient evidence.
7. **Return to source.** A queue asks readers to look for additional information. A new evidence signature can reopen the case. The system records inaccessible pages and unchanged results.
8. **Storage and maintenance.** The base index syncs through one process and validated judgments follow their own path. Periodic scans and vacancy status checks help maintain the catalog. The dashboard monitors queues, activity and errors.

The local jobs and synced6 records contain 7,977 rows each. To count vacancies still open in Supabase today, we’d need to query the remote database and check the dates. A historical sync marker can’t answer that question.

### Stage seven — A dashboard full of red

I wanted to see which agents worked hardest and which sat idle. The dashboard revealed something more interesting. Sixty cards could show agents as available while a handful of readers searched for evidence. Supervisors might be caught up while another stage accumulated work.

We added idle timers, queue states, alerts, retries and local process monitoring. Turning a card red based on time alone could prompt unnecessary restarts. An empty queue, a missing signal and a team blocked with pending cases each call for a different response. We also considered reducing load during temporary errors.

**Operational limit.** The farm relies on its host machine. A launcher and local watchdog can recover processes while the machine is on. Hosting the external chat separately won’t keep the farm running during a shutdown.

### Stage eight — JobTree as a public Fetch.ai agent

We registered a persistent identity, published the chat protocol manifest and connected the mailbox. The December 16 technical log records success with the Almanac API and a funding issue in a separate contract operation. The agent responded in ASI:One.

One real test involved clicking the default suggestion asking what the agent was created to do. JobTree asked for a catalog role and a country. Technically, it answered. For someone just discovering the product, it missed the first chance to explain why it was useful.

We added an introduction with examples, instructions for comparing results and a link to Express. The homepage gained a prominent way to search without a résumé. We still needed to confirm that the short handle and suggested prompts appeared publicly. The agent’s display name and long address are distinct.

The agent code uses rules to interpret terms, manage conversation state, search, rank and compare. A reply routed through ASI:One doesn’t establish that every message used Mini inference. We also separated web user records, message transport and agent-specific telemetry. A working web counter alone tells us nothing about external chat users.

### Stage nine — V5 brings Mini into the virtual company

The same model family took on a different challenge. In JobTree World, users can speak with characters in sales and the warehouse or practice an interview. The right response depends on whether the character is a supervisor, a logistics employee or an operator. Code defines each identity. That doesn’t mean each one runs as a separate always-connected process.

The interview uses a Mini service to build a plan, classify skills, propose questions and help formulate feedback. The server manages sessions, turns, clarifications, topic coverage and structured response validation. Specific paths support bilingual processing and translation. The service we checked had a limit of 30 responses.

The web engine controls geometry, movement and scene rules. A character can explain an incident, but permission to load a batch must depend on the game’s operational state. Luxor and Shelled each have their own integration story.

During the V5 production check, we opened the street scene and the character and interview status endpoints returned HTTP 200 with ASI enabled. That check stops short of a complete 30-turn production interview. Sessions live in process memory. Switching instances or restarting the process can interrupt continuity.

## 3. Three moments worth telling

### The day increasing intensity stopped being the answer

Results for a business intelligence director still looked thin after we increased intensity. In another session, the counter showed zero results because no batches had arrived. The same number on screen could mean opposite things. We needed to show how many sources responded, what made it through the filters and what was still pending.

### Even the strongest supervisor could say “insufficient evidence”

Ultra received 8,231 escalated judgments. It recorded insufficient evidence in 2,760. Improving those outcomes meant revisiting the posting to look for a new passage. The return queue itself had 7,555 records, with just 8 marked as resubmitted. The datasets cover different populations. We can’t attribute all 7,555 returns exclusively to those 2,760 judgments.

That may be the most useful product finding. Before paying to read the same input again, check whether the page changed, whether the reader saw the whole page and whether it actually contains the information we need.

### When the agent answered but still didn’t help

The suggested public chat prompt asked what the agent was for. Its first reply required knowing a catalog job title. We taught it to explain what it could do, offer examples and carry on a conversation. For a student unfamiliar with job titles, that first reply determines whether they can get started.

## 4. Numbers and how to interpret them

### What we used and in what proportions

In a local farm snapshot from December 16–17, 2026, I recorded 44,737 usage entries totaling 27,924,571 tokens. Mini accounted for 88.2% of tokens. We reserved ASI1 and Ultra for review. These figures cover that analysis workflow during that window. They exclude the public chat and don’t cover JobTree’s entire history or all of V5. They measure neither billed cost nor accuracy.

### How many worked concurrently

We reconstructed local start and end intervals. At each timestamp, we subtracted finished tasks before adding new ones. We included failed attempts.

| Log | Attempts | Recorded errors | Peak overlapping intervals |
|---|---:|---:|---:|
| Indexing · calls5 | 27,182 | 732 | 120 |
| Main enrichment · mini7 | 1,357 | 76 | 120 |
| Quality · farm8calls | 12,677 | 1,277 | 60 |

**Combined peak across those three tables: 140 intervals.** At one observed peak, 120 indexing intervals overlapped with 20 quality intervals. All three queues had at least one interval active at the same time for about 13.76 seconds in total. We excluded deep review, diagnostics, supervision, HTTP readers and other queues. These intervals measure client-side activity, including waiting and processing. The provider’s internal concurrency is unknown.

Web readers retrieve pages and sync processes write data. Counting either as inference would be misleading. Adding 120 + 120 + 60 also wouldn’t justify claiming that 300 models ran continuously.

### Quality outcomes

| Stage | Recorded states |
|---|---|
| Quality Mini | 16,240 tasks ready across 7,977 IDs. Publication date 7,977, vacancy status 3,610, requirements 3,845 and work arrangements 808. |
| ASI1 supervisor | 16,577 judgments. Confirmed 7,347, rejected 999 and referred 8,231 for review. |
| ASI1 Ultra | 8,231 judgments. Confirmed 2,132, recorded 3,339 disagreements and found insufficient evidence in 2,760. |
| Return to posting | 7,555 records. Unchanged 5,698, inaccessible 1,236, unverifiable 410, blocked 203 and resubmitted 8. |

Each stage retains different information. One listing can have multiple aspects reviewed and acquire different evidence signatures over time. These totals don’t track unique candidates through a funnel. “Confirmed” describes a judgment about one aspect. It doesn’t mean an employer personally verified the vacancy or that the entire listing is current. We still need an independent, human-labeled sample to estimate accuracy, false positives and omissions.

### Two recorded public chat timings

The December 16 technical report documented 6.33 seconds to compare the first and third results in Spanish and 6.78 seconds to search for remote logistics jobs in Argentina. Timing ran from pressing Enter to detecting a reply, including automation overhead. The Argentina query returned three related roles with unconfirmed availability. We have no reliable timing for the first message. Two measurements don’t establish an average or guarantee the same speed in Express.

## 5. Where Fetch.ai contributed

| Flow | Fetch.ai contribution | JobTree’s role and limits of the evidence |
|---|---|---|
| Home and language selection | Access to the external agent | Local navigation, translations and video. |
| Express · input | Optional Mini interpretation of signals | Local PDF or text reading. Remote analysis receives selected information when enabled. |
| Express · search | Mini suggests paths and reviews matches | Batches, indexes, job boards, deduplication and partial results. |
| Express · Alex’s profile | Simulation requires no model call | Archived listings, selected skills, deterministic highlights and counts. |
| Beginner | Mini helps with guidance and identifying skills | Guided interface, decisions and browser storage. |
| Pro · Discover | Keyword search without AI | Matching and market filters. The earlier planner follows a separate path. |
| Pro · profile, comparison and tree | Mini can interpret skills, reorder paths and review a selection | The app controls the catalog, evidence, gaps, views and simulations. |
| Jobs and training chat | Mini with web search on the research path | Filtered job queries can go straight to Radar. Check links and certificates. |
| Lab | Mini analyzes retrieved text under successive supervision strategies | Readers choose sources and retrieve content. |
| Farm | Mini, ASI1 and Ultra depending on stage | Our own queues, retries, monitoring, database and dashboard. |
| Agentverse and ASI:One | Identity, protocol, mailbox and public channel | JobTree agent with rules, session memory and Radar. |
| World · sales and warehouse | Mini generates contextual character dialogue | The engine controls scene state and operational rules. |
| World · interview | Mini helps plan, ask questions, translate and give feedback | The server handles sessions, validation, topic coverage and limits. |
| Visits and metrics | API usage and agent signals when available | The Merry Shipmas web counter is independent of billing and agent messages. |

## 6. What we learned and what we still need to measure

Our biggest gain was assigning distinct tasks to each model and recording when evidence fell short. Our biggest weakness was the gap between the volume of technical activity and the number of useful decisions it supported for users.

For the next evaluation, I’d choose a fixed set of synthetic profiles and listings with known answers. I’d compare local rules, Mini, Mini plus ASI1 and the full workflow with Ultra. For each country and occupational family, I’d measure time to first valid listing, share of expired vacancies, accurate quotes, mandatory requirements mistaken for preferences and cost per confirmed correction. In World, I’d test session continuity, bilingual conversations and whether character dialogue agrees with scene state.

I’d add a control group for returns. When a listing is unchanged and the same reader has already failed, record the cause and wait for a source change. The eight observed resubmissions warrant investigating this workflow before increasing concurrency. They don’t prove that eight listings were corrected.

## 7. What I took away from Merry Shipmas

I wanted people to describe what they can do without having to know the name of the job they’re looking for. I learned that the system needs to recognize missing information, tell the user and go back to the source when it’s worthwhile. The same principle helped when we brought Batán into the interview. AI can ask a good follow-up question, but it shouldn’t invent experience missing from a résumé or decide what happens in the scene.
