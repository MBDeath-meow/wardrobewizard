import React, { useState } from 'react';
import { Outfit, Category } from '../types';
import { RefreshCw, Check, Sparkles, ExternalLink } from 'lucide-react';

interface OutfitCardProps {
  outfit: Outfit | null;
  loading: boolean;
  onAccept: () => void;
  onRegenerate: () => void;
  onSave: () => void;
  isSaved: boolean;
}

const OutfitCard: React.FC<OutfitCardProps> = ({ outfit, loading, onAccept, onRegenerate, onSave, isSaved }) => {
  const [ripples, setRipples] = useState<{id: number}[]>([]);

  const triggerRipple = () => {
      const newRipple = { id: Date.now() };
      setRipples(prev => [...prev, newRipple]);
      setTimeout(() => {
          setRipples(prev => prev.filter(r => r.id !== newRipple.id));
      }, 1000);
  };

  const handleSaveClick = () => {
      if (isSaved) return;
      triggerRipple();
      onSave();
  };

  if (loading) {
    return (
      <div className="w-full bg-white rounded-3xl p-6 shadow-lg h-96 flex flex-col items-center justify-center animate-pulse">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
        <p className="text-gray-400 font-medium">Анализируем тренды {new Date().getFullYear()}...</p>
        <p className="text-gray-300 text-xs mt-2">Ищем вдохновение в стритстайле</p>
      </div>
    );
  }

  if (!outfit) return null;

  // Sorting logic for display
  const tops = outfit.items.filter(i => i.category === Category.TOP || i.category === Category.OUTERWEAR);
  const bottoms = outfit.items.filter(i => i.category === Category.BOTTOM);
  const shoes = outfit.items.filter(i => i.category === Category.SHOES);
  const accessories = outfit.items.filter(i => i.category === Category.ACCESSORY);

  const mainTop = tops[0]; 
  const layerTop = tops.length > 1 ? tops[1] : null;
  const mainBottom = bottoms[0];
  const mainShoes = shoes[0];
  const mainAccessory = accessories[0];

  return (
    <div className="bg-white rounded-[32px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-white">
      <style>{`
        @keyframes heart-pop {
            0% { transform: scale(1); }
            30% { transform: scale(1.35) rotate(-10deg); }
            60% { transform: scale(0.85) rotate(5deg); }
            100% { transform: scale(1) rotate(0); }
        }
        @keyframes ripple-out {
            0% { transform: scale(0.5); opacity: 0.8; border-width: 4px; }
            100% { transform: scale(2.5); opacity: 0; border-width: 0px; }
        }
        .heart-path-anim {
            fill: transparent;
            stroke: #DA5446;
            stroke-width: 2.5;
            stroke-linecap: round;
            stroke-linejoin: round;
            transition: all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .is-saved .heart-path-anim {
            fill: #DA5446;
            stroke: #DA5446;
            filter: drop-shadow(0 4px 8px rgba(218, 84, 70, 0.3));
            animation: heart-pop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        .ripple-effect {
            position: absolute;
            left: 50%;
            top: 50%;
            width: 100px;
            height: 100px;
            margin-left: -50px;
            margin-top: -50px;
            border: 2px solid #DA5446;
            border-radius: 50%;
            opacity: 0;
            pointer-events: none;
            animation: ripple-out 0.6s cubic-bezier(0.165, 0.84, 0.44, 1) forwards;
        }
      `}</style>

      <div className="flex items-center gap-2 mb-4 pl-1">
        <h2 className="text-[20px] font-bold text-gray-800">Лук на сегодня</h2>
        {outfit.trendSources && outfit.trendSources.length > 0 && (
            <div className="px-2 py-0.5 bg-gradient-to-r from-purple-100 to-blue-100 rounded-full flex items-center gap-1 border border-purple-200">
                <Sparkles size={10} className="text-purple-500" />
                <span className="text-[9px] font-bold text-purple-600 uppercase tracking-wide">AI Trend</span>
            </div>
        )}
      </div>

      {/* Modern Grid Layout - 2 Columns */}
      <div className="flex gap-3 mb-6">
         {/* Left Column (Main items, taller) */}
         <div className="flex-[1.3] flex flex-col gap-3">
            {/* Main Item (Jacket/Top) */}
            <div className="bg-[#F8F9FA] rounded-[24px] p-4 flex items-center justify-center aspect-[4/5] relative group">
                 {mainTop ? (
                     <img src={mainTop.imageUrl} alt="Top" className="w-full h-full object-contain drop-shadow-sm transition-transform group-hover:scale-105 duration-300" />
                 ) : (
                     <span className="text-gray-300 text-xs">Нет верха</span>
                 )}
            </div>
            
            {/* Bottoms */}
            <div className="bg-[#F8F9FA] rounded-[24px] p-4 flex items-center justify-center aspect-[4/5] relative group">
                 {mainBottom ? (
                     <img src={mainBottom.imageUrl} alt="Bottom" className="w-full h-full object-contain drop-shadow-sm transition-transform group-hover:scale-105 duration-300" />
                 ) : (
                      <span className="text-gray-300 text-xs">Нет низа</span>
                 )}
            </div>
         </div>

         {/* Right Column (Accessories/Shoes, smaller) */}
         <div className="flex-1 flex flex-col gap-3"> 
             {/* Shoes */}
             <div className="bg-[#F8F9FA] rounded-[24px] p-4 flex items-center justify-center aspect-square relative group">
                 {mainShoes ? (
                    <img src={mainShoes.imageUrl} alt="Shoes" className="w-full h-full object-contain drop-shadow-sm transition-transform group-hover:scale-105 duration-300" />
                 ) : (
                    <span className="text-gray-300 text-xs">Нет обуви</span>
                 )}
             </div>

             {/* Secondary Layer / Accessory */}
             <div className="bg-[#F8F9FA] rounded-[24px] p-4 flex items-center justify-center aspect-square relative group">
                 {mainAccessory ? (
                     <img src={mainAccessory.imageUrl} alt="Accessory" className="w-full h-full object-contain drop-shadow-sm transition-transform group-hover:scale-105 duration-300" />
                 ) : layerTop ? (
                     <img src={layerTop.imageUrl} alt="Layer" className="w-full h-full object-contain drop-shadow-sm transition-transform group-hover:scale-105 duration-300" />
                 ) : (
                     <Sparkles size={24} className="text-gray-200" />
                 )}
             </div>
         </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-6 pl-1">
        {outfit.tags.slice(0, 4).map((tag, idx) => (
          <span key={idx} className="px-3 py-1 bg-gray-50 border border-gray-100 text-gray-600 text-[11px] rounded-full font-medium">
            #{tag}
          </span>
        ))}
      </div>

      {/* Inspiration Sources */}
      {outfit.trendSources && outfit.trendSources.length > 0 && (
          <div className="mb-6 pl-1">
              <div className="flex flex-col gap-1">
                  {outfit.trendSources.slice(0, 2).map((source, idx) => (
                      <a 
                        key={idx} 
                        href={source.uri} 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center gap-2 text-[10px] text-gray-400 hover:text-[#265EAA] truncate transition-colors"
                      >
                          <ExternalLink size={10} />
                          <span className="truncate">{source.title}</span>
                      </a>
                  ))}
              </div>
          </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button 
          onClick={handleSaveClick}
          disabled={isSaved}
          className={`flex-1 relative overflow-hidden bg-white border text-gray-700 py-3.5 px-4 rounded-[16px] flex items-center justify-center gap-2 text-[14px] font-semibold transition-all duration-300 active:scale-[0.98] ${isSaved ? 'border-red-100 bg-red-50 text-red-600' : 'border-[#E2E8F0] hover:bg-gray-50'}`}
        >
          {/* Ripples */}
          {ripples.map(r => (
              <div key={r.id} className="ripple-effect"></div>
          ))}
          
          {/* Animated SVG Heart */}
          <div className={`${isSaved ? 'is-saved' : ''} w-[20px] h-[20px] flex items-center justify-center`}>
              <svg className="w-full h-full overflow-visible" viewBox="0 0 24 24">
                  <path 
                      className="heart-path-anim" 
                      d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                  />
              </svg>
          </div>
          
          <span>{isSaved ? 'Сохранено' : 'Сохранить'}</span>
        </button>
        <button 
          onClick={onRegenerate}
          className="flex-1 bg-white border border-[#265EAA] text-[#265EAA] py-3.5 px-4 rounded-[16px] flex items-center justify-center gap-2 text-[14px] font-semibold hover:bg-blue-50 transition-all active:scale-[0.98]"
        >
          <RefreshCw size={18} strokeWidth={2.5} />
          Другой
        </button>
      </div>
    </div>
  );
};

export default OutfitCard;