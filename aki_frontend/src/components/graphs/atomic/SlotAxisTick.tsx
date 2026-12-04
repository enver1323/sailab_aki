import { ReactElement } from "react";
import { DaySlot, SLOT_TIME_RANGES } from "@/components/utils/graphUtils";

export const SLOT_AXIS_HEIGHT = 44;
// Room on the right so the last slot's label is not clipped at the chart edge.
export const SLOT_CHART_MARGIN = { top: 5, right: 24, bottom: 5, left: 5 };

const TIME_FONT_SIZE = 11;
const DAY_FONT_SIZE = 12;
// Horizontal room "00:00–08:00" needs at TIME_FONT_SIZE; below it the shorter "00–08" is used.
const FULL_TIME_LABEL_MIN_SPACING = 68;

const getTimeLabel = (slot: number, spacing: number) => {
  const range = SLOT_TIME_RANGES[slot];
  if (!range) return `S${slot}`;
  if (spacing >= FULL_TIME_LABEL_MIN_SPACING) return `${range.start}–${range.end}`;
  return `${range.start.slice(0, 2)}–${range.end.slice(0, 2)}`;
};

export const makeDaySlotLookup = (
  data: Array<DaySlot>,
  getKey: (daySlot: DaySlot) => string
) => new Map(data.map(({ day, slot }) => [getKey({ day, slot }), { day, slot }]));

/**
 * X-axis tick for charts with one point per 8-hour slot: the slot's time range on the first row,
 * and "Day N" centred under the day's middle slot on the second row, with a divider between days.
 * Pass it with interval={0} and height={SLOT_AXIS_HEIGHT} so every slot is labelled.
 * It is a render function rather than a component so recharts keeps the same DOM nodes between renders.
 */
export const makeSlotAxisTick =
  (lookup: Map<string, DaySlot>, nSlots: number = 3) =>
  (props: any): ReactElement<SVGElement> => {
    const { x = 0, y = 0, payload, width = 0, visibleTicksCount = 1 } = props;
    const daySlot = lookup.get(String(payload?.value));
    if (!daySlot) return <g />;

    const { day, slot } = daySlot;
    const spacing = width / Math.max(1, visibleTicksCount - 1);
    const showDivider = slot === 1 && day > 1;

    return (
      <g transform={`translate(${x},${y})`}>
        {showDivider ? (
          <line
            x1={-spacing / 2}
            x2={-spacing / 2}
            y1={-8}
            y2={SLOT_AXIS_HEIGHT - 10}
            stroke="#c8c8c8"
          />
        ) : null}
        <text x={0} y={0} dy={9} textAnchor="middle" fill="#666" fontSize={TIME_FONT_SIZE}>
          {getTimeLabel(slot, spacing)}
        </text>
        {slot === Math.ceil(nSlots / 2) ? (
          <text
            x={0}
            y={0}
            dy={27}
            textAnchor="middle"
            fill="#333"
            fontSize={DAY_FONT_SIZE}
            fontWeight={600}
          >
            {`Day ${day}`}
          </text>
        ) : null}
      </g>
    );
  };
