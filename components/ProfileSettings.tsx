import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, MapPin, Camera, LogOut, Save, X, CreditCard, Crown } from 'lucide-react';
import { UserProfile, Subscription } from '../types';
import { isSubscriptionActive, getDaysRemaining } from '../utils/subscriptionHelpers';

interface ProfileSettingsProps {
  profile: UserProfile;
  subscription: Subscription | null;
  onUpdateProfile: (profile: UserProfile) => void;
  onLogout: () => void;
  onSubscribe: () => void;
}

const ProfileSettings: React.FC<ProfileSettingsProps> = ({ profile, subscription, onUpdateProfile, onLogout, onSubscribe }) => {
  const [editedProfile, setEditedProfile] = useState<UserProfile>(profile);
  const [isEditing, setIsEditing] = useState(false);

  // Sync editedProfile when profile prop changes
  useEffect(() => {
    setEditedProfile(profile);
  }, [profile]);

  const handleSave = () => {
    onUpdateProfile(editedProfile);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedProfile(profile);
    setIsEditing(false);
  };

  return (
    <div className="h-full overflow-y-auto pb-32 px-5 pt-8 no-scrollbar">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-[#1A1A1A]">Настройки профиля</h1>
        {isEditing ? (
          <div className="flex gap-2">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleCancel}
              className="p-2 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
            >
              <X size={20} />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleSave}
              className="p-2 rounded-xl bg-[#265EAA] text-white hover:bg-[#1e4b8a] transition-colors"
            >
              <Save size={20} />
            </motion.button>
          </div>
        ) : (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsEditing(true)}
            className="px-4 py-2 rounded-xl bg-[#265EAA] text-white text-sm font-semibold hover:bg-[#1e4b8a] transition-colors"
          >
            Редактировать
          </motion.button>
        )}
      </div>

      {/* Avatar Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-6 mb-4 shadow-sm border border-white"
      >
        <div className="flex flex-col items-center">
          <div className="relative mb-4">
            {editedProfile.avatarUrl ? (
              <img
                src={editedProfile.avatarUrl}
                alt={editedProfile.name}
                className="w-24 h-24 rounded-full object-cover border-4 border-gray-100"
                onError={(e) => {
                  // If image fails to load, clear the URL
                  setEditedProfile({ ...editedProfile, avatarUrl: '' });
                }}
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gray-200 border-4 border-gray-100 flex items-center justify-center">
                <User size={40} className="text-gray-400" />
              </div>
            )}
          </div>
          <div className="flex items-center justify-center gap-2 mb-1 flex-wrap">
            <h2 className="text-xl font-bold text-[#1A1A1A]">{editedProfile.name}</h2>
            {subscription && isSubscriptionActive(subscription) && (
              <div className="flex items-center gap-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                <Crown size={14} />
                <span>PRO</span>
              </div>
            )}
          </div>
          <p className="text-gray-500 text-sm">{editedProfile.email || 'email@example.com'}</p>
        </div>
      </motion.div>

      {/* Personal Information */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-3xl p-6 mb-4 shadow-sm border border-white"
      >
        <h3 className="text-lg font-bold text-[#1A1A1A] mb-4 flex items-center gap-2">
          <User size={20} className="text-[#265EAA]" />
          Личная информация
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Имя</label>
            {isEditing ? (
              <input
                type="text"
                value={editedProfile.name}
                onChange={(e) => setEditedProfile({ ...editedProfile, name: e.target.value })}
                placeholder="Введите ваше имя"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#265EAA] focus:border-transparent text-[#1A1A1A] placeholder:text-gray-400"
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-2xl text-[#1A1A1A]">{profile.name || 'Не указано'}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            {isEditing ? (
              <input
                type="email"
                value={editedProfile.email || ''}
                onChange={(e) => setEditedProfile({ ...editedProfile, email: e.target.value })}
                placeholder="example@mail.com"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#265EAA] focus:border-transparent text-[#1A1A1A] placeholder:text-gray-400"
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-2xl text-[#1A1A1A]">{profile.email || 'Не указано'}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <MapPin size={16} className="text-gray-400" />
              Город
            </label>
            {isEditing ? (
              <input
                type="text"
                value={editedProfile.city || ''}
                onChange={(e) => setEditedProfile({ ...editedProfile, city: e.target.value })}
                placeholder="Введите город"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#265EAA] focus:border-transparent text-[#1A1A1A] placeholder:text-gray-400"
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-2xl text-[#1A1A1A]">{profile.city || 'Не указано'}</p>
            )}
          </div>
          {isEditing && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Camera size={16} className="text-gray-400" />
                URL аватара
              </label>
              <input
                type="url"
                value={editedProfile.avatarUrl || ''}
                onChange={(e) => setEditedProfile({ ...editedProfile, avatarUrl: e.target.value })}
                placeholder="https://example.com/avatar.jpg"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#265EAA] focus:border-transparent text-[#1A1A1A] placeholder:text-gray-400 text-sm"
              />
              <p className="mt-1 text-xs text-gray-500">Вставьте URL изображения для аватара</p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Subscription Status */}
      {subscription && isSubscriptionActive(subscription) ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-6 mb-4"
        >
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl p-4 border border-yellow-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Crown size={20} className="text-yellow-600" />
                <span className="font-semibold text-[#1A1A1A]">Подписка PRO активна</span>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Осталось дней: <span className="font-semibold text-[#265EAA]">{getDaysRemaining(subscription)}</span>
            </p>
            <button
              type="button"
              onClick={onSubscribe}
              className="w-full bg-[#265EAA] text-white py-3 rounded-xl font-semibold text-sm hover:bg-[#1e4b8a] transition-colors flex items-center justify-center gap-2 shadow-md shadow-blue-200"
            >
              <CreditCard size={16} />
              Досрочно оплатить
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-6 mb-4"
        >
          <button
            type="button"
            onClick={onSubscribe}
            className="w-full bg-[#265EAA] text-white py-4 rounded-2xl font-semibold text-[15px] hover:bg-[#1e4b8a] transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-200 cursor-pointer"
          >
            <CreditCard size={18} />
            Купить подписку
          </button>
        </motion.div>
      )}

      {/* Logout Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-4"
      >
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={onLogout}
          className="w-full bg-red-50 text-red-600 py-4 rounded-2xl font-semibold text-[15px] hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
        >
          <LogOut size={18} />
          Выйти из аккаунта
        </motion.button>
      </motion.div>
    </div>
  );
};

export default ProfileSettings;

