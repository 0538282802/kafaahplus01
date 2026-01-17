
import React, { useState, useEffect, useRef } from 'react';
import { ServiceOrder, OrderStatus, Technician } from '../types';
import { diagnoseProblem } from '../services/geminiService';

interface Props {
  orders: ServiceOrder[];
  technicians: Technician[];
  addOrder: (order: ServiceOrder) => void;
  rateTechnician: (orderId: string, rating: number) => void;
  payOrder: (orderId: string, method: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  initialPhone?: string;
  onLogout?: () => void;
}

const SERVICES = [
  { id: 'plumb', name: 'سباكة', icon: '💧' },
  { id: 'elec', name: 'كهرباء', icon: '⚡' },
  { id: 'ac', name: 'تكييف', icon: '❄️' },
  { id: 'paint', name: 'دهانات', icon: '🎨' },
  { id: 'carp', name: 'نجارة', icon: '🪑' },
  { id: 'gen', name: 'صيانة عامة', icon: '🛠️' },
];

const CustomerApp: React.FC<Props> = ({ 
  orders, 
  addOrder, 
  rateTechnician, 
  payOrder, 
  updateOrderStatus,
  initialPhone, 
  technicians, 
  onLogout 
}) => {
  const [selectedService, setSelectedService] = useState(SERVICES[0]);
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);
  const [selectedOrder, setSelectedOrder] = useState<ServiceOrder | null>(null);
  const [view, setView] = useState<'HOME' | 'ORDERS'>('HOME');
  const [cancelOrderId, setCancelOrderId] = useState<string | null>(null);
  const [selectedMedia, setSelectedMedia] = useState<{ url: string, type: 'image' | 'video' } | null>(null);
  const [appointmentDate, setAppointmentDate] = useState<string>(new Date().toISOString().slice(0, 16));
  const [gettingLocation, setGettingLocation] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const customerOrders = orders.filter(o => o.customerPhone === initialPhone);

