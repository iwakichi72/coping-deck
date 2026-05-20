import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCardById, deleteCard } from '../storage/skillCardStorage';
import { isFavorite, toggleFavorite } from '../storage/favoritesStorage';
import type { SkillCard } from '../domain/skillCardTypes';
import { SkillCardDetail } from '../components/SkillCardDetail';
import { SafetyNotice } from '../components/SafetyNotice';

export function CardDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [card, setCard] = useState<SkillCard | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [favorite, setFavorite] = useState(false);

  useEffect(() => {
    if (!id) return;
    const found = getCardById(id);
    setCard(found ?? null);
    setFavorite(isFavorite(id));
  }, [id]);

  function handleToggleFavorite() {
    if (!id) return;
    const next = toggleFavorite(id);
    setFavorite(next);
  }

  if (!card) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-zinc-500 mb-4">カードが見つかりません</p>
          <button
            onClick={() => navigate('/library')}
            className="text-zinc-400 hover:text-zinc-200 text-sm underline"
          >
            ライブラリに戻る
          </button>
        </div>
      </div>
    );
  }

  const handleDelete = () => {
    if (!id) return;
    deleteCard(id);
    navigate('/library');
  };

  return (
    <div className="min-h-screen bg-zinc-950 pb-24">
      <div className="max-w-lg mx-auto px-4 pt-6 space-y-6">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
          >
            ← 戻る
          </button>
          <button
            onClick={handleToggleFavorite}
            aria-label={favorite ? 'お気に入りから外す' : 'お気に入りに追加'}
            className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${
              favorite
                ? 'border-amber-700/60 text-amber-300 bg-amber-950/30 hover:border-amber-500'
                : 'border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200'
            }`}
          >
            {favorite ? '★ お気に入り' : '☆ お気に入りに追加'}
          </button>
        </div>

        <SkillCardDetail card={card} />

        <SafetyNotice />

        {/* Actions */}
        <div className="space-y-3">
          <button
            onClick={() => navigate(`/card/${card.id}/use`)}
            className="w-full py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-semibold rounded-xl transition-colors"
          >
            このカードを使う
          </button>

          {!card.isPreset && (
            <>
              {showDeleteConfirm ? (
                <div className="bg-red-950/30 border border-red-800/50 rounded-xl p-4 space-y-3">
                  <p className="text-red-300 text-sm text-center">本当に削除しますか？</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-sm transition-colors"
                    >
                      キャンセル
                    </button>
                    <button
                      onClick={handleDelete}
                      className="flex-1 py-2 bg-red-900 hover:bg-red-800 text-red-200 rounded-lg text-sm transition-colors"
                    >
                      削除する
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="w-full py-2 text-zinc-600 hover:text-red-400 text-sm transition-colors"
                >
                  削除する
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
