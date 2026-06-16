export interface Plant {
  id: number;
  name: string;
  nickname?: string;
  imageUrl?: string;
  speciesId: number;
  species?: Species;
  userId: number;
  location?: string;
  acquiredDate?: string;
  status: 'healthy' | 'warning' | 'critical' | 'dormant';
  createdAt: string;
  updatedAt: string;
}

export interface Species {
  id: number;
  name: string;
  scientificName: string;
  description?: string;
  careInstructions?: string;
  wateringFrequency: string;
  sunlightRequirement: string;
  imageUrl?: string;
}
