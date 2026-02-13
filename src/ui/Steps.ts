export interface Step {
    id: number;
    title: string;
    description: string;
    activeParts: string[]; // Partial match or Exact match
    cameraView?: { position: [number, number, number], target: [number, number, number] };
}

export const STEPS: Step[] = [
    {
        id: 0,
        title: "Visão Geral",
        description: "Projeto Cama 114x184cm. Utilize madeira maciça.",
        activeParts: ["ALL"], // All visible
        cameraView: { position: [150, 150, 200], target: [0, 0, 0] }
    },
    {
        id: 1,
        title: "Passo 1: Pés e Laterais",
        description: "Posicione os 4 pés nos cantos e fixe as laterais maiores (184cm) utilizando parafusos.",
        activeParts: ["Pe", "Lateral", "Screw_F", "Screw_B"], // Shows Legs, Sides, Corner Screws
        cameraView: { position: [100, 100, 150], target: [0, 20, 0] }
    },
    {
        id: 2,
        title: "Passo 2: Cabeceira e Peseira",
        description: "Encaixe as tábuas da cabeceira e peseira entre as laterais/pés. Fixe pelos pés.",
        activeParts: ["Pe", "Lateral", "Screw_F", "Screw_B", "Cabeceira", "Peseira", "Screw_Head", "Screw_Foot"],
        cameraView: { position: [0, 150, 200], target: [0, 20, 0] }
    },
    {
        id: 3,
        title: "Passo 3: Suportes Internos",
        description: "Fixe os sarrafos de suporte na parte interna das laterais e a trave central.",
        activeParts: ["Pe", "Lateral", "Screw_F", "Screw_B", "Cabeceira", "Peseira", "Screw_Head", "Screw_Foot", "Sup", "Trave", "Screw_Sup"],
        cameraView: { position: [0, 200, 50], target: [0, 0, 0] }
    },
    {
        id: 4,
        title: "Passo 4: Estrado (Ripas)",
        description: "Distribua as 13 ripas sobre os suportes, mantendo espaçamento igual.",
        activeParts: ["ALL", "!Colchao"], // All except Mattress
        cameraView: { position: [100, 200, 100], target: [0, 0, 0] }
    },
    {
        id: 5,
        title: "Passo 5: Colchão",
        description: "A cama está pronta para receber o colchão.",
        activeParts: ["ALL"],
        cameraView: { position: [150, 150, 200], target: [0, 0, 0] }
    }
];
