import { ModelWindow } from "@/types/patientDetails";

export const COLORS = [
  '#0000FF',
  '#8A2BE2',
  '#A52A2A',
  '#DEB887',
  '#5F9EA0',
  '#D2691E',
  '#FF7F50',
  '#6495ED',
  '#DC143C',
  '#00008B',
  '#008B8B',
  '#B8860B',
  '#006400',
  '#A9A9A9',
  '#BDB76B',
  '#8B008B',
  '#556B2F',
  '#FF8C00',
  '#9932CC',
  '#8B0000',
  '#E9967A',
  '#8FBC8F',
  '#483D8B',
  '#2F4F4F',
  '#2F4F4F',
  '#00CED1',
  '#9400D3',
  '#FF1493',
  '#00BFFF',
  '#696969',
  '#696969',
  '#1E90FF',
  '#B22222',
  '#FFFAF0',
  '#228B22',
  '#FF00FF',
  '#DCDCDC',
  '#F8F8FF',
  '#FFD700',
  '#DAA520',
  '#808080',
  '#008000',
  '#ADFF2F',
  '#808080',
  '#F0FFF0',
  '#FF69B4',
  '#CD5C5C',
  '#4B0082',
  '#FFFFF0',
  '#F0E68C',
  '#E6E6FA',
  '#FFF0F5',
  '#7CFC00',
  '#FFFACD',
  '#ADD8E6',
  '#F08080',
  '#E0FFFF',
  '#FAFAD2',
  '#D3D3D3',
  '#90EE90',
  '#D3D3D3',
  '#FFB6C1',
  '#FFA07A',
  '#20B2AA',
  '#87CEFA',
  '#778899',
  '#778899',
  '#B0C4DE',
  '#FFFFE0',
  '#00FF00',
  '#32CD32',
  '#FAF0E6',
  '#FF00FF',
  '#800000',
  '#66CDAA',
  '#0000CD',
  '#BA55D3',
  '#9370DB',
  '#3CB371',
  '#7B68EE',
  '#00FA9A',
  '#48D1CC',
  '#C71585',
  '#191970',
  '#F5FFFA',
  '#FFE4E1',
  '#FFE4B5',
  '#FFDEAD',
  '#000080',
  '#FDF5E6',
  '#808000',
  '#6B8E23',
  '#FFA500',
  '#FF4500',
  '#DA70D6',
  '#EEE8AA',
  '#98FB98',
  '#AFEEEE',
  '#DB7093',
  '#FFEFD5',
  '#FFDAB9',
  '#CD853F',
  '#FFC0CB',
  '#DDA0DD',
  '#B0E0E6',
  '#800080',
  '#663399',
  '#FF0000',
  '#BC8F8F',
  '#4169E1',
  '#8B4513',
  '#FA8072',
  '#F4A460',
  '#2E8B57',
  '#FFF5EE',
  '#A0522D',
  '#C0C0C0',
  '#87CEEB',
  '#6A5ACD',
  '#708090',
  '#708090',
  '#FFFAFA',
  '#00FF7F',
  '#4682B4',
  '#D2B48C',
  '#008080',
  '#D8BFD8',
  '#FF6347',
  '#40E0D0',
  '#EE82EE',
  '#F5DEB3',
  '#FFFFFF',
  '#F5F5F5',
  '#FFFF00',
  '#9ACD32'
];

export type DaySlot = { day: number; slot: number };

// Each day is split into three 8-hour slots.
export const SLOT_TIME_RANGES: Record<number, { start: string; end: string }> = {
  1: { start: "00:00", end: "08:00" },
  2: { start: "08:00", end: "16:00" },
  3: { start: "16:00", end: "24:00" },
};

export const getSlotTimeRange = (slot: number) => {
  const range = SLOT_TIME_RANGES[slot];
  return range ? `${range.start}–${range.end}` : `Slot ${slot}`;
};

const dayTemplate = (day: number) => `Day ${day}`;

// e.g. "Day 1: 00:00–08:00". Used as the x-axis category and as the tooltip header.
export const getDayAxisKey = ({ day, slot }: DaySlot) =>
  `${dayTemplate(day)}: ${getSlotTimeRange(slot)}`;

export const getDayKey = getDayAxisKey;

export const getDayTicks = (data: { day: number }[]) => data.map(({ day }) => dayTemplate(day));

export const getTicksDomain = (
  nDays: number = 7,
  nSlots: number = 3,
  formatter: ({ day, slot }: { day: number; slot: number }) => string = getDayAxisKey
): string[] => {
  const ticks = [];
  for (let day = 1; day <= nDays; day++) {
    for (let slot = 1; slot <= nSlots; slot++) {
      ticks.push(formatter({ day, slot }));
    }
  }
  return ticks;
};

export const WINDOW_COLORS = {
  input: "#BEE3F4",
  output: "#FFF200",
  future: "#E7E7E7",
  futureText: "#FF0000",
};

export const WINDOW_LEGEND = [
  { key: "input", label: "Input-48h", color: WINDOW_COLORS.input },
  { key: "output", label: "Output-48h", color: WINDOW_COLORS.output },
  { key: "future", label: "No future data", color: WINDOW_COLORS.future },
];

export type SlotRegion = "past" | "input" | "output" | "future";

const inRange = (day: number, start: number | null, end: number | null) =>
  start !== null && end !== null && day >= start && day <= end;

export const getSlotRegion = (day: number, window?: ModelWindow | null): SlotRegion => {
  if (!window) return "past";
  if (inRange(day, window.input_start_day, window.input_end_day)) return "input";
  if (inRange(day, window.output_start_day, window.output_end_day)) return "output";
  if (day > window.model_input_day) return "future";
  return "past";
};

export type WindowBand = {
  key: string;
  x1: string;
  x2: string;
  fill: string;
  label?: string;
};

export const getWindowBands = (
  window: ModelWindow | null | undefined,
  formatter: ({ day, slot }: { day: number; slot: number }) => string
): WindowBand[] => {
  if (!window) return [];

  const { input_start_day, input_end_day, model_input_day, n_days, n_slots } = window;
  const bands: WindowBand[] = [
    {
      key: "input",
      x1: formatter({ day: input_start_day, slot: 1 }),
      x2: formatter({ day: input_end_day, slot: n_slots }),
      fill: WINDOW_COLORS.input,
    },
  ];

  if (model_input_day < n_days) {
    bands.push({
      key: "future",
      x1: formatter({ day: input_end_day, slot: n_slots }),
      x2: formatter({ day: n_days, slot: n_slots }),
      fill: WINDOW_COLORS.future,
      label: "No future data",
    });
  }

  return bands;
};

export type WindowBandIndexes = Omit<WindowBand, "x1" | "x2"> & {
  x1: number;
  x2: number;
};

export const getWindowBandIndexes = (
  window: ModelWindow | null | undefined
): WindowBandIndexes[] => {
  if (!window) return [];

  const toIndex = ({ day, slot }: { day: number; slot: number }) =>
    (day - 1) * window.n_slots + (slot - 1);

  return getWindowBands(window, (position) => String(toIndex(position))).map((band) => ({
    ...band,
    x1: Number(band.x1),
    x2: Number(band.x2),
  }));
};
