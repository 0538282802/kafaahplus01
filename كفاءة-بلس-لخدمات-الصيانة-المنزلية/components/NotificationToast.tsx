import React, { useEffect, useState } from 'react';
import { AppNotification } from '../types';

interface Props {
  notification: AppNotification | null;
  onClose: () => void;
  onView: (orderId: string) => void;
}

const NotificationToast: React.FC<Props> = ({ notification, onClose, onView }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (notification) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(onClose, 300); // Wait for transition
      }, 10000); // زيادة وقت العرض لتنبيه الفني بشكل أفضل
      return () => clearTimeout(timer);
    }
  }, [notification, onClose]);

  if (!notification) return null;

  return (
    <div className={`fixed top-20 left-4 z-[100] w-full max-w-sm transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) transform ${visible ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'}`}>
      <div className="bg-white rounded-[24px] shadow-[0_20px_50px_rgba(0,0,0,0.15)] border-2 border-black overflow-hidden ring-4 ring-slate-100">
        <div className="p-5 flex gap-4">
          <div className="flex-shrink-0 bg-black w-14 h-14 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg animate-pulse">
            {notification.type === 'assignment' ? '🎯' : '🛠️'}
          </div>
          <div className="flex-1">
            <h4 className="font-black text-black text-lg mb-1">{notification.title}</h4>
            <p className="text-xs text-black font-bold leading-relaxed mb-4">{notification.message}</p>
            <div className="flex gap-2">
              <button 
                onClick={() => onView(notification.orderId)}
                className="bg-black text-white text-[10px] font-black px-5 py-2.5 rounded-xl hover:bg-slate-800 transition-all active:scale-95 shadow-md uppercase tracking-wider"
              >
                فتح المهمة الآن
              </button>
              <button 
                onClick={() => { setVisible(false); setTimeout(onClose, 300); }}
                className="bg-slate-100 text-black text-[10px] font-black px-5 py-2.5 rounded-xl hover:bg-slate-200 transition-all"
              >
                تجاهل
              </button>
            </div>
          </div>
        </div>
        <div className="h-1.5 bg-slate-100 w-full overflow-hidden">
          <div className="h-full bg-black animate-[progress_10s_linear_forwards]"></div>
        </div>
      </div>
      <style>{`
        @keyframes progress {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
};

export default NotificationToast;