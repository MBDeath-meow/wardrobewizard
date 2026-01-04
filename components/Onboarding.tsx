import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface OnboardingProps {
  onComplete: () => void;
}

const slides = [
  {
    id: 1,
    title: "Образы, которые работают",
    description: "Каждый лук — продуманный и актуальный",
    image: "/assets/onboarding/1.png", 
    buttonText: "Далее"
  },
  {
    id: 2,
    title: "Больше не нужно выбирать",
    description: "Мы анализируем твой стиль, фигуру и поводы",
    image: "/assets/onboarding/2.png",
    buttonText: "Далее"
  },
  {
    id: 3,
    title: "Теперь стиль — это просто",
    description: "ИИ подбирает образы под тебя — без лишних усилий",
    image: "/assets/onboarding/3.png",
    buttonText: "Далее"
  },
  {
    id: 4,
    title: "«Ты выглядишь на 100%»",
    description: "Каждый день. В любой ситуации",
    image: "/assets/onboarding/4.png",
    buttonText: "Начать"
  }
];

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isMobile, setIsMobile] = useState(false);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerHeight < 700);
    handleResize(); // Initial check
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      setDirection(1);
      setCurrentIndex(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  const currentSlide = slides[currentIndex];

  return (
    <div className="fixed inset-0 z-50 bg-[#F5F5F5] flex flex-col font-sans h-screen h-dvh overflow-hidden">
      {/* Skip Button */}
      <div className="absolute top-4 right-4 z-20 md:top-6 md:right-6">
        {currentIndex < slides.length - 1 && (
            <button 
                onClick={onComplete}
                className="text-gray-400 text-xs md:text-sm font-medium hover:text-gray-600 transition-colors bg-white/50 backdrop-blur-sm px-3 py-1.5 rounded-full"
            >
                Пропустить
            </button>
        )}
      </div>

      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={currentSlide.id}
          custom={direction}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
          className="flex-1 flex flex-col items-center w-full pt-12 px-5 md:pt-16 md:px-6 overflow-hidden min-h-0"
        >
          {/* Text Content */}
          <div className="text-center mt-4 md:mt-8 mb-4 z-10 shrink-0">
             <motion.h1 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="text-2xl md:text-[32px] font-bold text-[#1A1A1A] mb-2 md:mb-3 leading-tight tracking-tight"
             >
              {currentSlide.title}
            </motion.h1>
            <motion.p 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-gray-500 text-sm md:text-[16px] leading-relaxed max-w-[280px] md:max-w-xs mx-auto"
            >
              {currentSlide.description}
            </motion.p>
          </div>

          {/* Image Area - Responsive Height */}
          <div className="flex-1 w-full max-w-full md:max-w-2xl relative flex items-center justify-center min-h-0 overflow-hidden">
             <div className="relative w-full h-full flex items-center justify-center">
                
                {/* Image Container */}
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="relative w-full h-full flex items-center justify-center"
                >
                    <img 
                        src={currentSlide.image} 
                        alt="Onboarding illustration" 
                        className="w-full h-full object-contain"
                        style={{ maxHeight: '100%', maxWidth: '100%' }}
                    />
                </motion.div>
             </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Footer (Fixed at bottom) */}
      <div className="w-full px-5 pb-6 md:px-6 md:pb-8 bg-[#F5F5F5] z-20 shrink-0">
        <div className="max-w-xs md:max-w-sm mx-auto flex flex-col gap-4 md:gap-6">
            {/* Action Button */}
            <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleNext}
                className="w-full bg-[#265EAA] text-white py-3.5 md:py-4 rounded-[16px] text-[15px] md:text-[16px] font-semibold shadow-lg shadow-blue-200 hover:bg-[#1e4b8a] transition-colors"
            >
                {currentSlide.buttonText}
            </motion.button>

             {/* Indicators */}
            <div className="flex justify-center gap-1.5 md:gap-2">
                {slides.map((_, idx) => (
                    <div 
                        key={idx}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                            idx === currentIndex 
                            ? 'w-5 md:w-6 bg-[#265EAA]' 
                            : 'w-1.5 bg-gray-200'
                        }`}
                    />
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
