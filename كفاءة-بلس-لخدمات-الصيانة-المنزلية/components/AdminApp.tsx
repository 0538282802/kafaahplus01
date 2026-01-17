
import React, { useState } from 'react';
import { ServiceOrder, Technician, OrderStatus } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface Props {
  orders: ServiceOrder[];
  technicians: Technician[];
  addTechnician: (tech: Technician) => void;
  removeTechnician: (techId: string) => void;
  updateTechnician: (tech: Technician) => void;
  toggleTechnicianActive: (techId: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus, techId?: string) => void;
  payOrder: (orderId: string, method: string) => void;
}

const SPECIALTIES = ['سباكة', 'كهرباء', 'تكييف', 'دهانات', 'نجارة', 'صيانة عامة'];

const AdminApp: React.FC<Props> = ({ 
  orders, 
  technicians, 
  addTechnician, 
  removeTechnician, 
  updateTechnician, 
  toggleTechnicianActive, 
  updateOrderStatus,
  payOrder
}) => {
  const [newTechName, setNewTechName] = useState('');
  const [newTechPhone, setNewTechPhone] = useState('');
  const [newTechSpec, setNewTechSpec] = useState('سباكة');
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'TECH_MGMT' | 'ORDERS'>('OVERVIEW');
  const [filterToday, setFilterToday] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  
  const todayStr = new Date().toISOString().split('T')[0];
  
  const stats = {
    totalRevenue: orders.filter(o => o.isPaid).reduce((acc, curr) => acc + curr.price, 0),
    cashRevenue: orders.filter(o => o.isPaid && o.paymentMethod === 'نقداً للفني').reduce((acc, curr) => acc + curr.price, 0),
    electronicRevenue: orders.filter(o => o.isPaid && o.paymentMethod !== 'نقداً للفني').reduce((acc, curr) => acc + curr.price, 0),
    pendingRevenue: orders.filter(o => !o.isPaid && o.status !== OrderStatus.CANCELLED).reduce((acc, curr) => acc + curr.price, 0),
    activeOrders: orders.filter(o => o.status !== OrderStatus.COMPLETED && o.status !== OrderStatus.CANCELLED).length,
    totalTechs: technicians.length,
    completedToday: orders.filter(o => o.status === OrderStatus.COMPLETED && o.appointmentDate.startsWith(todayStr)).length
  };

  const handleAddTech = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTechName.trim() || !newTechPhone.trim()) return alert('يرجى إكمال جميع الحقول');
    
    const accessCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    const tech: Technician = {
      id: `t-${Math.random().toString(36).substr(2, 5)}`,
      name: newTechName,
      phone: newTechPhone,
      specialty: newTechSpec,
      rating: 0,
      completedJobs: 0,
      isActive: true,
      accessCode
    };
    
    addTechnician(tech);
    setGeneratedCode(accessCode);
    setNewTechName('');
    setNewTechPhone('');
  };

  const handleManualPayment = (orderId: string) => {
    if (confirm('هل ترغب في تأكيد استلام المبلغ لهذا الطلب يدوياً؟')) {
      payOrder(orderId, 'تأكيد إداري');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex bg-white p-1 rounded-2xl border shadow-sm w-fit mx-auto">
        {[
          { id: 'OVERVIEW', label: 'نظرة عامة', icon: '📊' },
          { id: 'TECH_MGMT', label: 'إدارة الفنيين', icon: '👷' },
          { id: 'ORDERS', label: 'سجل العمليات', icon: '📋' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all flex items-center gap-2 ${activeTab === tab.id ? 'bg-black text-white shadow-lg' : 'text-black hover:bg-slate-50'}`}
          >
            <span>{tab.icon}</span> {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'OVERVIEW' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'إجمالي المحصل', value: `${stats.totalRevenue} ريال`, icon: '💰', sub: `نقدي: ${stats.cashRevenue} ريال`, color: 'text-green-600' },
              { label: 'مبالغ قيد الانتظار', value: `${stats.pendingRevenue} ريال`, icon: '⏳', sub: 'طلبات لم تسدد بعد', color: 'text-black' },
              { label: 'الطلبات النشطة', value: stats.activeOrders, icon: '📋', sub: 'جاري العمل عليها', color: 'text-black' },
              { label: 'اكتمال اليوم', value: stats.completedToday, icon: '✅', sub: 'عمليات ناجحة اليوم', color: 'text-black' },
            ].map((stat, i) => (
              <div key={i} className="bg-white p-6 rounded-[32px] border-2 border-slate-50 flex items-center justify-between shadow-sm hover:border-black transition-all group">
                <div>
                  <p className="text-black text-[10px] font-black mb-1 uppercase tracking-wider opacity-60">{stat.label}</p>
                  <h4 className={`text-2xl font-black ${stat.color}`}>{stat.value}</h4>
                  <p className="text-[9px] font-black text-slate-400 mt-1">{stat.sub}</p>
                </div>
                <div className="bg-slate-50 text-black group-hover:bg-black group-hover:text-white w-14 h-14 flex items-center justify-center rounded-2xl text-2xl shadow-inner transition-colors">{stat.icon}</div>
              </div>
            ))}
          </div>

          <div className="bg-white p-10 rounded-[48px] border-2 border-slate-50 shadow-sm h-[400px]">
             <h3 className="text-xl font-black text-black mb-8">تحليل طرق التحصيل</h3>
             <ResponsiveContainer width="100%" height="85%">
                <BarChart data={[
                  { name: 'إلكتروني', value: stats.electronicRevenue, color: '#3b82f6' },
                  { name: 'نقدي للفني', value: stats.cashRevenue, color: '#10b981' },
                  { name: 'منتظر', value: stats.pendingRevenue, color: '#000000' }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 800, fill: '#000'}} />
                  <YAxis hide />
                  <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', fontWeight: 800}} />
                  <Bar dataKey="value" radius={[12, 12, 12, 12]} barSize={60}>
                    { [0, 1, 2].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#3b82f6' : index === 1 ? '#10b981' : '#000'} />
                    ))}
                  </Bar>
                </BarChart>
             </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'TECH_MGMT' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-8 rounded-[32px] border shadow-sm h-fit sticky top-24">
              <h3 className="text-xl font-black mb-6 text-black">إضافة فني جديد</h3>
              <form onSubmit={handleAddTech} className="space-y-4">
                <input type="text" value={newTechName} onChange={e => setNewTechName(e.target.value)} placeholder="اسم الفني" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-black text-black" required />
                <input type="tel" value={newTechPhone} onChange={e => setNewTechPhone(e.target.value)} placeholder="رقم الجوال" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-black text-black" dir="ltr" required />
                <select value={newTechSpec} onChange={e => setNewTechSpec(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-black text-black">
                  {SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <button type="submit" className="w-full bg-black text-white font-black py-4 rounded-3xl shadow-xl hover:bg-slate-800 transition-all">إضافة الفني وتوليد الكود</button>
              </form>

              {generatedCode && (
                <div className="mt-6 p-6 bg-blue-50 border-2 border-blue-200 rounded-3xl text-center animate-in zoom-in-95">
                  <p className="text-[10px] font-black text-black uppercase mb-2">كود الدخول للفني الجديد</p>
                  <div className="text-3xl font-black text-black tracking-[0.5em]">{generatedCode}</div>
                  <button onClick={() => setGeneratedCode(null)} className="mt-4 text-[10px] font-black text-blue-600 hover:text-blue-800 underline uppercase">إغلاق وتأكيد الحفظ</button>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xl font-black text-black px-2">الكادر الفني ({technicians.length})</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {technicians.map(tech => (
                <div key={tech.id} className="bg-white p-6 rounded-[32px] border shadow-sm group hover:border-black transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-2xl group-hover:bg-black group-hover:text-white transition-colors">👷‍♂️</div>
                    <div className="flex-1">
                      <h4 className="font-black text-black text-base">{tech.name}</h4>
                      <p className="text-[10px] text-black font-black" dir="ltr">{tech.phone}</p>
                      <div className="flex gap-2 mt-1">
                        <span className="text-[9px] bg-slate-100 text-black px-2 py-0.5 rounded-lg font-black border border-slate-200">{tech.specialty}</span>
                        <span className="text-[9px] bg-blue-50 text-black px-2 py-0.5 rounded-lg font-black border border-blue-100">كود: {tech.accessCode}</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 pt-5 border-t border-dashed border-slate-100 flex justify-between items-center">
                    <button onClick={() => toggleTechnicianActive(tech.id)} className={`text-[9px] font-black px-4 py-2 rounded-xl border-2 transition-all ${tech.isActive ? 'text-red-600 border-red-50' : 'text-green-600 border-green-50'}`}>{tech.isActive ? 'إيقاف' : 'تفعيل'}</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'ORDERS' && (
        <div className="bg-white rounded-[48px] border shadow-sm overflow-hidden animate-in slide-in-from-bottom-6">
           <div className="p-10 border-b border-slate-50 flex flex-wrap justify-between items-center gap-4">
              <div>
                <h3 className="text-2xl font-black text-black mb-1">سجل العمليات المالية والفنية</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Transaction & Operation Ledger</p>
              </div>
              <div className="flex gap-3">
                 <button onClick={() => setFilterToday(!filterToday)} className={`px-6 py-3 rounded-2xl text-xs font-black border-2 transition-all ${filterToday ? 'bg-black text-white border-black' : 'text-black border-slate-100 hover:border-black'}`}>
                    {filterToday ? 'عرض كافة التاريخ' : 'طلبات اليوم فقط'}
                 </button>
              </div>
           </div>
           <div className="overflow-x-auto">
              <table className="w-full text-right">
                 <thead>
                    <tr className="bg-slate-50/50 text-black text-[11px] font-black uppercase tracking-widest border-b">
                       <th className="p-8">العميل / الطلب</th>
                       <th className="p-8">نوع الخدمة</th>
                       <th className="p-8">الحالة الفنية</th>
                       <th className="p-8">حالة السداد</th>
                       <th className="p-8 text-left">المبلغ والإجراء</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-50">
                    {orders
                      .filter(o => !filterToday || o.appointmentDate.startsWith(todayStr))
                      .map(order => (
                       <tr key={order.id} className="hover:bg-slate-50/30 transition-colors group">
                          <td className="p-8">
                             <p className="text-base font-black text-black mb-1">{order.customerName}</p>
                             <div className="flex items-center gap-2 opacity-40">
                                <span className="text-[10px] font-black">#{order.id.slice(-6).toUpperCase()}</span>
                                <span className="text-[10px]">•</span>
                                <span className="text-[10px] font-black" dir="ltr">{order.customerPhone}</span>
                             </div>
                          </td>
                          <td className="p-8">
                             <span className="text-[10px] font-black bg-slate-100 px-4 py-1.5 rounded-xl text-black border border-slate-200">{order.serviceType}</span>
                          </td>
                          <td className="p-8">
                             <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${order.status === OrderStatus.COMPLETED ? 'bg-green-500' : 'bg-black animate-pulse'}`}></div>
                                <span className="text-sm font-black text-black">{order.status}</span>
                             </div>
                          </td>
                          <td className="p-8">
                             {order.isPaid ? (
                               <div className="flex flex-col items-start gap-1">
                                  <span className={`text-[10px] font-black px-3 py-1 rounded-lg border ${order.paymentMethod === 'نقداً للفني' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-blue-100 text-blue-700 border-blue-200'}`}>
                                    {order.paymentMethod === 'نقداً للفني' ? 'تم السداد (فني)' : 'تم السداد (إلكتروني)'} ✓
                                  </span>
                                  <span className="text-[8px] font-black text-slate-400 uppercase">وسيلة: {order.paymentMethod || 'مدى'}</span>
                               </div>
                             ) : (
                               <div className="flex flex-col items-start gap-2">
                                  <span className="text-[10px] font-black bg-slate-900 text-white px-3 py-1 rounded-lg">بانتظار التحصيل</span>
                                  {order.status === OrderStatus.COMPLETED && (
                                    <button 
                                      onClick={() => handleManualPayment(order.id)}
                                      className="text-[9px] font-black text-blue-600 hover:underline"
                                    >
                                      تأكيد استلام يدوي؟
                                    </button>
                                  )}
                               </div>
                             )}
                          </td>
                          <td className="p-8 text-left">
                             <div className="flex flex-col items-end gap-1">
                                <span className={`text-xl font-black ${order.isPaid ? 'text-emerald-600' : 'text-black'}`}>{order.price} ريال</span>
                             </div>
                          </td>
                       </tr>
                    ))}
                 </tbody>
              </table>
           </div>
        </div>
      )}
    </div>
  );
};

export default AdminApp;
