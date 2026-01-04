import React, { useState, useEffect, useRef } from 'react';
import { Home, Shirt, User, Heart, CloudSun, Plus, Settings, Thermometer, Heart as HeartOutline, ArrowRight, MapPin, RefreshCw, Sun, CloudRain, Snowflake, CloudLightning, Cloud } from 'lucide-react';
import { MOCK_WARDROBE, INITIAL_WEATHER, USER_PROFILE } from './constants';
import { ClothingItem, Outfit, WeatherData, ForecastDay, Subscription } from './types';
import OutfitCard from './components/OutfitCard';
import ForgottenItems from './components/ForgottenItems';
import Stats from './components/Stats';
import WardrobeGrid from './components/WardrobeGrid';
import Onboarding from './components/Onboarding';
import VideoPlayer from './components/VideoPlayer';
import Authentication from './components/Authentication';
import ProfileSettings from './components/ProfileSettings';
import SubscriptionBlock from './components/SubscriptionBlock';
import SubscriptionModal from './components/Subscription';
import AdminPanel from './components/AdminPanel';
import { generateDailyOutfit } from './services/geminiService';
import { motion, AnimatePresence } from 'framer-motion';
import { createTrialSubscription, createPaidSubscription, isSubscriptionActive, loadSubscription, saveSubscription } from './utils/subscriptionHelpers';
import { saveSubscriptionRequest } from './utils/subscriptionStorage';

enum Tab {
  HOME = 'Home',
  WARDROBE = 'Wardrobe',
  LOOKS = 'Looks',
  PROFILE = 'Profile'
}

