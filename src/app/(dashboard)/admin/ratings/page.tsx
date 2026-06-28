'use client';

import { useEffect, useState, useMemo } from 'react';
import { User, Star, Loader2, Users, Search, X } from 'lucide-react';
import { getAllRatingsUseCase, getAllExpertsUseCase } from '@/features/expert/domain/usecases/expert.usecases';
import { ExpertRating, ExpertProfile } from '@/features/expert/data/models/expert.model';
import { PageHeader } from '@/components/shared/PageHeader';

export default function AdminRatingsPage() {
  const [ratings, setRatings] = useState<ExpertRating[]>([]);
  const [experts, setExperts] = useState<ExpertProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expertSearch, setExpertSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState<number | 'all'>('all');

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [ratingsData, expertsData] = await Promise.all([
          getAllRatingsUseCase(),
          getAllExpertsUseCase(),
        ]);
        setRatings(ratingsData);
        setExperts(expertsData);
      } catch (error) {
        console.error('Failed to fetch ratings:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredExperts = useMemo(() => {
    if (!expertSearch.trim()) return experts;
    const search = expertSearch.toLowerCase();
    return experts.filter(e => e.fullName?.toLowerCase().includes(search));
  }, [experts, expertSearch]);

  const filteredRatings = useMemo(() => {
    return ratings.filter(r => {
      const matchesExpert = !expertSearch.trim() || r.expertName?.toLowerCase().includes(expertSearch.toLowerCase());
      const matchesRating = ratingFilter === 'all' || r.ratingScore === ratingFilter;
      return matchesExpert && matchesRating;
    });
  }, [ratings, expertSearch, ratingFilter]);

  const expertStats = useMemo(() => {
    const stats: Record<number, { name: string; total: number; sum: number; avg: number }> = {};
    ratings.forEach(r => {
      if (!stats[r.expertId]) {
        stats[r.expertId] = { name: r.expertName || 'Unknown', total: 0, sum: 0, avg: 0 };
      }
      stats[r.expertId].total++;
      stats[r.expertId].sum += r.ratingScore;
    });
    Object.keys(stats).forEach(id => {
      const numId = Number(id);
      stats[numId].avg = Math.round((stats[numId].sum / stats[numId].total) * 10) / 10;
    });
    return stats;
  }, [ratings]);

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
        title="Quản lý đánh giá"
        description="Xem tất cả đánh giá của từng chuyên gia"
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-xl">
              <Star className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{ratings.length}</p>
              <p className="text-sm text-gray-500">Tổng đánh giá</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-xl">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{experts.length}</p>
              <p className="text-sm text-gray-500">Chuyên gia</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-amber-100 rounded-xl">
              <Star className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">
                {ratings.length > 0
                  ? (ratings.reduce((sum, r) => sum + r.ratingScore, 0) / ratings.length).toFixed(1)
                  : '0.0'}
              </p>
              <p className="text-sm text-gray-500">Điểm TB toàn hệ thống</p>
            </div>
          </div>
        </div>
      </div>

      {/* Expert Search Filter */}
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={expertSearch}
            onChange={(e) => setExpertSearch(e.target.value)}
            placeholder="Tìm kiếm theo tên chuyên gia..."
            className="flex-1 min-w-[200px] px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
          />
          {expertSearch && (
            <button
              onClick={() => setExpertSearch('')}
              className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          )}
          <div className="h-6 w-px bg-gray-200" />
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
          >
            <option value="all">Tất cả sao</option>
            <option value={5}>5 sao</option>
            <option value={4}>4 sao</option>
            <option value={3}>3 sao</option>
            <option value={2}>2 sao</option>
            <option value={1}>1 sao</option>
          </select>
          {(expertSearch || ratingFilter !== 'all') && (
            <button
              onClick={() => { setExpertSearch(''); setRatingFilter('all'); }}
              className="px-3 py-2 text-sm text-green-600 hover:bg-green-50 rounded-lg transition-colors"
            >
              Xóa lọc
            </button>
          )}
        </div>
        {(expertSearch || ratingFilter !== 'all') && (
          <p className="text-xs text-gray-500 mt-2 ml-7">
            Tìm thấy {filteredRatings.length} đánh giá
          </p>
        )}
      </div>

      {/* Expert Cards */}
      {!ratingFilter || ratingFilter === 'all' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(expertSearch ? filteredExperts : experts).map(expert => {
            const stats = expertStats[expert.userId];
            return (
              <div key={expert.userId} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {expert.avatarUrl ? (
                      <img src={expert.avatarUrl} alt={expert.fullName || ''} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-5 h-5 text-green-600" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-800 truncate">{expert.fullName || 'Unknown'}</p>
                    <p className="text-xs text-gray-500">{stats?.total || 0} đánh giá</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className={i < Math.round(stats?.avg || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
                    />
                  ))}
                  <span className="ml-2 text-sm font-medium text-gray-700">{stats?.avg || 0}</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : filteredRatings.length === 0 ? (
        <div className="bg-white rounded-xl p-8 shadow-sm text-center text-gray-500">
          Không có đánh giá {ratingFilter} sao nào
        </div>
      ) : null}

      {/* Ratings List */}
      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-6 border-b">
          <h2 className="text-lg font-bold text-gray-800">
            Danh sách đánh giá {(expertSearch || ratingFilter !== 'all') && `(${filteredRatings.length})`}
          </h2>
        </div>
        {filteredRatings.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            Chưa có đánh giá nào.
          </div>
        ) : (
          <div className="divide-y">
            {filteredRatings.map((rating) => (
              <div key={rating.id} className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {rating.userAvatarUrl ? (
                        <img src={rating.userAvatarUrl} alt={rating.userName || ''} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-5 h-5 text-blue-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{rating.userName || 'Khách hàng'}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={14}
                              className={i < rating.ratingScore ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-green-600 font-medium">{rating.expertName}</span>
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
                  <p className="text-gray-600 text-sm leading-relaxed pl-13">{rating.comment}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
