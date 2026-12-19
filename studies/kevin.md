# Kevin AI Builder · When a successful request still fails

[Project index](../README.md) · [Other application trials](applications.md)

**August–September 2026** · Local language model, Java and Fabric

I tested whether a building assistant could turn a request into a usable structure. I reviewed its questions, checked plans against the selected area, and inspected the result after the build finished. The runs below exercised different parts of the system.

## A build that needed a walk-through

One four-storey design had a 40 × 40 footprint and a height of 18. Its six stages finished after 11,621 recorded operations. When I inspected the structure, I found no stairs to the roof. The completion count measured how much work the builder executed. It could not tell me whether someone could reach the roof.

In a different terrain test, the assistant asked a question before planning a building on a steep site. After clarification, it kept the choice of a split-level design with raised supports in a 24 × 18 × 8 plan.

## Following a request through the system

On 5 September, I repeated a local model test and checked each stage of the response. Four calls completed during one run, including repair attempts.

| Check | Observed result | Why it matters |
| --- | --- | --- |
| Did the endpoint respond? | 4 of 4 returned HTTP 200 | The client reached the model. |
| Could the application read the response? | All four parsed as JSON | The document structure was readable. |
| Did the responses satisfy the required schema? | 0 of 4 validated | The builder could not use any response as submitted. |
| Did the build finish? | The run failed after two repair attempts and a fallback | A response alone could not satisfy the request. |

The four calls belonged to one run. They do not estimate an overall model success rate.

## A regression test I would add

Start with a small test building whose ground-floor entrance connects to a roof landing. Check for a continuous walkable route between them. Then remove the only connecting staircase and repeat the check. The first layout should pass and the second should identify the unreachable landing, even if both construction queues finish.

This is a proposed test. The observations above come from the original test conversations. The implementation and generated worlds are unavailable for independent replay, so this case study covers my testing and review only.
