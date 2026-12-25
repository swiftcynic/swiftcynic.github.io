import type { ReactNode } from "react";
import { Equation, Tex, tex } from "@/components/Tex";

// The report's algorithms, laid out like LaTeX's algorithm environment. Server component (see Tex.tsx).
// Anything inside <Added> is shown only when AlgoDiff is set to "With academic steps".

const r = String.raw;

function Line({ n, indent = false, children }: { n?: number; indent?: boolean; children: ReactNode }) {
  return (
    <li className={indent ? "is-indent" : undefined}>
      <span className="fs-algo-n">{n && `${n}:`}</span>
      <div>{children}</div>
    </li>
  );
}

const Added = ({ children }: { children: ReactNode }) => <mark className="fs-added">{children}</mark>;

/** Fig. 5.1 of the report, plus the Fig. 5.4 additions. */
export function PpoClip() {
  return (
    <div className="fs-algo">
      <p className="fs-algo-title">
        <strong>Algorithm 1</strong> <span className="fs-only-vanilla">PPO-Clip</span>
        <span className="fs-added">Optimised PPO-Clip with academic steps</span>
      </p>
      <ol>
        <Line n={1}>
          {tex(r`Input: initial policy parameters $\theta_0$, initial value function parameters $\phi_0$`)}
          <Added>{tex(r`, academic steps $K$, academic rewards $\hat{R}$`)}</Added>
        </Line>
        <Line n={2}>
          <strong>for</strong> <Tex>{r`k = 0, 1, 2, \dots`}</Tex>
          <Added>
            <Tex>{r`,\, K`}</Tex>
          </Added>{" "}
          <strong>do</strong>
        </Line>
        <Line n={3} indent>
          {tex(r`Collect set of trajectories $\mathcal{D}_k = \{\tau_i\}$ by running policy $\pi_k = \pi(\theta_k)$ in the environment.`)}
        </Line>
        <Line n={4} indent>
          {tex(r`Compute rewards-to-go $\hat{R}_t$.`)}
        </Line>
        <Line n={5} indent>
          {tex(r`Compute advantage estimates, $\hat{A}_t$ (using any method of advantage estimation) based on the current value function $V_{\phi_k}$.`)}
        </Line>
        <Line n={6} indent>
          Update the policy by maximizing the PPO-Clip objective:
          <Equation
            wide={r`\theta_{k+1} = \arg\max_{\theta} \frac{1}{|\mathcal{D}_k|T} \sum_{\tau \in \mathcal{D}_k} \sum_{t=0}^{T} \min\left( \frac{\pi_\theta(a_t|s_t)}{\pi_{\theta_k}(a_t|s_t)} A^{\pi_{\theta_k}}(s_t, a_t),\;\; g(\epsilon, A^{\pi_{\theta_k}}(s_t, a_t)) \right),`}
            narrow={r`\begin{aligned} \theta_{k+1} = {}& \arg\max_{\theta} \frac{1}{|\mathcal{D}_k|T} \sum_{\tau \in \mathcal{D}_k} \sum_{t=0}^{T} \\ & \min\biggl( \frac{\pi_\theta(a_t|s_t)}{\pi_{\theta_k}(a_t|s_t)} A^{\pi_{\theta_k}}(s_t, a_t), \\ & \qquad g(\epsilon, A^{\pi_{\theta_k}}(s_t, a_t)) \biggr), \end{aligned}`}
          />
          typically via stochastic gradient ascent with Adam.
        </Line>
        <Line n={7} indent>
          Fit value function by regression on mean-squared error:
          <Equation
            wide={r`\phi_{k+1} = \arg\min_{\phi} \frac{1}{|\mathcal{D}_k|T} \sum_{\tau \in \mathcal{D}_k} \sum_{t=0}^{T} \left( V_\phi(s_t) - \hat{R}_t \right)^2,`}
            narrow={r`\begin{aligned} \phi_{k+1} = {}& \arg\min_{\phi} \frac{1}{|\mathcal{D}_k|T} \sum_{\tau \in \mathcal{D}_k} \sum_{t=0}^{T} \\ & \left( V_\phi(s_t) - \hat{R}_t \right)^2, \end{aligned}`}
          />
          typically via some gradient descent algorithm.
        </Line>
        <Line n={8}>
          <strong>end for</strong>
        </Line>
      </ol>
    </div>
  );
}

/** Fig. 5.3 of the report. */
export function AcademicIterations() {
  return (
    <div className="fs-algo fs-added">
      <p className="fs-algo-title">
        <strong>Algorithm 2</strong> Academic iterations (the new outer loop)
      </p>
      <ol>
        <Line n={1}>
          {tex(r`Input: number of academies $n$, reward sequence $\hat{R}$, observed values $\max$ and $\min$, iteration sequence $T(n)$`)}
        </Line>
        <Line n={2}>
          Initialize academies:
          <Equation
            wide={r`K = \left\{ {\min} + (x - 1)\,\frac{\max - \min}{n - 1},\;\; x \in \{1, 2, \dots, n\} \right\}`}
            narrow={r`\begin{aligned} K = \biggl\{ & {\min} + (x - 1)\,\frac{\max - \min}{n - 1}, \\ & x \in \{1, 2, \dots, n\} \biggr\} \end{aligned}`}
          />
        </Line>
        <Line n={3}>
          <strong>while</strong> {tex(r`iterations in $1, 2, 3, \dots, T(n)$`)} <strong>do</strong>
        </Line>
        <Line indent>
          <strong>Optimised PPO-Clip</strong>
          <Tex>{r`(\hat{R}, K)`}</Tex>
        </Line>
      </ol>
    </div>
  );
}

/** The clip function g that line 6 relies on, as defined in the source the report cites (OpenAI Spinning Up). */
export function ClipDefinition() {
  return (
    <div className="fs-algo-where">
      {tex(r`In line 6, $g$ is the clip from Figure 4. It caps how much an action with advantage $A$ can add to the objective:`)}
      <Tex block>{r`g(\epsilon, A) = \begin{cases} (1 + \epsilon)\,A & \text{if } A \ge 0 \\ (1 - \epsilon)\,A & \text{if } A < 0 \end{cases}`}</Tex>
    </div>
  );
}
