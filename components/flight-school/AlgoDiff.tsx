"use client";

import { useState, type ReactNode } from "react";
import Figure from "./Figure";
import { Seg } from "@/components/case-study/ChartFrame";

/** Toggle around the typeset algorithms (Algorithms.tsx), which arrive pre-rendered as children. */
export default function AlgoDiff({ children }: { children: ReactNode }) {
  const [view, setView] = useState<"vanilla" | "academic">("academic");

  return (
    <Figure
      fig="Figure 6"
      title="The whole change to PPO fits in two highlighted lines"
      dek="Academic learning doesn't replace the algorithm. It wraps it: an outer loop picks the current academy, and PPO trains against that academy's reward rule. Toggle to see what changes."
      controls={
        <Seg
          label="Algorithm"
          value={view}
          onChange={setView}
          options={[
            { v: "vanilla", label: "Vanilla PPO-Clip" },
            { v: "academic", label: "With academic steps" },
          ]}
        />
      }
      source="Typeset from Fig. 5.1, 5.3 and 5.4 of the report. The definition of the clip function follows OpenAI Spinning Up."
    >
      <div className={`fs-algo-stack is-${view}`}>{children}</div>
    </Figure>
  );
}
