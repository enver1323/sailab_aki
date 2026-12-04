import React, { useState } from "react";
import {
  Legend,
  Line,
  LineChart,
  ReferenceArea,
  Tooltip,
  XAxis,
  YAxis,
  Label,
  ResponsiveContainer,
} from "recharts";
import { COLORS, getDayAxisKey, getWindowBands, WINDOW_COLORS } from "@/components/utils/graphUtils";
import { StarDot } from "@/components/graphs/atomic/LRPStarDot";
import { makeDaySlotLookup, makeSlotAxisTick, SLOT_AXIS_HEIGHT, SLOT_CHART_MARGIN } from "@/components/graphs/atomic/SlotAxisTick";
import { ModelWindow, RangeEntry } from "@/types/patientDetails";
import { DateTooltip } from "@/components/utils/GraphTooltip";
import { getGraphEvaluator } from "@/utils/evaluation"
import { GraphClickSyntheticEvent, GraphPayload } from "@/types/evaluation"


type PredictionGraphProps = {
  data: Array<RangeEntry>;
  modelWindow?: ModelWindow | null;
};

const RangeGraph: React.FC<PredictionGraphProps> = ({ data, modelWindow }) => {
  const height = 400;

  const windowBands = getWindowBands(modelWindow, getDayAxisKey);
  const slotAxisTick = makeSlotAxisTick(makeDaySlotLookup(data, getDayAxisKey));

  const allDataKeys = data.length > 0 ? Object.keys(data[0]) : [];
  const dataColumns = [];
  const lrpColumns = [];

  for (const k of allDataKeys) {
    if (k in { day: true, slot: true, date: true }) continue;
    if (k.substring(k.length - 3) === "lrp") lrpColumns.push(k);
    else dataColumns.push(k);
  }

  const graphEvaluatior = getGraphEvaluator()

  const clickHandler = (payload: any, event: GraphClickSyntheticEvent) => {
    payload.activePayload = (payload.activePayload || []).filter((item: {name: string}) => item.name !== 'creatinine')
    graphEvaluatior(payload, event)
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart
        margin={SLOT_CHART_MARGIN}
        data={data.map((item) => ({
          ...item,
          tick: getDayAxisKey(item),
        }))}
        onClick={clickHandler}
      >
        <YAxis yAxisId="value" tickCount={5} />
        <XAxis dataKey="tick" interval={0} tick={slotAxisTick} height={SLOT_AXIS_HEIGHT}>
          <Label value="입원 후 일수" position="top" style={{ textAnchor: "middle" }} />
        </XAxis>
        {windowBands.map(({ key, x1, x2, fill, label }) => (
          <ReferenceArea
            x1={x1}
            x2={x2}
            key={`window_${key}`}
            fill={fill}
            fillOpacity={0.55}
            yAxisId="value"
          >
            {label ? (
              <Label value={label} position="center" fill={WINDOW_COLORS.futureText} fontSize={14} />
            ) : null}
          </ReferenceArea>
        ))}
        {dataColumns.map((col, id) => (
          <Line
            yAxisId="value"
            name={col}
            dataKey={col}
            type="linear"
            stroke={COLORS[id]}
            strokeWidth={3}
            key={col}
            fill={COLORS[id]}
            connectNulls
          />
        ))}
        {lrpColumns.map((col, id) => (
          <Line
            yAxisId="value"
            dataKey={col}
            dot={<StarDot />}
            key={col}
            stroke={COLORS[id]}
            strokeWidth={3}
            legendType="none"
          />
        ))}
        <Legend
          layout="horizontal"
          align="center"
          verticalAlign="bottom"
          wrapperStyle={{
            fontSize: 13,
          }}
        />
        <Tooltip contentStyle={{ fontSize: 14 }} content={<DateTooltip />} />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default RangeGraph;
