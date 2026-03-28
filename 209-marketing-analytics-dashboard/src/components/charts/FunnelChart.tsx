"use client";

import {
  FunnelChart,
  Funnel,
  LabelList,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import { FunnelStep } from "@/lib/types";

interface Props {
  data: FunnelStep[];
}

export default function FunnelChartComponent({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <FunnelChart>
        <Tooltip />
        <Funnel dataKey="value" data={data} isAnimationActive>
          <LabelList position="right" fill="#000" stroke="none" dataKey="name" />
        </Funnel>
      </FunnelChart>
    </ResponsiveContainer>
  );
}
