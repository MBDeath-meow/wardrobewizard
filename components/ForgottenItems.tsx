import React from 'react';
import { ClothingItem } from '../types';

interface ForgottenItemsProps {
  items: ClothingItem[];
}

const ForgottenItems: React.FC<ForgottenItemsProps> = ({ items }) => {
  const getDaysDiff = (date: Date) => {
    const diff = new Date().getTime() - date.getTime();
    return Math.floor(diff / (1000 * 3600 * 24));
  };

  // Filter items not worn for more than 20 days
  const forgotItems = items
    .map(item => ({ ...item, daysSince: getDaysDiff(item.lastWorn) }))
    .filter(item => item.daysSince > 20)
    .sort((a, b) => b.daysSince - a.daysSince);

  if (forgotItems.length === 0) return null;

  return (
    <div className="mt-8 pb-8">
      <h3 className="text-[20px] font-bold text-gray-800 mb-5 px-1">Сегодня в шкафу</h3>
      <div className="flex overflow-x-auto space-x-3 pb-4 no-scrollbar px-1">
        {forgotItems.map(item => (
          <div key={item.id} className="flex-shrink-0 w-[120px] relative pt-2">
             {/* Alert Badge */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-[#DA5446] h-[22px] px-3 rounded-full flex items-center justify-center z-20 shadow-sm w-[90%]">
                <span className="text-[10px] font-medium text-white whitespace-nowrap leading-none pt-[1px]">не носил {item.daysSince} дней</span>
            </div>

            <div className="bg-white rounded-[20px] p-2 shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-white h-[145px] flex flex-col justify-between items-center relative overflow-hidden mt-3">
               {/* Image */}
               <div className="w-full flex-1 flex items-center justify-center mb-1 pt-3">
                 <img src={item.imageUrl} alt={item.name} className="h-16 w-full object-contain" />
               </div>
               
               {/* Action Overlay Button */}
               <button className="w-full py-1.5 bg-white border border-[#265EAA] text-[#265EAA] rounded-[10px] text-[12px] font-semibold hover:bg-[#f0f5ff] transition-colors mb-1">
                 Использовать
               </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ForgottenItems;