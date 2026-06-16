export interface Symptom {
  id: number;
  symptomName: string;
  description?: string | null;
}

export interface CreateSymptomRequest {
  symptomName: string;
  description?: string | null;
}

export interface UpdateSymptomRequest {
  symptomName?: string | null;
  description?: string | null;
}
