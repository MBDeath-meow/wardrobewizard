import React, { useState, useRef } from 'react';
import { ClothingItem, Category } from '../types';
import { Search, Filter, Plus, Camera, Sparkles, X, ChevronLeft, Save, ChevronDown, Sun, Snowflake, Cloud, Repeat } from 'lucide-react';
import { analyzeClothingImage } from '../services/geminiService';

interface WardrobeGridProps {
  wardrobe: ClothingItem[];
  onAddItem: (item: ClothingItem) => void;
}

const categoryLabels: Record<string, string> = {
  'All': 'Все',
  [Category.TOP]: 'Верх',
  [Category.BOTTOM]: 'Низ',
  [Category.SHOES]: 'Обувь',
  [Category.OUTERWEAR]: 'Верхняя одежда',
  [Category.ACCESSORY]: 'Аксессуары',
};

const WardrobeGrid: React.FC<WardrobeGridProps> = ({ wardrobe, onAddItem }) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isAdding, setIsAdding] = useState(false);
  
  // Add Item Form State
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [itemCategory, setItemCategory] = useState<Category>(Category.TOP);
  const [tags, setTags] = useState<string[]>([]);
  const [seasons, setSeasons] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = ['All', ...Object.values(Category)];
  
  // Filter items based on Category AND Search Query
  const filteredItems = wardrobe.filter(item => {
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch = !query || 
          item.name.toLowerCase().includes(query) ||
          (item.brand && item.brand.toLowerCase().includes(query)) ||
          item.tags.some(tag => tag.toLowerCase().includes(query));

      return matchesCategory && matchesSearch;
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAutoFill = async () => {
      if (!imagePreview) return;
      
      setIsAnalyzing(true);
      // Remove 'data:image/jpeg;base64,' prefix for API
      const base64Data = imagePreview.split(',')[1];
      
      const result = await analyzeClothingImage(base64Data);
      
      if (result) {
          setName(result.name);
          setBrand(result.brand);
          // Match category string to Enum
          const catEnum = Object.values(Category).find(c => c.toLowerCase() === result.category.toLowerCase()) || Category.TOP;
          setItemCategory(catEnum);
          setTags(result.tags);
          setSeasons(result.seasons || ['Всесезон']);
      }
      setIsAnalyzing(false);
  };

  const handleSave = () => {
      if (!name || !imagePreview) return;

      const newItem: ClothingItem = {
          id: Date.now().toString(),
          name,
          category: itemCategory,
          brand,
          imageUrl: imagePreview,
          lastWorn: new Date(),
          tags,
          seasons: seasons.length > 0 ? seasons : ['Всесезон']
      };

      onAddItem(newItem);
      resetForm();
  };

  const resetForm = () => {
      setIsAdding(false);
      setImagePreview(null);
      setName('');
      setBrand('');
      setTags([]);
      setSeasons([]);
      setItemCategory(Category.TOP);
  };

  const toggleSeason = (season: string) => {
      if (seasons.includes(season)) {
          setSeasons(seasons.filter(s => s !== season));
      } else {
          setSeasons([...seasons, season]);
      }
  };

  const seasonOptions = [
      { id: 'Лето', icon: <Sun size={14} />, label: 'Лето' },
      { id: 'Зима', icon: <Snowflake size={14} />, label: 'Зима' },
      { id: 'Демисезон', icon: <Cloud size={14} />, label: 'Деми' },
      { id: 'Всесезон', icon: <Repeat size={14} />, label: 'Любой' },
  ];

  if (isAdding) {
      return (
          <div className="absolute inset-0 bg-white flex flex-col z-50">
              {/* Header */}
              <div className="px-5 py-4 flex items-center gap-3 border-b border-gray-100 bg-white shrink-0">
                  <button onClick={resetForm} className="p-2 -ml-2 text-gray-500 hover:bg-gray-100 rounded-full">
                      <ChevronLeft size={24} />
                  </button>
                  <h2 className="text-xl font-bold text-gray-800">Новая вещь</h2>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-5 pb-32 no-scrollbar">
                  {/* Image Upload Area */}
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`w-full h-64 rounded-[24px] border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-colors relative overflow-hidden mb-6 ${
                        imagePreview ? 'border-transparent bg-gray-50' : 'border-gray-200 bg-[#F8F9FA] hover:bg-gray-100'
                    }`}
                  >
                      {imagePreview ? (
                          <>
                            <img src={imagePreview} alt="Preview" className="w-full h-full object-contain" />
                            <div className="absolute bottom-3 right-3 bg-white/80 p-2 rounded-full shadow-sm backdrop-blur-sm">
                                <Camera size={20} className="text-gray-600" />
                            </div>
                          </>
                      ) : (
                          <>
                            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-3 text-[#265EAA]">
                                <Camera size={28} strokeWidth={1.5} />
                            </div>
                            <p className="text-gray-600 font-medium">Нажмите, чтобы сделать фото</p>
                            <p className="text-gray-400 text-xs mt-1">или выбрать из галереи</p>
                          </>
                      )}
                      <input 
                        type="file" 
                        accept="image/*" 
                        ref={fileInputRef} 
                        className="hidden" 
                        onChange={handleFileChange}
                      />
                  </div>

                  {/* Auto Fill Button */}
                  <button 
                    onClick={handleAutoFill}
                    disabled={!imagePreview || isAnalyzing}
                    className={`w-full py-3.5 rounded-[16px] flex items-center justify-center gap-2 font-medium mb-8 transition-all ${
                        !imagePreview 
                        ? 'bg-[#F6F6F6] text-gray-400' 
                        : isAnalyzing 
                            ? 'bg-blue-50 text-[#265EAA]'
                            : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white shadow-md'
                    }`}
                  >
                     {isAnalyzing ? (
                         <>
                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-[#265EAA] border-t-transparent"></div>
                            <span>Анализируем...</span>
                         </>
                     ) : (
                         <>
                            <Sparkles size={18} />
                            <span>Автоматическое заполнение (AI)</span>
                         </>
                     )}
                  </button>

                  {/* Form Fields */}
                  <div className="space-y-5 mb-8">
                      <div>
                          <label className="block text-[13px] font-semibold text-gray-700 mb-2 pl-1">Название</label>
                          <input 
                            type="text" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Например: Синие джинсы"
                            className="w-full px-4 py-3.5 bg-[#F6F6F6] rounded-[16px] focus:outline-none focus:ring-2 focus:ring-[#265EAA]/20 text-gray-800 placeholder-gray-400"
                          />
                      </div>

                      <div className="flex gap-4">
                        <div className="flex-1 min-w-0">
                            <label className="block text-[13px] font-semibold text-gray-700 mb-2 pl-1">Категория</label>
                            <div className="relative">
                                <select 
                                    value={itemCategory}
                                    onChange={(e) => setItemCategory(e.target.value as Category)}
                                    className="w-full pl-4 pr-10 py-3.5 bg-[#F6F6F6] rounded-[16px] focus:outline-none focus:ring-2 focus:ring-[#265EAA]/20 appearance-none text-gray-800"
                                >
                                    {Object.values(Category).map(c => (
                                        <option key={c} value={c}>{categoryLabels[c] || c}</option>
                                    ))}
                                </select>
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                    <ChevronDown size={18} />
                                </div>
                            </div>
                        </div>
                        <div className="flex-1 min-w-0">
                            <label className="block text-[13px] font-semibold text-gray-700 mb-2 pl-1">Бренд</label>
                            <input 
                                type="text" 
                                value={brand}
                                onChange={(e) => setBrand(e.target.value)}
                                placeholder="Zara, H&M..."
                                className="w-full px-4 py-3.5 bg-[#F6F6F6] rounded-[16px] focus:outline-none focus:ring-2 focus:ring-[#265EAA]/20 text-gray-800 placeholder-gray-400"
                            />
                        </div>
                      </div>

                      {/* Seasonality */}
                      <div>
                          <label className="block text-[13px] font-semibold text-gray-700 mb-2 pl-1">Сезонность</label>
                          <div className="grid grid-cols-4 gap-2">
                              {seasonOptions.map((opt) => {
                                  const isActive = seasons.includes(opt.id);
                                  return (
                                    <button
                                        key={opt.id}
                                        onClick={() => toggleSeason(opt.id)}
                                        className={`flex flex-col items-center justify-center py-2.5 rounded-[14px] transition-all border ${
                                            isActive 
                                            ? 'bg-[#265EAA] text-white border-[#265EAA] shadow-md' 
                                            : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                                        }`}
                                    >
                                        <div className="mb-1">{opt.icon}</div>
                                        <span className="text-[10px] font-medium">{opt.label}</span>
                                    </button>
                                  );
                              })}
                          </div>
                      </div>

                      {tags.length > 0 && (
                          <div>
                              <label className="block text-[13px] font-semibold text-gray-700 mb-2 pl-1">Теги</label>
                              <div className="flex flex-wrap gap-2">
                                  {tags.map((tag, idx) => (
                                      <span key={idx} className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                                          {tag}
                                          <button onClick={() => setTags(tags.filter((_, i) => i !== idx))}><X size={12} /></button>
                                      </span>
                                  ))}
                              </div>
                          </div>
                      )}
                  </div>

                  {/* Add Button (Now part of the scroll view with extra spacing) */}
                  <button 
                    onClick={handleSave}
                    disabled={!name || !imagePreview}
                    className={`w-full py-4 rounded-[14px] flex items-center justify-center gap-2 font-bold text-[15px] transition-colors ${
                        !name || !imagePreview 
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                        : 'bg-[#265EAA] text-white shadow-lg shadow-blue-200 hover:bg-[#1e4b8a]'
                    }`}
                  >
                      <Save size={20} />
                      Добавить в гардероб
                  </button>
              </div>
          </div>
      );
  }

  return (
    <div className="pb-24 pt-4 px-2 h-full flex flex-col">
       <div className="flex justify-between items-center px-2 mb-4">
           <h2 className="text-2xl font-bold text-gray-800">Гардероб</h2>
           <button 
             onClick={() => setIsAdding(true)}
             className="bg-[#265EAA] text-white p-3 rounded-full shadow-lg shadow-blue-200 hover:bg-blue-700 transition flex items-center justify-center"
           >
               <Plus size={24} />
           </button>
       </div>

       {/* Search & Filter Bar */}
       <div className="flex gap-3 px-2 mb-6">
           <div className="flex-1 bg-white rounded-xl flex items-center px-4 py-3 shadow-sm border border-gray-100 focus-within:ring-2 focus-within:ring-[#265EAA]/10 transition-shadow">
               <Search className="text-gray-400 mr-2" size={18} />
               <input 
                  type="text" 
                  placeholder="Поиск вещей..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent outline-none text-sm w-full text-gray-600 placeholder-gray-400"
               />
               {searchQuery && (
                   <button onClick={() => setSearchQuery('')} className="text-gray-400 hover:text-gray-600">
                       <X size={16} />
                   </button>
               )}
           </div>
           <button className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 text-gray-500 hover:bg-gray-50 active:scale-95 transition-transform">
               <Filter size={18} />
           </button>
       </div>

       {/* Category Chips - Beautiful modern tabs */}
       <div className="flex overflow-x-auto gap-3 px-2 py-1 no-scrollbar mb-4 items-center">
           {categories.map(cat => (
               <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`whitespace-nowrap px-5 py-2 rounded-full text-[13px] font-semibold transition-all duration-300 transform active:scale-95 ${
                      activeCategory === cat 
                      ? 'bg-[#265EAA] text-white shadow-md shadow-blue-500/20 ring-1 ring-[#265EAA]' 
                      : 'bg-white text-gray-600 shadow-sm border border-gray-100 hover:bg-gray-50'
                  }`}
               >
                   {categoryLabels[cat] || cat}
               </button>
           ))}
       </div>

       {/* Grid */}
       <div className="grid grid-cols-2 gap-3 px-2 overflow-y-auto pb-20 no-scrollbar">
           {filteredItems.map(item => (
               <div key={item.id} className="bg-white rounded-[20px] p-3 shadow-sm border border-gray-100 flex flex-col group relative transition-transform hover:-translate-y-1 duration-300">
                   <div className="bg-[#F8F9FA] rounded-[16px] h-40 flex items-center justify-center mb-3 relative overflow-hidden">
                       <img src={item.imageUrl} alt={item.name} className="h-full w-full object-contain p-2 group-hover:scale-105 transition-transform duration-500" />
                       {item.brand && (
                           <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-full text-[9px] font-bold text-gray-500 shadow-sm border border-gray-50">
                               {item.brand}
                           </div>
                       )}
                   </div>
                   <div className="flex flex-col gap-1 px-1">
                        <h4 className="font-semibold text-gray-800 text-[13px] truncate">{item.name}</h4>
                        <div className="flex items-center justify-between">
                             <p className="text-[11px] text-gray-400 font-medium">{categoryLabels[item.category] || item.category}</p>
                             {item.seasons && item.seasons.includes('Зима') && <Snowflake size={12} className="text-blue-300" />}
                             {item.seasons && item.seasons.includes('Лето') && <Sun size={12} className="text-orange-300" />}
                        </div>
                   </div>
               </div>
           ))}
           {filteredItems.length === 0 && (
               <div className="col-span-2 text-center py-16 flex flex-col items-center">
                   <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm border border-gray-50">
                       <Search size={24} className="text-gray-300" />
                   </div>
                   <p className="text-gray-400 text-sm font-medium">
                       {searchQuery ? 'Ничего не найдено' : 'В этой категории пока пусто'}
                   </p>
                   <p className="text-gray-300 text-xs mt-1">Добавьте что-нибудь новенькое!</p>
               </div>
           )}
       </div>
    </div>
  );
};

export default WardrobeGrid;