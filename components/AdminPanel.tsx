import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Check, XCircle, Eye, Clock } from 'lucide-react';
import { SubscriptionRequest } from '../types';
import { getSubscriptionRequests, updateSubscriptionRequest } from '../utils/subscriptionStorage';

interface AdminPanelProps {
  onClose: () => void;
  onApproveSubscription: (userId: string) => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ onClose, onApproveSubscription }) => {
  const [requests, setRequests] = useState<SubscriptionRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<SubscriptionRequest | null>(null);

  useEffect(() => {
    loadRequests();
    // Refresh every 2 seconds
    const interval = setInterval(loadRequests, 2000);
    return () => clearInterval(interval);
  }, []);

  const loadRequests = () => {
    const allRequests = getSubscriptionRequests();
    setRequests(allRequests.filter(r => r.status === 'pending'));
  };

  const handleApprove = (request: SubscriptionRequest) => {
    updateSubscriptionRequest(request.id, { status: 'approved' });
    onApproveSubscription(request.userId);
    loadRequests();
    setSelectedRequest(null);
  };

  const handleReject = (request: SubscriptionRequest) => {
    updateSubscriptionRequest(request.id, { status: 'rejected' });
    loadRequests();
    setSelectedRequest(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center font-sans p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-[#1A1A1A]">Админ панель</h1>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {requests.length === 0 ? (
            <div className="text-center py-12">
              <Clock size={48} className="text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">Нет новых запросов на подписку</p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gray-50 rounded-2xl p-4 border border-gray-200"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-[#1A1A1A] mb-1">{request.userName}</h3>
                      <p className="text-sm text-gray-600 mb-2">{request.userEmail}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(request.createdAt).toLocaleString('ru-RU')}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setSelectedRequest(request)}
                        className="p-2 bg-blue-100 text-blue-600 rounded-xl hover:bg-blue-200 transition-colors"
                        title="Посмотреть скриншот"
                      >
                        <Eye size={20} />
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleApprove(request)}
                        className="p-2 bg-green-100 text-green-600 rounded-xl hover:bg-green-200 transition-colors"
                        title="Одобрить"
                      >
                        <Check size={20} />
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleReject(request)}
                        className="p-2 bg-red-100 text-red-600 rounded-xl hover:bg-red-200 transition-colors"
                        title="Отклонить"
                      >
                        <XCircle size={20} />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>

      {/* Screenshot Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full p-6 my-8"
          >
            <div className="flex items-center justify-between mb-4 sticky top-0 bg-white z-10 pb-2">
              <h2 className="text-xl font-bold text-[#1A1A1A]">Скриншот оплаты</h2>
              <button
                onClick={() => setSelectedRequest(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-full"
              >
                <X size={24} />
              </button>
            </div>
            <div className="mb-6 max-h-[60vh] overflow-y-auto rounded-xl border border-gray-200 bg-gray-50">
              <img
                src={selectedRequest.screenshotUrl}
                alt="Payment screenshot"
                className="w-full h-auto object-contain"
              />
            </div>
            <div className="flex gap-3 sticky bottom-0 bg-white pt-4">
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => handleApprove(selectedRequest)}
                className="flex-1 bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
              >
                <Check size={20} />
                Одобрить
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => handleReject(selectedRequest)}
                className="flex-1 bg-red-600 text-white py-3 rounded-xl font-semibold hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
              >
                <XCircle size={20} />
                Отклонить
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;