  const handleGetLocation = () => {
    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setLocation({ lat, lng });
        setAddress(`موقع محدد عبر GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
        setGettingLocation(false);
      },
      (err) => {
        alert("يرجى تفعيل صلاحية الوصول للموقع الجغرافي لتحديد العنوان بدقة.");
        setGettingLocation(false);
      },
      { enableHighAccuracy: true }
    );
  };

  const handleDiagnose = async () => {
    if (!description.trim()) return;
    setIsDiagnosing(true);
    const result = await diagnoseProblem(description);
    setAiResult(result);
    setIsDiagnosing(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const type = file.type.startsWith('video') ? 'video' : 'image';
      const url = URL.createObjectURL(file);
      setSelectedMedia({ url, type });
    }
  };

  const handleCreateOrder = () => {
    if (!location) return alert('يرجى الضغط على "تحديد منزلي" أولاً');
    
    const newOrder: ServiceOrder = {
      id: `ord-${Math.random().toString(36).substr(2, 9)}`,
      customerId: 'c1',
      customerName: 'فهد عبدالله',
      customerPhone: initialPhone || '',
      address: address || 'الموقع الحالي للعميل',
      location: location,
      problemDescription: description,
      serviceType: selectedService.name,
      needsSpareParts: aiResult?.needsSpareParts || false,
      media: selectedMedia || undefined,
      appointmentDate: appointmentDate,
      status: OrderStatus.PENDING,
      price: aiResult?.estimatedCost || 100,
      isPaid: false,
      createdAt: new Date().toISOString()
    };
    addOrder(newOrder);
    setView('ORDERS');
    setDescription('');
    setAddress('');
    setLocation(null);
    setSelectedMedia(null);
    setAiResult(null);
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex items-center justify-between gap-4 sticky top-4 z-[60] bg-white p-2 rounded-2xl border shadow-sm max-w-2xl mx-auto w-full">
        <div className="flex gap-1">
          <button onClick={() => setView('HOME')} className={`px-6 py-2.5 rounded-xl text-xs font-black transition-all ${view === 'HOME' ? 'bg-black text-white shadow-lg' : 'text-black hover:bg-slate-50'}`}>اطلب خدمة</button>
          <button onClick={() => setView('ORDERS')} className={`px-6 py-2.5 rounded-xl text-xs font-black transition-all ${view === 'ORDERS' ? 'bg-black text-white shadow-lg' : 'text-black hover:bg-slate-100'}`}>طلباتي ({customerOrders.length})</button>
        </div>
        <button onClick={onLogout} className="w-10 h-10 bg-red-50 text-red-600 rounded-xl flex items-center justify-center hover:bg-red-600 hover:text-white transition-all">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
        </button>
      </div>

      {view === 'HOME' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="space-y-8 bg-white p-10 rounded-[48px] border-2 border-slate-50 shadow-sm">
            <div>
               <h3 className="text-3xl font-black text-black mb-4">كيف يمكننا مساعدتك؟</h3>
               <p className="text-black/40 font-bold text-sm">اختر نوع الصيانة، واشرح المشكلة. نظامنا الذكي سيتولى الباقي.</p>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
               {SERVICES.map(s => (
                 <button key={s.id} onClick={() => setSelectedService(s)} className={`p-6 rounded-[32px] border-2 transition-all group flex flex-col items-center gap-3 ${selectedService.id === s.id ? 'bg-black border-black text-white shadow-2xl scale-105' : 'bg-slate-50 border-transparent hover:border-black/10'}`}>
                   <span className="text-3xl group-hover:scale-110 transition-transform">{s.icon}</span>
                   <span className={`text-[11px] font-black uppercase ${selectedService.id === s.id ? 'text-white' : 'text-black'}`}>{s.name}</span>
                 </button>
               ))}
            </div>

            <div className="space-y-6">
              <div className="relative group">
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="اكتب وصفاً مختصراً للعطل هنا..." className="w-full p-8 bg-slate-50 border-2 border-slate-100 rounded-[32px] min-h-[180px] text-lg font-bold text-black focus:border-black outline-none transition-all placeholder:text-black/20 shadow-inner" />
                <div className="mt-4 flex flex-wrap gap-4 items-center">
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*,video/*" className="hidden" />
                  {!selectedMedia ? (
                    <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-3 px-6 py-4 bg-slate-100 text-black rounded-2xl font-black text-xs hover:bg-slate-200 transition-all border-2 border-dashed border-slate-300">
                      📎 أرفق صورة أو فيديو للمشكلة
                    </button>
                  ) : (
                    <div className="relative group/thumb">
                      <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-black shadow-lg bg-black">
                        {selectedMedia.type === 'image' ? <img src={selectedMedia.url} className="w-full h-full object-cover" /> : <video src={selectedMedia.url} className="w-full h-full object-cover" />}
                      </div>
                      <button onClick={() => setSelectedMedia(null)} className="absolute -top-2 -right-2 w-7 h-7 bg-red-600 text-white rounded-full flex items-center justify-center text-xs font-black shadow-lg">✕</button>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-8 bg-slate-900 text-white rounded-[32px] flex items-center justify-between shadow-2xl">
                 <div className="flex-1">
                    <p className="text-[10px] font-black opacity-50 uppercase mb-1 tracking-widest">الموقع 📍</p>
                    <p className="text-sm font-bold truncate">{location ? address : 'لم يتم تحديد الموقع'}</p>
                 </div>
                 <button onClick={handleGetLocation} className={`px-6 py-3 rounded-xl font-black text-xs transition-all ${gettingLocation ? 'bg-slate-700 animate-pulse' : 'bg-blue-600 hover:bg-blue-500 shadow-lg'}`}>
                    {location ? 'تغيير الموقع' : 'تحديد منزلي'}
                 </button>
              </div>

              <button onClick={handleDiagnose} disabled={isDiagnosing || !description.trim()} className="w-full bg-black text-white font-black py-6 rounded-[28px] text-lg shadow-2xl hover:bg-slate-800 disabled:bg-slate-200 transition-all flex items-center justify-center gap-4">
                {isDiagnosing ? <span className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></span> : 'تحليل المشكلة ذكياً 🪄'}
              </button>
            </div>
          </div>

          <div className="relative">
            {aiResult ? (
              <div className="bg-black text-white p-10 rounded-[48px] shadow-3xl sticky top-28 space-y-8 border-4 border-white animate-in zoom-in-95 duration-500 ring-8 ring-black/5">
                <div className="flex justify-between items-start">
                  <div className="bg-blue-600 text-white px-5 py-2 rounded-2xl text-[10px] font-black tracking-widest uppercase shadow-lg">التشخيص الذكي</div>
                  <div className="text-4xl">🤖</div>
                </div>
                
                <div className="space-y-6">
                   <div className="grid grid-cols-1 gap-6">
                      <div className="bg-white/10 p-8 rounded-[32px] border border-white/5 text-center">
                         <p className="text-[12px] font-black opacity-50 uppercase mb-3 tracking-[0.2em]">التكلفة التقريبية</p>
                         <p className="text-5xl font-black">{aiResult.estimatedCost} <span className="text-lg">ريال</span></p>
                      </div>
                      
                      <div className="bg-white p-6 rounded-[32px] border border-white/5 text-black">
                         <p className="text-[10px] font-black text-black/50 uppercase mb-3 tracking-widest">موعد الزيارة 📅</p>
                         <input type="datetime-local" value={appointmentDate} min={new Date().toISOString().slice(0, 16)} onChange={(e) => setAppointmentDate(e.target.value)} className="w-full bg-slate-100 p-4 rounded-2xl font-black text-sm outline-none border-2 border-transparent focus:border-blue-600 transition-all" />
                      </div>
                   </div>
                </div>

                <button onClick={handleCreateOrder} disabled={!location} className="w-full bg-white text-black font-black py-6 rounded-3xl text-xl shadow-2xl hover:bg-slate-100 hover:scale-[1.02] active:scale-95 transition-all disabled:bg-slate-400">
                  تأكيد وحجز المهمة ✅
                </button>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-10 bg-slate-100 rounded-[48px] border-4 border-dashed border-white">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-5xl mb-6 shadow-inner animate-bounce">🛠️</div>
                <h4 className="text-xl font-black text-black mb-2">تقدير ذكي فوري</h4>
                <p className="text-black/30 font-bold text-sm max-w-[250px]">نظامنا يستخدم الذكاء الاصطناعي لتقديم تقدير دقيق لسعر الخدمة قبل الحجز.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {customerOrders.map(order => (
              <div key={order.id} onClick={() => setSelectedOrder(order)} className={`bg-white rounded-[40px] border-2 overflow-hidden shadow-sm hover:border-black transition-all p-8 space-y-5 cursor-pointer group relative ${order.isPaid ? 'border-green-100 shadow-green-50' : 'border-slate-50'}`}>
                 <div className="flex justify-between items-center mb-2">
                   <span className="text-[10px] font-black bg-black text-white px-4 py-1.5 rounded-xl uppercase tracking-widest">{order.serviceType}</span>
                   <span className={`text-[10px] font-black px-4 py-1.5 rounded-xl border ${order.isPaid ? 'bg-green-100 text-green-700 border-green-200' : 'bg-orange-100 text-orange-700 border-orange-200'}`}>{order.isPaid ? 'تم السداد ✓' : 'بانتظار السداد 💵'}</span>
                 </div>
                 <div>
                    <h4 className="font-black text-black text-xl mb-1 truncate">{order.status}</h4>
                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">📅 {new Date(order.appointmentDate).toLocaleString('ar-SA')}</p>
                 </div>
                 <div className="bg-slate-50 p-6 rounded-[24px] border border-slate-100 h-24 relative overflow-hidden">
                    <p className="text-sm font-black text-black leading-relaxed line-clamp-2">"{order.problemDescription}"</p>
                 </div>
                 <div className="flex justify-between items-center pt-2">
                    <span className="text-2xl font-black text-black">{order.price} ريال</span>
                    <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center text-lg font-black group-hover:scale-110 transition-transform">→</div>
                 </div>
                 {order.status === OrderStatus.COMPLETED && !order.isPaid && (
                   <div className="absolute top-2 left-2 animate-pulse">
                      <span className="bg-red-600 text-white text-[8px] font-black px-2 py-1 rounded-full shadow-lg">يجب السداد</span>
                   </div>
                 )}
              </div>
          ))}
        </div>
      )}

      {selectedOrder && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[150] flex items-center justify-center p-4">
           <div className="bg-white w-full max-w-2xl rounded-[48px] overflow-hidden shadow-2xl animate-in zoom-in-95 max-h-[90vh] overflow-y-auto custom-scrollbar">
              <div className="p-10">
                 <div className="flex justify-between items-start mb-10">
                    <div>
                      <h3 className="text-3xl font-black text-black">{selectedOrder.serviceType}</h3>
                      <p className="text-[10px] font-black text-black/30 mt-1 uppercase">رقم المرجع: {selectedOrder.id}</p>
                    </div>
                    <button onClick={() => setSelectedOrder(null)} className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center font-black hover:bg-black hover:text-white transition-all">✕</button>
                 </div>
                 <div className="space-y-8">
                    
                    {/* Payment Interface - Show when technician marks as COMPLETED */}
                    {selectedOrder.status === OrderStatus.COMPLETED && !selectedOrder.isPaid && (
                       <div className="bg-green-50 border-4 border-green-200 p-8 rounded-[40px] text-center space-y-6 shadow-2xl ring-8 ring-green-100/50 animate-in bounce-in">
                          <div className="text-5xl mb-2">🎉</div>
                          <div>
                             <h4 className="text-2xl font-black text-green-900">المهمة مكتملة وموثقة!</h4>
                             <p className="text-sm font-bold text-green-700 mt-2">يرجى سداد مبلغ {selectedOrder.price} ريال للفني:</p>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                             <button 
                               onClick={() => { payOrder(selectedOrder.id, 'إلكتروني'); setSelectedOrder(null); }}
                               className="bg-black text-white py-6 rounded-3xl font-black text-base shadow-xl hover:scale-[1.03] transition-all"
                             >
                               💳 سداد ببطاقة (أونلاين)
                             </button>
                             <button 
                               onClick={() => { payOrder(selectedOrder.id, 'نقداً للفني'); setSelectedOrder(null); }}
                               className="bg-white border-2 border-black text-black py-6 rounded-3xl font-black text-base hover:scale-[1.03] transition-all"
                             >
                               💵 سأدفع نقداً للفني الآن
                             </button>
                          </div>
                          <p className="text-[10px] font-black text-green-600">في حال الدفع نقداً، سيقوم الفني بتأكيد استلامه للمبلغ فوراً</p>
                       </div>
                    )}

                    <div className="bg-slate-900 text-white p-8 rounded-[32px] shadow-2xl relative overflow-hidden">
                       <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
                       <p className="text-[10px] font-black uppercase mb-3 opacity-50 tracking-widest">تفاصيل الطلب</p>
                       <p className="text-lg font-bold leading-relaxed mb-4 italic">"{selectedOrder.problemDescription}"</p>
                       {selectedOrder.media && (
                         <div className="mt-4 rounded-2xl overflow-hidden bg-black/40 border border-white/5">
                            {selectedOrder.media.type === 'image' ? <img src={selectedOrder.media.url} className="w-full object-contain" /> : <video src={selectedOrder.media.url} controls className="w-full" />}
                         </div>
                       )}
                    </div>

                    <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 flex flex-wrap justify-between items-center gap-4">
                        <div className="flex items-center gap-3">
                           <div className={`w-3 h-3 rounded-full animate-pulse ${selectedOrder.status === OrderStatus.COMPLETED ? 'bg-green-500' : 'bg-blue-600'}`}></div>
                           <span className="font-black text-black text-sm">حالة الطلب: {selectedOrder.status}</span>
                        </div>
                        {selectedOrder.isPaid && (
                          <div className="flex items-center gap-2 text-green-600 font-black text-sm">
                            <span className="bg-green-100 px-3 py-1 rounded-lg">✓ تم السداد ({selectedOrder.paymentMethod})</span>
                          </div>
                        )}
                    </div>

                    {selectedOrder.status !== OrderStatus.COMPLETED && selectedOrder.status !== OrderStatus.CANCELLED && (
                      <button onClick={() => setCancelOrderId(selectedOrder.id)} className="w-full py-4 text-red-600 font-black text-sm hover:underline italic">إلغاء هذا الطلب ✕</button>
                    )}
                 </div>
              </div>
           </div>
        </div>
      )}

      {cancelOrderId && (
        <div className="fixed inset-0 bg-black/95 z-[300] flex items-center justify-center p-4 backdrop-blur-xl animate-in fade-in">
           <div className="bg-white w-full max-w-sm rounded-[48px] p-10 text-center border-4 border-black shadow-3xl">
              <div className="text-5xl mb-6">⚠️</div>
              <h3 className="text-2xl font-black text-black mb-4">هل أنت متأكد؟</h3>
              <p className="text-sm font-bold text-black/50 mb-8 leading-relaxed">إلغاء الطلب سيؤدي لحذف الموعد المحجوز.</p>
              <div className="space-y-3">
                 <button onClick={() => { updateOrderStatus(cancelOrderId, OrderStatus.CANCELLED); setCancelOrderId(null); setSelectedOrder(null); }} className="w-full bg-red-600 text-white font-black py-4 rounded-2xl hover:bg-red-700 transition-all shadow-lg">نعم، إلغاء الطلب</button>
                 <button onClick={() => setCancelOrderId(null)} className="w-full bg-slate-100 text-black font-black py-4 rounded-2xl hover:bg-slate-200 transition-all">تراجع</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default CustomerApp;
