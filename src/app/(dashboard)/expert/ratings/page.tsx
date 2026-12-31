'use client';

import { useEffect, useState } from 'react';
import { User, Star, Loader2, MessageSquare } from 'lucide-react';
import { useAuth } from '@/core/store/auth.store';
import { getExpertRatingsUseCase, getExpertProfileUseCase } from '@/features/expert/domain/usecases/expert.usecases';
import { ExpertRating } from '@/features/expert/data/models/expert.model';
import { PageHeader } from '@/components/shared/PageHeader';

export default function ExpertRatingsPage() {
  const { user } = useAuth();
  const [ratings, setRatings] = useState<ExpertRating[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [averageRating, setAverageRating] = useState(0);
  const [totalRatings, setTotalRatings] = useState(0);

  useEffect(() => {
    const fetchRatings = async () => {
      if (!user) return;
      setIsLoading(true);
      try {
        const [ratingsData, profileData] = await Promise.all([
          getExpertRatingsUseCase(user.id),
          getExpertProfileUseCase(user.id),
        ]);
        setRatings(ratingsData);
        setAverageRating(profileData.averageRating || 0);
        setTotalRatings(profileData.ratingCount || 0);
      } catch (error) {
        console.error('Failed to fetch ratings:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRatings();
  }, [user]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Đánh giá"
        description="Xem tất cả đánh giá từ khách hàng"
      />

      {/* Rating Summary */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-6">
          <div className="text-center">
            <div className="text-5xl font-bold text-gray-800">{averageRating.toFixed(1)}</div>
            <div className="flex items-center justify-center gap-0.5 mt-2">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={18}
                  className={
                    i < Math.round(averageRating)
                      ? 'text-yellow-400 fill-yellow-400'
                      : 'text-gray-300'
                  }
                />
              ))}
            </div>
            <p className="text-sm text-gray-500 mt-1">{totalRatings} đánh giá</p>
          </div>
          <div className="h-16 w-px bg-gray-200" />
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <MessageSquare className="w-8 h-8 text-green-600" />
              <div>
                <p className="font-medium text-gray-800">Phản hồi khách hàng</p>
                <p className="text-sm text-gray-500">Xem nhận xét chi tiết từ người dùng</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ratings List */}
      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-6 border-b">
          <h2 className="text-lg font-bold text-gray-800">Tất cả đánh giá</h2>
        </div>
        {ratings.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            Chưa có đánh giá nào.
          </div>
        ) : (
          <div className="divide-y">
            {ratings.map((rating) => (
              <div key={rating.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {rating.userAvatarUrl ? (
                        <img
                          src={rating.userAvatarUrl}
                          alt={rating.userName || 'User'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-5 h-5 text-green-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{rating.userName || 'Khách hàng'}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            className={
                              i < rating.ratingScore
                                ? 'text-yellow-400 fill-yellow-400'
                                : 'text-gray-300'
                            }
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(rating.createdAt).toLocaleDateString('vi-VN', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                {rating.comment && (
                  <p className="mt-3 text-gray-600 text-sm pl-13 leading-relaxed">
                    {rating.comment}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
