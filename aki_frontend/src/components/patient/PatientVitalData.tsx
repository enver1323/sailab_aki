import { ITimeSeriesData, ModelWindow } from "@/types/patientDetails";
import React, { useEffect } from "react";
import { getVitalGraph } from "@/components/graphs/VitalGraph";
import { ComposedChart, Label, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getDayAxisKey, getWindowBands, WINDOW_COLORS } from "@/components/utils/graphUtils";
import { makeDaySlotLookup, makeSlotAxisTick, SLOT_AXIS_HEIGHT, SLOT_CHART_MARGIN } from "@/components/graphs/atomic/SlotAxisTick";
import { DateTooltip } from "@/components/utils/GraphTooltip";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { DataKeySelector, DataKeySelectorColumn } from "@/components/patient/atomic/DataKeySelector";
import styled from "styled-components";
import { getGraphEvaluator } from "@/utils/evaluation";

const GraphRow = styled.div`
  display: flex;
  font-weight: ${(props) => props.theme.font.weight.normal};
  font-size: ${(props) => props.theme.font.size.sm};
`;

const COLOR_MAP = {
  sbp: "grey",
  dbp: "black",
  bt: "blue",
  pr: "red",
};

type PatientVitalDataProps = {
  data: ITimeSeriesData["vital_data"];
  modelWindow?: ModelWindow | null;
};

export const PatientVitalData: React.FC<PatientVitalDataProps> = ({ data, modelWindow }) => {
  const height = 260;

  const windowBands = getWindowBands(modelWindow, getDayAxisKey);

  const allDataKeys = ["sbp", "dbp", "pr", "bt"];
  const [dataKeys, setDataKeys] = useLocalStorage("patient.selectedVitalKeys", [...allDataKeys]);

  useEffect(() => {
    setDataKeys(dataKeys.filter((key: string) => allDataKeys.includes(key)));
  }, []);

  const filteredData = Object.fromEntries(
    Object.entries(data).filter(([key]) => dataKeys.includes(key))
  );

  const flatData: { [key: string]: any } = {};
  Object.values(data).forEach((vitalData) => {
    vitalData.forEach((datum) => {
      const tick = getDayAxisKey(datum);
      const prior = tick in flatData ? flatData[tick] : {};
      flatData[tick] = { ...prior, ...datum, tick };
    });
  });

  const slotAxisTick = makeSlotAxisTick(
    makeDaySlotLookup(Object.values(data).flat(), getDayAxisKey)
  );

  const clickHandler = getGraphEvaluator()

  return (
    <GraphRow>
      <DataKeySelectorColumn>
        <DataKeySelector
          pool={allDataKeys}
          selected={dataKeys}
          setSelected={setDataKeys}
          collections={{}}
        />
      </DataKeySelectorColumn>
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart
          data={Object.values(flatData)}
          margin={SLOT_CHART_MARGIN}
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
          {...Object.entries(filteredData).map(([key, value]) =>
            getVitalGraph({
              data: value,
              color: COLOR_MAP[key as keyof typeof COLOR_MAP] ?? "blue",
              key,
            })
          )}
          <Tooltip contentStyle={{ fontSize: 14 }} content={<DateTooltip />} />
        </ComposedChart>
      </ResponsiveContainer>
    </GraphRow>
  );
};
