// Sample data presets for Latin Square Design

import type { SampleDataPreset } from "@/types/latin-square";

export const drugEffectiveness3x3: SampleDataPreset = {
  name: "Medicamento 3x3",
  description: "Estudio de efectividad de 3 formulaciones de medicamento",
  k: 3,
  r: 1,
  treatments: ["A", "B", "C"],
  treatmentMatrix: [
    ["A", "B", "C"],
    ["B", "C", "A"],
    ["C", "A", "B"],
  ],
  observations: [
    [[7.2], [8.1], [6.5]],
    [[8.3], [6.9], [7.0]],
    [[6.8], [7.4], [8.0]],
  ],
};

export const cropYield4x4: SampleDataPreset = {
  name: "Cultivo 4x4",
  description: "Rendimiento de cultivo con 4 tipos de fertilizantes",
  k: 4,
  r: 1,
  treatments: ["A", "B", "C", "D"],
  treatmentMatrix: [
    ["A", "B", "C", "D"],
    ["B", "C", "D", "A"],
    ["C", "D", "A", "B"],
    ["D", "A", "B", "C"],
  ],
  observations: [
    [[162], [168], [175], [152]],
    [[165], [171], [178], [155]],
    [[158], [163], [169], [149]],
    [[152], [157], [165], [142]],
  ],
};

export const sampleDataPresets: SampleDataPreset[] = [
  drugEffectiveness3x3,
  cropYield4x4,
];