const App: React.FC = () => {
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [showVideo, setShowVideo] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userProfile, setUserProfile] = useState(USER_PROFILE);
  const [activeTab, setActiveTab] = useState<Tab>(Tab.HOME);
  const [wardrobe, setWardrobe] = useState<ClothingItem[]>(MOCK_WARDROBE);
  const [currentOutfit, setCurrentOutfit] = useState<Outfit | null>(null);
  const [savedOutfits, setSavedOutfits] = useState<Outfit[]>([]);
  const [loadingOutfit, setLoadingOutfit] = useState<boolean>(false);
  
  // Subscription state
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [showSubscription, setShowSubscription] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  
  // Hidden admin access counters
  const profileClickCount = useRef(0);
  const homeClickCount = useRef(0);
  const looksClickCount = useRef(0);
  
  // Weather state initialized with default, updated via API
  const [weather, setWeather] = useState<WeatherData>(INITIAL_WEATHER);
  // locationName state kept for logic consistency, though UI is removed
  const [locationName, setLocationName] = useState<string>('Поиск спутников...');
  const lastFetchCoords = useRef<{lat: number, lon: number} | null>(null);
  
  // Load subscription on mount and check for updates
  useEffect(() => {
    const loadedSubscription = loadSubscription();
    if (loadedSubscription) {
      setSubscription(loadedSubscription);
    }
    
    // Check for subscription updates every 2 seconds (for admin approval)
    const interval = setInterval(() => {
      const currentSubscription = loadSubscription();
      if (currentSubscription) {
        setSubscription(currentSubscription);
      }
    }, 2000);
    
    return () => clearInterval(interval);
  }, []);
  
  // Check subscription status
  const subscriptionActive = subscription ? isSubscriptionActive(subscription) : false;

  // Fetch Weather with watchPosition for constant updates
  useEffect(() => {
    let watchId: number | null = null;

    if ("geolocation" in navigator) {
      const fetchWeather = async (latitude: number, longitude: number) => {
        // Simple throttle: don't refetch if moved less than ~1km (approx 0.01 deg) to save API calls and renders
        if (lastFetchCoords.current) {
            const latDiff = Math.abs(latitude - lastFetchCoords.current.lat);
            const lonDiff = Math.abs(longitude - lastFetchCoords.current.lon);
            if (latDiff < 0.01 && lonDiff < 0.01) return; 
        }

        try {
          // Using Open-Meteo as a reliable free alternative to Gismeteo for coordinate-based weather
          // Added timezone=auto to get correct local time weather
          // Requesting daily forecast for next 4 days (today + 3)
          const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&wind_speed_unit=ms&timezone=auto&forecast_days=4`
          );
          const data = await response.json();
          
          if (data.current) {
            const temp = Math.round(data.current.temperature_2m);
            const code = data.current.weather_code;
            const condition = mapWeatherCode(code);
            
            // Process forecast (skip index 0 as it is today)
            const forecast: ForecastDay[] = [];
            if (data.daily && data.daily.time) {
                for(let i = 1; i < data.daily.time.length; i++) {
                    forecast.push({
                        date: new Date(data.daily.time[i]).toLocaleDateString('ru-RU', { weekday: 'short' }),
                        tempMax: Math.round(data.daily.temperature_2m_max[i]),
                        tempMin: Math.round(data.daily.temperature_2m_min[i]),
                        code: data.daily.weather_code[i]
                    });
                }
            }

            setWeather({
              temp,
              condition,
              description: `Ветер ${data.current.wind_speed_10m || 0} м/с`,
              forecast
            });
            setLocationName("Текущее местоположение");
            lastFetchCoords.current = { lat: latitude, lon: longitude };
            
            // Fetch city name from coordinates using reverse geocoding (only if city is empty)
            if (!userProfile.city) {
              try {
                const geoResponse = await fetch(
                  `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=ru`
                );
                const geoData = await geoResponse.json();
                if (geoData.city || geoData.locality) {
                  const cityName = geoData.city || geoData.locality;
                  setUserProfile(prev => ({
                    ...prev,
                    city: cityName
                  }));
                }
              } catch (geoError) {
                console.warn("Failed to fetch city name", geoError);
              }
            }
          }
        } catch (error) {
          console.error("Failed to fetch weather", error);
          setLocationName(userProfile.city || "Неизвестно");
        }
      };

      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          fetchWeather(latitude, longitude);
        }, 
        (error) => {
           console.warn("Geolocation denied or error", error);
           setLocationName(userProfile.city);
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
      );
    } else {
        setLocationName(userProfile.city);
    }

    return () => {
        if (watchId !== null) navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  // Update outfit when wardrobe or weather changes (only if no outfit exists yet)
  useEffect(() => {
    if (wardrobe.length > 0 && !currentOutfit) {
        fetchDailyOutfit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wardrobe]); 

  const mapWeatherCode = (code: number): string => {
      if (code === 0) return 'Ясно';
      if (code === 1 || code === 2 || code === 3) return 'Облачно';
      if (code === 45 || code === 48) return 'Туман';
      if (code >= 51 && code <= 55) return 'Морось';
      if (code >= 61 && code <= 67) return 'Дождь';
      if (code >= 71 && code <= 77) return 'Снег';
      if (code >= 80 && code <= 82) return 'Ливень';
      if (code >= 95 && code <= 99) return 'Гроза';
      return 'Облачно';
  };

  const renderWeatherIcon = (code: number, size: number = 20) => {
      if (code === 0) return <Sun size={size} className="text-yellow-500" />;
      if (code >= 1 && code <= 3) return <CloudSun size={size} className="text-blue-400" />;
      if (code >= 61 && code <= 67 || (code >= 80 && code <= 82)) return <CloudRain size={size} className="text-blue-600" />;
      if (code >= 71 && code <= 77) return <Snowflake size={size} className="text-blue-300" />;
      if (code >= 95) return <CloudLightning size={size} className="text-purple-500" />;
      return <Cloud size={size} className="text-gray-400" />;
  };

  const fetchDailyOutfit = async () => {
    if (wardrobe.length === 0) return;

    setLoadingOutfit(true);
    
    // Use the current real weather state and user profile
    const result = await generateDailyOutfit(wardrobe, weather, userProfile);
    
    // Map IDs back to full objects
    const items = result.selectedItemIds
      .map(id => wardrobe.find(i => i.id === id))
      .filter((i): i is ClothingItem => !!i);

    const newOutfit: Outfit = {
      items,
      score: 95,
      tags: result.tags,
      reasoning: result.reasoning,
      trendSources: result.trendSources
    };

    setCurrentOutfit(newOutfit);
    setLoadingOutfit(false);
  };

  const handleAcceptOutfit = () => {
    if (!currentOutfit) return;
    
    // Update 'lastWorn' for these items
    const now = new Date();
    const updatedWardrobe = wardrobe.map(item => {
      const isSelected = currentOutfit.items.some(selected => selected.id === item.id);
      return isSelected ? { ...item, lastWorn: now } : item;
    });
    
    setWardrobe(updatedWardrobe);
    alert("Отличный выбор! Статистика обновлена.");
  };

  // Determine if current outfit is already saved
  const isSaved = currentOutfit ? savedOutfits.some(o => o.reasoning === currentOutfit.reasoning) : false;

  const handleSaveOutfit = () => {
    if (!currentOutfit) return;
    if (isSaved) return;
    
    setSavedOutfits(prev => [currentOutfit, ...prev]);
    // Visual feedback handled by isSaved state in OutfitCard
  };

  const handleDeleteOutfit = (outfitToDelete: Outfit) => {
    setSavedOutfits(prev => prev.filter(o => o !== outfitToDelete));
  };

  const handleAddItem = (newItem: ClothingItem) => {
      setWardrobe(prev => [newItem, ...prev]);
  };

  // Handle subscription request
  const handleSubscriptionRequest = (screenshotUrl: string) => {
    if (!userProfile.email) return;
    
    const request = {
      id: Date.now().toString(),
      userId: userProfile.email,
      userName: userProfile.name,
      userEmail: userProfile.email,
      screenshotUrl,
      createdAt: Date.now(),
      status: 'pending' as const
    };
    
    saveSubscriptionRequest(request);
    setShowSubscription(false);
  };

  // Handle subscription approval
  const handleApproveSubscription = (userId: string) => {
    if (userId === userProfile.email && subscription) {
      const now = Date.now();
      const SUBSCRIPTION_MONTH_DAYS = 30;
      const subscriptionEndsAt = now + (SUBSCRIPTION_MONTH_DAYS * 24 * 60 * 60 * 1000);
      
      const newSubscription: Subscription = {
        isActive: true,
        trialEndsAt: null,
        subscriptionEndsAt,
        registeredAt: subscription.registeredAt // Preserve original registration date
      };
      
      setSubscription(newSubscription);
      saveSubscription(newSubscription);
    }
  };

  // Handle admin panel access
  const handleTabClick = (tab: Tab) => {
    // Reset counters if wrong sequence
    if (tab === Tab.WARDROBE) {
      profileClickCount.current = 0;
      homeClickCount.current = 0;
      looksClickCount.current = 0;
    }
    
    if (tab === Tab.PROFILE) {
      profileClickCount.current += 1;
      if (profileClickCount.current > 4) {
        profileClickCount.current = 1;
      }
    } else if (tab === Tab.HOME) {
      if (profileClickCount.current === 4) {
        homeClickCount.current += 1;
        if (homeClickCount.current > 2) {
          profileClickCount.current = 0;
          homeClickCount.current = 0;
          looksClickCount.current = 0;
        }
      } else {
        profileClickCount.current = 0;
        homeClickCount.current = 0;
        looksClickCount.current = 0;
      }
    } else if (tab === Tab.LOOKS) {
      if (profileClickCount.current === 4 && homeClickCount.current === 2) {
        looksClickCount.current += 1;
        if (looksClickCount.current === 1) {
          setShowAdminPassword(true);
          profileClickCount.current = 0;
          homeClickCount.current = 0;
          looksClickCount.current = 0;
        } else {
          profileClickCount.current = 0;
          homeClickCount.current = 0;
          looksClickCount.current = 0;
        }
      } else {
        profileClickCount.current = 0;
        homeClickCount.current = 0;
        looksClickCount.current = 0;
      }
    }
    
    setActiveTab(tab);
  };

  // Handle admin password
  useEffect(() => {
    if (showAdminPassword && adminPassword === 'Artem2010') {
      setShowAdminPanel(true);
      setShowAdminPassword(false);
      setAdminPassword('');
    }
  }, [adminPassword, showAdminPassword]);

  const renderContent = () => {
    // Block content if subscription is not active
    if (!subscriptionActive && subscription) {
      return <SubscriptionBlock subscription={subscription} onSubscribe={() => setShowSubscription(true)} />;
    }
    switch (activeTab) {
      case Tab.HOME:
        return (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="pb-32 px-5 pt-8 overflow-y-auto h-full no-scrollbar font-sans"
          >
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                  <motion.div 
                    initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                  >
                     {renderWeatherIcon(weather.forecast[0]?.code ?? 0, 34)}
                  </motion.div>
                  <div className="flex flex-col -space-y-0.5">
                    <span className="font-bold text-gray-800 text-xl tracking-tight">
                        {weather.temp > 0 ? '+' : ''}{weather.temp}°C
                    </span>
                    <span className="text-[12px] text-gray-400 font-medium">{weather.condition}</span>
                  </div>
              </div>

              <div className="text-[21px] font-medium text-gray-800 tracking-tight pl-4">
                 WardrobeWizard
              </div>
              
              <div className="relative">
                {userProfile.avatarUrl ? (
                  <img 
                    src={userProfile.avatarUrl} 
                    alt="Profile" 
                    className="w-10 h-10 rounded-full border border-gray-100 object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gray-200 border border-gray-100 flex items-center justify-center">
                    <User size={20} className="text-gray-400" />
                  </div>
                )}
                <div className="absolute -top-1 -right-1 bg-white rounded-full p-0.5 shadow-sm border border-gray-100">
                    <Settings size={14} className="text-[#265EAA]" strokeWidth={2.5} />
                </div>
              </div>
            </div>

            {/* Forecast Row */}
            {weather.forecast.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="flex justify-between gap-3 mb-6"
              >
                {weather.forecast.map((day, idx) => (
                  <div key={idx} className="flex-1 bg-white rounded-2xl py-3 px-1 flex flex-col items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.02)] border border-white">
                    <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">{day.date}</span>
                    <div className="mb-2">
                        {renderWeatherIcon(day.code, 20)}
                    </div>
                    <div className="text-xs font-bold text-gray-700 flex items-center gap-1">
                      {day.tempMax > 0 ? '+' : ''}{day.tempMax}° 
                      <span className="text-gray-300 font-normal text-[10px]">{day.tempMin > 0 ? '+' : ''}{day.tempMin}°</span>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
            
            {wardrobe.length === 0 ? (
                // Empty State
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-white rounded-[32px] p-8 text-center shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-white mt-4"
                >
                    <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Shirt size={40} className="text-[#265EAA]" strokeWidth={1.5} />
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 mb-3">Гардероб пуст</h3>
                    <p className="text-gray-500 text-sm mb-8 leading-relaxed">
                        Добавьте свои вещи, чтобы я мог начать составлять для вас стильные образы на каждый день.
                    </p>
                    <motion.button 
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setActiveTab(Tab.WARDROBE)}
                        className="w-full bg-[#265EAA] hover:bg-[#1e4b8a] text-white py-4 px-6 rounded-[14px] flex items-center justify-center gap-2 text-[15px] font-semibold transition-colors shadow-sm shadow-blue-200"
                    >
                        <Plus size={20} />
                        Добавить первую вещь
                    </motion.button>
                </motion.div>
            ) : (
                // Regular Content
                <>
                    {/* Main Card */}
                    <OutfitCard 
                        outfit={currentOutfit} 
                        loading={loadingOutfit} 
                        onAccept={handleAcceptOutfit}
                        onRegenerate={fetchDailyOutfit}
                        onSave={handleSaveOutfit}
                        isSaved={isSaved}
                    />

                    {/* Forgotten Items */}
                    <ForgottenItems items={wardrobe} />
                </>
            )}
          </motion.div>
        );
      case Tab.WARDROBE:
        return (
            <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="h-full"
            >
                <WardrobeGrid wardrobe={wardrobe} onAddItem={handleAddItem} />
            </motion.div>
        );
      case Tab.LOOKS:
        return (
            <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="h-full"
            >
                <Stats wardrobe={wardrobe} savedOutfits={savedOutfits} onDeleteOutfit={handleDeleteOutfit} />
            </motion.div>
        );
      case Tab.PROFILE:
        return (
            <ProfileSettings
              profile={userProfile}
              subscription={subscription}
              onUpdateProfile={setUserProfile}
              onLogout={() => {
                setIsAuthenticated(false);
                setShowAuth(true);
              }}
              onSubscribe={() => setShowSubscription(true)}
            />
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full h-screen bg-[#EEF4FD] flex justify-center overflow-hidden">
      {/* Authentication */}
      <AnimatePresence>
        {showAuth && (
            <motion.div
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 z-[100]"
            >
                <Authentication 
                  onComplete={(userData) => {
                    setUserProfile(prev => ({
                      ...prev,
                      name: userData.name,
                      email: userData.email
                    }));
                    // Create trial subscription for new user
                    const newSubscription = createTrialSubscription();
                    setSubscription(newSubscription);
                    saveSubscription(newSubscription);
                    setShowAuth(false);
                    setIsAuthenticated(true);
                  }} 
                />
            </motion.div>
        )}
      </AnimatePresence>

      {/* Video Player */}
      <AnimatePresence>
        {showVideo && (
            <motion.div
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 z-[100]"
            >
                <VideoPlayer 
                  videoPath="/video.mp4" 
                  onComplete={() => {
                    setShowVideo(false);
                    setShowOnboarding(false);
                    setShowAuth(true);
                  }} 
                />
            </motion.div>
        )}
      </AnimatePresence>

      {/* Onboarding Overlay */}
      <AnimatePresence>
        {showOnboarding && !showVideo && !showAuth && (
            <motion.div
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 z-[100]"
            >
                <Onboarding onComplete={() => setShowVideo(true)} />
            </motion.div>
        )}
      </AnimatePresence>

      {/* Subscription Modal */}
      <AnimatePresence>
        {showSubscription && (
          <SubscriptionModal
            subscription={subscription || createTrialSubscription()}
            onClose={() => setShowSubscription(false)}
            onRequestSubmitted={handleSubscriptionRequest}
          />
        )}
      </AnimatePresence>

      {/* Admin Panel */}
      <AnimatePresence>
        {showAdminPanel && (
          <AdminPanel
            onClose={() => setShowAdminPanel(false)}
            onApproveSubscription={handleApproveSubscription}
          />
        )}
      </AnimatePresence>

      {/* Admin Password Input */}
      {showAdminPassword && (
        <div className="fixed inset-0 z-[110] bg-black/50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-6 max-w-md w-full"
          >
            <h2 className="text-xl font-bold text-[#1A1A1A] mb-4">Введите пароль</h2>
            <input
              type="password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Пароль"
              className="w-full px-4 py-3 border border-gray-200 rounded-2xl mb-4 focus:outline-none focus:ring-2 focus:ring-[#265EAA]"
              autoFocus
            />
            <div className="flex gap-3">
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setShowAdminPassword(false);
                  setAdminPassword('');
                }}
                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-2xl font-semibold hover:bg-gray-200 transition-colors"
              >
                Отмена
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  if (adminPassword === 'Artem2010') {
                    setShowAdminPanel(true);
                    setShowAdminPassword(false);
                    setAdminPassword('');
                  }
                }}
                className="flex-1 py-3 bg-[#265EAA] text-white rounded-2xl font-semibold hover:bg-[#1e4b8a] transition-colors"
              >
                Войти
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Mobile Frame Container */}
      {isAuthenticated && (
      <div className="w-full max-w-md h-full bg-[#EEF4FD] relative shadow-2xl flex flex-col font-sans">
        
        {/* Main Content Area */}
        <div className="flex-1 overflow-hidden relative">
            <AnimatePresence mode="wait">
               {renderContent()}
            </AnimatePresence>
        </div>

        {/* Bottom Navigation */}
        <div className="bg-white border-t border-gray-200 px-6 py-3 flex justify-between items-center absolute bottom-0 w-full pb-8 z-50 rounded-t-[24px]">
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={() => handleTabClick(Tab.HOME)}
            className={`flex flex-col items-center gap-1.5 transition-colors ${activeTab === Tab.HOME ? 'text-[#265EAA]' : 'text-gray-400'}`}
          >
            <Home size={26} strokeWidth={activeTab === Tab.HOME ? 2.5 : 2} />
            <span className="text-[11px] font-medium tracking-wide">Главная</span>
          </motion.button>
          
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={() => handleTabClick(Tab.WARDROBE)}
            className={`flex flex-col items-center gap-1.5 transition-colors ${activeTab === Tab.WARDROBE ? 'text-[#265EAA]' : 'text-gray-400'}`}
          >
            {/* Simulating Hanger icon using Shirt roughly, but naming it Wardrobe */}
            <Shirt size={26} strokeWidth={activeTab === Tab.WARDROBE ? 2.5 : 2} />
            <span className="text-[11px] font-medium tracking-wide">Гардероб</span>
          </motion.button>

          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={() => handleTabClick(Tab.LOOKS)}
            className={`flex flex-col items-center gap-1.5 transition-colors ${activeTab === Tab.LOOKS ? 'text-[#265EAA]' : 'text-gray-400'}`}
          >
            <Heart size={26} strokeWidth={activeTab === Tab.LOOKS ? 2.5 : 2} />
            <span className="text-[11px] font-medium tracking-wide">Образы</span>
          </motion.button>

          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={() => handleTabClick(Tab.PROFILE)}
            className={`flex flex-col items-center gap-1.5 transition-colors ${activeTab === Tab.PROFILE ? 'text-[#265EAA]' : 'text-gray-400'}`}
          >
            <User size={26} strokeWidth={activeTab === Tab.PROFILE ? 2.5 : 2} />
            <span className="text-[11px] font-medium tracking-wide">Профиль</span>
          </motion.button>
        </div>
      </div>
      )}
    </div>
  );
};

export default App;