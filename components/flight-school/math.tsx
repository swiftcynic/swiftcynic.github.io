import { Tex, tex } from "@/components/Tex";
import type { Stage } from "./SystemFlow";

// Every formula the interactive figures need, typeset on the server and handed to them as props (see Tex.tsx).

const r = String.raw;

export const clipMath = {
  dek: tex(
    r`PPO compares how likely an action is under the new policy versus the old one (the ratio $r$). If the action turned out better than expected (advantage $A > 0$) it pushes $r$ up, but only to $1 + \epsilon$. Past that, the red line goes flat and the gradient vanishes.`,
  ),
  good: tex("Good action ($A > 0$)"),
  bad: tex("Bad action ($A < 0$)"),
  eps: <Tex>{r`\epsilon =`}</Tex>,
  ratio: tex(r`Probability ratio $r = \dfrac{\pi_{\text{new}}(a|s)}{\pi_{\text{old}}(a|s)}$`),
  source: tex(
    r`The PPO-Clip objective from Fig. 5.1 of the report (after OpenAI Spinning Up), for a single action with $|A| = 1$. $\epsilon = 0.2$ is the common default.`,
  ),
};

export const radiusMath = {
  n: { 3: <Tex>n = 3</Tex>, 5: <Tex>n = 5</Tex>, 8: <Tex>n = 8</Tex> },
  logFormula: <Tex>{r`K = 50\left(1 - \dfrac{\ln x}{\ln n}\right)`}</Tex>,
};

export const flowSource = tex("Redrawn from Fig. 5.2 of the report. $x$, $y$ and $z$ are the trainer's buffer, update and total-step settings.");

export const flowStages: Stage[] = [
  {
    k: "01",
    title: "Initialise",
    items: ["Environment", "Agent (model + memory)", "Memory buffer"],
    body: "Unity loads the desert, the plane spawns at the start line, and a fresh actor-critic network starts with random weights.",
  },
  {
    k: "02",
    title: "Gather trajectories",
    items: ["Get agent action", "Act on environment", "Save to memory", tex("Run for $x$ steps")],
    body: tex("The plane flies. Every step's observation, action, reward, log-probability and value estimate is written to memory until $x$ steps are stored."),
  },
  {
    k: "03",
    title: "Learning stage",
    items: ["Calculate advantages", "Discounted returns", "Sample from memory", tex("Run for $y$ updates")],
    body: tex("From memory, PPO computes how much better each action was than expected and runs $y$ clipped gradient updates on mini-batches."),
  },
  {
    k: "04",
    title: "Academic controller",
    items: ["Step provider", "Linear / log sequence generator", tex("Academic step $K$"), tex(String.raw`Academic reward $\hat{R}$`)],
    body: "The new piece. When the plane's performance clears the bar for its current academy, the controller promotes it to the next one: a tighter reward zone and a bigger reward, fed straight into the rewards in memory.",
    isNew: true,
  },
  {
    k: "05",
    title: tex("Complete $z$ steps?"),
    items: ["No → back to gathering", "Yes → stop and export the model"],
    body: "The loop repeats until the step budget is spent. In the report's main runs that was 500,000 steps, about 17 minutes of training each.",
  },
];
