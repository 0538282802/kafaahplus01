
import React, { useState, useEffect } from 'react';
import { ServiceOrder, OrderStatus, AppNotification, Technician } from '../types';
import NotificationToast from './NotificationToast';

interface Props {
  orders: ServiceOrder[];
  technicians: Technician[];
  updateOrderStatus: (orderId: string, status: OrderStatus, techId?: string) => void;
  addOrderNotes: (orderId: string, notes: string) => void;
  onLogin: (code: string) => boolean;
  activeTechId: string | null;
  onLogout: () => void;
  payOrder: (orderId: string, method: string) => void;
}

const TechnicianApp: React.FC<Props> = ({ 
  orders, 
  technicians, 
  updateOrderStatus, 
  addOrderNotes, 
  onLogin, 
  activeTechId, 
  onLogout,
  payOrder
}) => {
  const [accessCodeInput, setAccessCodeInput] = useState('');
  const [loginError, setLoginError] = useState(false);
  const [activeNotification, setActiveNotification] = useState<AppNotification | null>(null);
  const [view, setView] = useState<'ACTIVE' | 'HISTORY' | 'AVAILABLE'>('ACTIVE');
  const [selectedOrder, setSelectedOrder] = useState<ServiceOrder | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  
  const currentTech = technicians.find(t => t.id === activeTechId);

  useEffect(() => {
    if (activeTechId) {
      const assignedToMe = orders.filter(o => o.technicianId === activeTechId && o.status === OrderStatus.ASSIGNED);
      if (assignedToMe[0] && !sessionStorage.getItem(`notified_${assignedToMe[0].id}`)) {
        setActiveNotification({
          id: Math.random().toString(),
          title: 'مهمة تم توجيهها لك! 🎯',
          message: `عينك المدير لمهمة جديدة في ${assignedToMe[0].address}`,
          orderId: assignedToMe[0].id,
          timestamp: new Date().toISOString(),
          type: 'assignment'
        });
        sessionStorage.setItem(`notified_${assignedToMe[0].id}`, 'true');
      }
    }
  }, [orders, activeTechId]);

  useEffect(() => {
    if (selectedOrder) {
      setNoteDraft(selectedOrder.techNotes || '');
    }
  }, [selectedOrder]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = onLogin(accessCodeInput);
    if (!success) {
      setLoginError(true);
      setAccessCodeInput('');
      setTimeout(() => setLoginError(false), 2000);
    }
  };

  const handleOpenMaps = (lat: number, lng: number) => {
    window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, '_blank');
  };

  const handleCloseAndDeliver = (orderId: string) => {
    if (confirm('هل تؤكد الانتهاء من كافة أعمال الصيانة وتسليم المهمة للعميل؟')) {
      updateOrderStatus(orderId, OrderStatus.COMPLETED);
    }
  };

  const handleConfirmCashPayment = (orderId: string) => {
    if (confirm('هل استلمت المبلغ النقدي كاملاً من العميل الآن؟')) {
      payOrder(orderId, 'نقداً للفني');
    }
  };

  if (!activeTechId || !currentTech) {
    return (
      <div className="max-w-md mx-auto mt-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="bg-white p-10 rounded-[40px] shadow-2xl border-4 border-white text-center">
          <div className="w-24 h-24 bg-slate-900 text-white rounded-[32px] flex items-center justify-center text-4xl mx-auto mb-8 shadow-2xl rotate-3">🔧</div>
          <h2 className="text-2xl font-black text-black mb-2">دخول الفنيين</h2>
          <form onSubmit={handleLoginSubmit} className="space-y-6">
            <input type="password" value={accessCodeInput} onChange={e => setAccessCodeInput(e.target.value)} placeholder="× × × × × ×" className={`w-full p-6 bg-slate-50 border-2 rounded-3xl text-center text-3xl font-black tracking-[0.5em] outline-none transition-all text-black ${loginError ? 'border-red-50' : 'focus:border-black'}`} maxLength={6} required />
            <button type="submit" className="w-full bg-black text-white font-black py-5 rounded-[24px] shadow-2xl">تحقق ودخول</button>
          </form>
        </div>
      </div>
    );
  }

  const activeOrders = orders.filter(o => o.technicianId === activeTechId && (o.status === OrderStatus.ASSIGNED || o.status === OrderStatus.IN_PROGRESS));
  const historyOrders = orders.filter(o => o.technicianId === activeTechId && (o.status === OrderStatus.COMPLETED || o.status === OrderStatus.CANCELLED));
  const availableOrders = orders.filter(o => o.status === OrderStatus.PENDING && (o.serviceType === currentTech.specialty || currentTech.specialty === 'صيانة عامة'));

  const currentDisplayOrders = view === 'ACTIVE' ? activeOrders : view === 'HISTORY' ? historyOrders : availableOrders;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <NotificationToast notification={activeNotification} onClose={() => setActiveNotification(null)} onView={(id) => { document.getElementById(`order-${id}`)?.scrollIntoView({ behavior: 'smooth' }); setActiveNotification(null); }} />

      <div className="bg-white p-4 rounded-3xl border shadow-sm flex flex-wrap items-center justify-between gap-4 sticky top-20 z-40">
        <div className="flex gap-2 bg-slate-100 p-1.5 rounded-2xl">
          <button onClick={() => setView('ACTIVE')} className={`px-6 py-2 rounded-xl text-xs font-black transition-all ${view === 'ACTIVE' ? 'bg-black text-white shadow-md' : 'text-black hover:bg-slate-200'}`}>المهام النشطة ({activeOrders.length})</button>
          <button onClick={() => setView('HISTORY')} className={`px-6 py-2 rounded-xl text-xs font-black transition-all ${view === 'HISTORY' ? 'bg-black text-white shadow-md' : 'text-black hover:bg-slate-200'}`}>سجل المكتمل ({historyOrders.length})</button>
          <button onClick={() => setView('AVAILABLE')} className={`px-6 py-2 rounded-xl text-xs font-black transition-all ${view === 'AVAILABLE' ? 'bg-black text-white shadow-md' : 'text-black hover:bg-slate-200'}`}>طلبات متاحة ({availableOrders.length})</button>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-slate-900 text-white px-5 py-2 rounded-xl text-[10px] font-black">{currentTech.name}</div>
          <button onClick={onLogout} className="text-[10px] font-black text-red-600">خروج</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {currentDisplayOrders.map(order => (
           <div key={order.id} id={`order-${order.id}`} onClick={() => setSelectedOrder(order)} className={`bg-white rounded-[40px] border-2 overflow-hidden shadow-sm hover:border-black transition-all p-8 space-y-5 cursor-pointer group relative ${order.isPaid ? 'border-green-100' : 'border-slate-100'}`}>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black bg-black text-white px-4 py-1.5 rounded-xl uppercase tracking-tighter">{order.serviceType}</span>
                <span className={`text-[10px] font-black px-4 py-1.5 rounded-xl border ${order.isPaid ? 'bg-green-100 text-green-700 border-green-200' : 'bg-orange-100 text-orange-700 border-orange-200'}`}>{order.isPaid ? 'مدفوع ✓' : 'بانتظار التحصيل 💵'}</span>
              </div>
              <div>
                <h4 className="font-black text-black text-xl mb-1 truncate">{order.status === OrderStatus.PENDING ? 'مهمة جديدة' : order.customerName}</h4>
                <p className="text-[11px] font-black text-black/40 truncate">{order.address}</p>
              </div>
              <div className="flex flex-col gap-3">
                {order.status === OrderStatus.PENDING && (
                  <button onClick={(e) => { e.stopPropagation(); updateOrderStatus(order.id, OrderStatus.ASSIGNED, activeTechId); }} className="w-full bg-black text-white py-5 rounded-[24px] text-sm font-black shadow-lg">قبول المهمة ✅</button>
                )}
                {order.status === OrderStatus.ASSIGNED && (
                  <button onClick={(e) => { e.stopPropagation(); updateOrderStatus(order.id, OrderStatus.IN_PROGRESS); }} className="w-full bg-blue-600 text-white py-5 rounded-[24px] text-sm font-black shadow-lg">بدء العمل 🚀</button>
                )}
                {order.status === OrderStatus.IN_PROGRESS && (
                  <button onClick={(e) => { e.stopPropagation(); handleCloseAndDeliver(order.id); }} className="w-full bg-green-600 text-white py-5 rounded-[24px] text-sm font-black shadow-lg">إغلاق وتسليم المهمة 🏁</button>
                )}
                {order.status === OrderStatus.COMPLETED && !order.isPaid && (
                  <button onClick={(e) => { e.stopPropagation(); handleConfirmCashPayment(order.id); }} className="w-full bg-orange-600 text-white py-5 rounded-[24px] text-sm font-black shadow-lg">تأكيد استلام كاش 💵</button>
                )}
              </div>
           </div>
        ))}
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-xl z-[150] flex items-center justify-center p-4">
           <div className="bg-white w-full max-w-2xl rounded-[48px] overflow-hidden shadow-2xl animate-in zoom-in-95 max-h-[90vh] overflow-y-auto custom-scrollbar">
              <div className="p-10">
                 <div className="flex justify-between items-start mb-8">
                    <h3 className="text-3xl font-black text-black">بيانات المهمة</h3>
                    <button onClick={() => setSelectedOrder(null)} className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center font-black">✕</button>
                 </div>

                 <div className="space-y-6">
                    {selectedOrder.status === OrderStatus.COMPLETED && !selectedOrder.isPaid && (
                       <div className="bg-orange-50 border-4 border-orange-200 p-8 rounded-[32px] text-center space-y-4 shadow-xl">
                          <h4 className="text-xl font-black text-orange-900">إتمام التحصيل النقدي</h4>
                          <p className="text-sm font-bold text-orange-800">المبلغ المطلوب: {selectedOrder.price} ريال</p>
                          <button 
                            onClick={() => { handleConfirmCashPayment(selectedOrder.id); setSelectedOrder(null); }}
                            className="w-full bg-orange-600 text-white py-5 rounded-2xl font-black text-lg shadow-2xl hover:scale-[1.02] transition-all"
                          >
                             أؤكد استلامي للمبلغ نقداً 💵
                          </button>
                       </div>
                    )}

                    <div className="bg-slate-50 p-8 rounded-[32px] border-2 border-slate-100 space-y-4">
                       <div className="flex justify-between items-center border-b pb-4">
                          <div>
                             <p className="text-[10px] font-black text-black/40 uppercase mb-1">العميل</p>
                             <p className="text-2xl font-black text-black">{selectedOrder.customerName}</p>
                          </div>
                          <a href={`tel:${selectedOrder.customerPhone}`} className="w-14 h-14 bg-green-500 text-white rounded-2xl flex items-center justify-center shadow-lg hover:scale-110 transition-all">
                             <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                          </a>
                       </div>
                       
                       <div className="flex items-center justify-between">
                          <div className="flex-1">
                             <p className="text-[10px] font-black text-black/40 uppercase mb-1">العنوان</p>
                             <p className="text-sm font-bold text-black">{selectedOrder.address}</p>
                          </div>
                          <button onClick={() => handleOpenMaps(selectedOrder.location.lat, selectedOrder.location.lng)} className="bg-blue-600 text-white px-6 py-3 rounded-xl font-black text-xs shadow-md">الخريطة 📍</button>
                       </div>
                    </div>

                    <div className="bg-slate-900 text-white p-6 rounded-[32px] shadow-lg">
                       <p className="text-[10px] font-black uppercase mb-2 opacity-50">وصف العطل</p>
                       <p className="text-lg font-bold leading-relaxed mb-4">"{selectedOrder.problemDescription}"</p>
                       {selectedOrder.media && (
                          <div className="rounded-2xl overflow-hidden bg-black/40 border border-white/5 max-h-60 flex justify-center">
                             {selectedOrder.media.type === 'image' ? <img src={selectedOrder.media.url} className="h-full object-contain" /> : <video src={selectedOrder.media.url} controls className="h-full" />}
                          </div>
                       )}
                    </div>

                    <div className="space-y-4">
                       <label className="text-[10px] font-black text-black uppercase px-2">تقرير العمل المنجز</label>
                       <textarea value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} placeholder="اكتب ما تم إنجازه في الموقع..." className="w-full p-6 bg-slate-50 border-2 border-slate-100 rounded-[28px] min-h-[140px] font-bold text-black focus:border-black outline-none transition-all shadow-inner" />
                       <button onClick={() => { addOrderNotes(selectedOrder.id, noteDraft); alert('تم حفظ التقرير'); }} className="w-full bg-black text-white py-5 rounded-2xl font-black text-base shadow-xl active:scale-95 transition-all">حفظ التقرير 💾</button>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default TechnicianApp;
