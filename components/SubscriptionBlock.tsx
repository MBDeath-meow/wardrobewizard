import React from 'react';
import { motion } from 'framer-motion';
import { Lock, CreditCard } from 'lucide-react';
import { Subscription } from '../types';
import { getDaysRemaining } from '../utils/subscriptionHelpers';

interface SubscriptionBlockProps {
  subscription: Subscription;
  onSubscribe: () => void;
}

const SubscriptionBlock: React.FC<SubscriptionBlockProps> = ({ subscription, onSubscribe }) => {
  const daysRemaining = getDaysRemaining(subscription);

  return (
    <div className="h-full flex items-center justify-center px-5">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-xl"
      >
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Lock size={40} className="text-red-600" />
        </div>
        <h2 className="text-2xl font-bold text-[#1A1A1A] mb-3">Подписка истекла</h2>
        {daysRemaining > 0 ? (
          <p className="text-gray-600 mb-6">
            Осталось дней пробного периода: <span className="font-semibold">{daysRemaining}</span>
          </p>
        ) : (
          <p className="text-gray-600 mb-6">
            Ваш пробный период истек. Для продолжения использования приложения необходимо оформить подписку.
          </p>
        )}
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={onSubscribe}
          className="w-full bg-[#265EAA] text-white py-4 rounded-2xl font-semibold text-[15px] hover:bg-[#1e4b8a] transition-colors flex items-center justify-center gap-2"
        >
          <CreditCard size={20} />
          Купить подписку
        </motion.button>
      </motion.div>
    </div>
  );
};

export default SubscriptionBlock;

