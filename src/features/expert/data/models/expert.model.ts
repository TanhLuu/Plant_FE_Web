export interface ExpertProfile {
  userId: number;
  fullName: string | null;
  email: string | null;
  avatarUrl: string | null;
  description: string | null;
  specialization: string | null;
  averageRating: number;
  ratingCount: number;
}

export interface ExpertRating {
  id: number;
  consultationRequestId: number;
  userId: number;
  userName: string | null;
  userAvatarUrl: string | null;
  expertId: number;
  expertName: string | null;
  ratingScore: number;
  comment: string | null;
  createdAt: string;
}

export interface UpdateExpertProfileRequest {
  description: string | null;
  specialization: string | null;
}

export interface RateExpertRequest {
  ratingScore: number;
  comment: string | null;
}
