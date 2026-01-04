import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Upload, CheckCircle, Clock, X } from 'lucide-react';

interface SubscriptionProps {
  subscription: Subscription;
  onClose: () => void;
  onRequestSubmitted: (screenshotUrl: string) => void;
}

type PaymentStep = 'info' | 'confirm' | 'screenshot' | 'submitted';

const Subscription: React.FC<SubscriptionProps> = ({ subscription, onClose, onRequestSubmitted }) => {
  const [step, setStep] = useState<PaymentStep>('info');
  const [screenshot, setScreenshot] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const paymentUrl = 'https://pay.example.com/subscription'; // Replace with actual payment URL

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshot(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleConfirm = () => {
    setStep('confirm');
  };

  const handlePaid = () => {
    setStep('screenshot');
  };

  const handleSubmit = () => {
    if (screenshot) {
      onRequestSubmitted(screenshot);
      setStep('submitted');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center font-sans p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 md:p-8 relative"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={24} />
        </button>

        <AnimatePresence mode="wait">
          {step === 'info' && (
            <motion.div
              key="info"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="text-center"
            >
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard size={32} className="text-[#265EAA]" />
              </div>
              <h2 className="text-2xl font-bold text-[#1A1A1A] mb-3">Подписка WardrobeWizard</h2>
              <p className="text-gray-600 mb-6">
                Сейчас вам будет выдана ссылка на оплату. Вам необходимо сделать скриншот после оплаты.
              </p>
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleConfirm}
                className="w-full bg-[#265EAA] text-white py-4 rounded-2xl font-semibold text-[15px] hover:bg-[#1e4b8a] transition-colors"
              >
                Я подтверждаю
              </motion.button>
            </motion.div>
          )}

          {step === 'confirm' && (
            <motion.div
              key="confirm"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="text-center"
            >
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} className="text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-[#1A1A1A] mb-3">Ссылка на оплату</h2>
              <div className="bg-gray-50 rounded-2xl p-4 mb-6">
                <a
                  href={paymentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#265EAA] hover:underline break-all text-sm"
                >
                  {paymentUrl}
                </a>
              </div>
              <p className="text-gray-600 mb-6 text-sm">
                Перейдите по ссылке и выполните оплату. После оплаты нажмите кнопку ниже.
              </p>
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handlePaid}
                className="w-full bg-[#265EAA] text-white py-4 rounded-2xl font-semibold text-[15px] hover:bg-[#1e4b8a] transition-colors"
              >
                Я оплатил
              </motion.button>
            </motion.div>
          )}

          {step === 'screenshot' && (
            <motion.div
              key="screenshot"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h2 className="text-2xl font-bold text-[#1A1A1A] mb-4 text-center">Прикрепите скриншот</h2>
              
              <div className="mb-6">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center cursor-pointer hover:border-[#265EAA] transition-colors"
                >
                  {screenshot ? (
                    <div className="space-y-4">
                      <img
                        src={screenshot}
                        alt="Screenshot preview"
                        className="max-h-48 mx-auto rounded-xl"
                      />
                      <p className="text-sm text-gray-600">Нажмите, чтобы выбрать другое изображение</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                        <Upload size={32} className="text-gray-400" />
                      </div>
                      <div>
                        <p className="text-gray-700 font-medium mb-1">Нажмите, чтобы загрузить скриншот</p>
                        <p className="text-sm text-gray-500">PNG, JPG до 10MB</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmit}
                disabled={!screenshot}
                className="w-full bg-[#265EAA] text-white py-4 rounded-2xl font-semibold text-[15px] hover:bg-[#1e4b8a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Отправить
              </motion.button>
            </motion.div>
          )}

          {step === 'submitted' && (
            <motion.div
              key="submitted"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center"
            >
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock size={32} className="text-[#265EAA]" />
              </div>
              <h2 className="text-2xl font-bold text-[#1A1A1A] mb-3">Запрос оформлен</h2>
              <p className="text-gray-600 mb-6">
                Ваш запрос на подписку оформлен. Выдача подписки может занять до 12 часов.
              </p>
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                className="w-full bg-[#265EAA] text-white py-4 rounded-2xl font-semibold text-[15px] hover:bg-[#1e4b8a] transition-colors"
              >
                Понятно
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default Subscription;

