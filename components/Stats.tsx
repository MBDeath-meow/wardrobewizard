import React, { useState } from 'react';
import { ClothingItem, Category, Outfit } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { Heart, Calendar, Trash2, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface StatsProps {
  wardrobe: ClothingItem[];
  savedOutfits: Outfit[];
  onDeleteOutfit: (outfit: Outfit) => void;
}

const COLORS = ['#265EAA', '#59789B', '#8FA3BC', '#C0CFE0', '#E2E8F0'];

const Stats: React.FC<StatsProps> = ({ wardrobe, savedOutfits, onDeleteOutfit }) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const categoryData = Object.values(Category).map(cat => ({
    name: cat,
    value: wardrobe.filter(i => i.category === cat).length
  })).filter(d => d.value > 0);

  const usageData = wardrobe.map(item => {
    const daysSince = Math.floor((new Date().getTime() - item.lastWorn.getTime()) / (1000 * 3600 * 24));
    return {
      name: item.name.split(' ').slice(0, 2).join(' '),
      utility: Math.max(0, 100 - daysSince)
    };
  }).slice(0, 5);

  return (
    <div className="pb-24 pt-6 px-4 h-full overflow-y-auto no-scrollbar">
      <div className="flex items-center justify-between mb-6 px-1">
        <h2 className="text-2xl font-bold text-gray-800">Мои Образы</h2>
        <span className="text-sm text-gray-500 font-medium">{savedOutfits.length} сохранено</span>
      </div>

      {/* Saved Outfits List */}
      {savedOutfits.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 text-center border border-dashed border-gray-200 mb-8">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 text-[#DA5446]">
                <Heart size={28} />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Пока нет любимых образов</h3>
            <p className="text-gray-400 text-sm">
                Нажмите «Сохранить» на главном экране, когда AI предложит что-то классное.
            </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 mb-8">
            <AnimatePresence mode="popLayout">
            {savedOutfits.map((outfit) => {
                const isConfirming = confirmDeleteId === outfit.reasoning;
                
                return (
                <motion.div 
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
                    key={outfit.reasoning} 
                    className="relative bg-white rounded-[24px] p-4 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-white group overflow-hidden"
                >
                    {/* Full Card Overlay for Delete Confirmation */}
                    <AnimatePresence>
                        {isConfirming && (
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute inset-0 z-30 bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center"
                            >
                                <p className="text-gray-800 font-bold text-lg mb-6">Удалить этот образ?</p>
                                <div className="flex gap-3 w-full">
                                    <button 
                                        onClick={() => setConfirmDeleteId(null)}
                                        className="flex-1 py-3.5 bg-gray-100 text-gray-600 rounded-2xl font-semibold text-sm hover:bg-gray-200 transition-colors"
                                    >
                                        Отмена
                                    </button>
                                    <button 
                                        onClick={() => {
                                            onDeleteOutfit(outfit);
                                            setConfirmDeleteId(null);
                                        }}
                                        className="flex-1 py-3.5 bg-[#DA5446] text-white rounded-2xl font-semibold text-sm shadow-lg shadow-red-100 hover:bg-red-600 transition-colors"
                                    >
                                        Удалить
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Delete Trigger Button (Visible only when not confirming) */}
                    {!isConfirming && (
                        <button 
                            onClick={() => setConfirmDeleteId(outfit.reasoning)}
                            className="absolute top-3 right-3 p-2 text-gray-400 hover:text-[#DA5446] hover:bg-red-50 rounded-full transition-all z-20"
                            title="Удалить"
                        >
                            <Trash2 size={18} />
                        </button>
                    )}

                    <div className="flex justify-between items-start mb-3 pr-10">
                         <div className="flex flex-wrap gap-1.5">
                            {outfit.tags.slice(0, 3).map(t => (
                                <span key={t} className="text-[10px] bg-gray-100 px-2 py-0.5 rounded-full text-gray-600 font-medium">{t}</span>
                            ))}
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-1 mb-3">
                         <span className="text-[10px] text-gray-400 font-medium bg-gray-50 px-2 py-1 rounded-lg flex items-center gap-1">
                             <Calendar size={10} />
                             {new Date().toLocaleDateString()}
                        </span>
                    </div>

                    {/* Mini Grid of Items */}
                    <div className="flex gap-2 overflow-x-auto no-scrollbar mb-3 py-1">
                        {outfit.items.map(item => (
                            <div key={item.id} className="w-16 h-16 flex-shrink-0 bg-[#F8F9FA] rounded-xl flex items-center justify-center p-1 border border-gray-50">
                                <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain" />
                            </div>
                        ))}
                    </div>
                    
                    <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">
                        {outfit.reasoning}
                    </p>
                </motion.div>
                );
            })}
            </AnimatePresence>
        </div>
      )}

      {/* Stats Section (Compact) */}
      <h3 className="text-lg font-bold text-gray-800 mb-4 px-1">Статистика гардероба</h3>
      
      {/* Category Distribution */}
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-3xl p-5 shadow-sm mb-6 border border-white"
      >
        <h3 className="text-sm font-semibold text-gray-700 mb-2">Структура</h3>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={60}
                paddingAngle={5}
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 justify-center mt-1">
            {categoryData.map((entry, index) => (
                <div key={index} className="flex items-center gap-1 text-[10px] text-gray-500">
                    <div className="w-1.5 h-1.5 rounded-full" style={{backgroundColor: COLORS[index % COLORS.length]}}></div>
                    {entry.name}
                </div>
            ))}
        </div>
      </motion.div>

       {/* Top Items */}
       <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-3xl p-5 shadow-sm border border-white"
      >
        <h3 className="text-sm font-semibold text-gray-700 mb-2">Самые популярные</h3>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={usageData} layout="vertical">
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" width={90} tick={{fontSize: 10}} />
              <Tooltip cursor={{fill: 'transparent'}} />
              <Bar dataKey="utility" fill="#265EAA" radius={[0, 4, 4, 0]} barSize={12} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
};

export default Stats;