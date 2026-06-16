export interface PlantSpecies {
  id: number;
  speciesName: string;
  scientificName?: string | null;
  recommendedWaterIntervalDays?: number | null;
  lightLevel?: string | null;
  description?: string | null;
  careInstructions?: string | null;
}

export type LightLevel = 'Low' | 'Medium' | 'High';

export interface CreatePlantSpeciesRequest {
  speciesName: string;
  scientificName?: string | null;
  recommendedWaterIntervalDays?: number | null;
  recommendedLightLevel?: LightLevel | null;
  description?: string | null;
  careInstructions?: string | null;
}

export interface UpdatePlantSpeciesRequest {
  speciesName?: string | null;
  scientificName?: string | null;
  recommendedWaterIntervalDays?: number | null;
  recommendedLightLevel?: LightLevel | null;
  description?: string | null;
  careInstructions?: string | null;
}
