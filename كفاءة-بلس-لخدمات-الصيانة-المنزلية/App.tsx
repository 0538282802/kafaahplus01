
import React, { useState } from 'react';
import { UserRole, ServiceOrder, Technician, OrderStatus } from './types';
import CustomerApp from './components/CustomerApp';
import TechnicianApp from './components/TechnicianApp';
import AdminApp from './components/AdminApp';
import Auth from './components/Auth';

const INITIAL_TECHS: Technician[] = [
  { id: 't1', name: 'أحمد محمود', phone: '0511111111', specialty: 'سباكة', rating: 4.8, completedJobs: 156, isActive: true, accessCode: '123456' },
  { id: 't2', name: 'ياسر علي', phone: '0522222222', specialty: 'كهرباء', rating: 4.5, completedJobs: 89, isActive: true, accessCode: '654321' },
];

const INITIAL_ORDERS: ServiceOrder[] = [
  {
    id: 'ord-101',
    customerId: 'c1',
    customerName: 'فهد عبدالله',
    customerPhone: '0500000001',
    address: 'حي النرجس، الرياض',
    location: { lat: 24.7136, lng: 46.6753 },
    problemDescription: 'تسريب في صنبور المطبخ',
    serviceType: 'سباكة',
    needsSpareParts: true,
    appointmentDate: '2023-11-20T10:00:00',
    status: OrderStatus.PENDING,
    price: 150,
    isPaid: false,
    createdAt: new Date().toISOString()
  }
];

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole>(UserRole.CUSTOMER);
  const [orders, setOrders] = useState<ServiceOrder[]>(INITIAL_ORDERS);
  const [technicians, setTechnicians] = useState<Technician[]>(INITIAL_TECHS);
  const [isCustomerAuthenticated, setIsCustomerAuthenticated] = useState(false);
  const [customerPhone, setCustomerPhone] = useState('');
  const [activeTechId, setActiveTechId] = useState<string | null>(null);

  const addOrder = (newOrder: ServiceOrder) => {
    setOrders(prev => [newOrder, ...prev]);
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus, techId?: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        const updatedOrder: ServiceOrder = { 
          ...o, 
          status, 
          technicianId: techId || o.technicianId 
        };
        if (status === OrderStatus.ASSIGNED && !o.receivedAt) {
          updatedOrder.receivedAt = new Date().toISOString();
        }
        return updatedOrder;
      }
      return o;
    }));
  };

  const addOrderNotes = (orderId: string, notes: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, techNotes: notes } : o));
  };

  const payOrder = (orderId: string, method: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, isPaid: true, paymentMethod: method } : o));
  };

  const addTechnician = (tech: Technician) => {
    setTechnicians(prev => [...prev, tech]);
  };

  const removeTechnician = (techId: string) => {
    setTechnicians(prev => prev.filter(t => t.id !== techId));
  };

  const updateTechnician = (updatedTech: Technician) => {
    setTechnicians(prev => prev.map(t => t.id === updatedTech.id ? updatedTech : t));
  };

  const toggleTechnicianActive = (techId: string) => {
    setTechnicians(prev => prev.map(t => 
      t.id === techId ? { ...t, isActive: !t.isActive } : t
    ));
  };

  const rateTechnician = (orderId: string, rating: number) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, rating } : o));
  };

  const handleLoginSuccess = (phone: string) => {
    setCustomerPhone(phone);
    setIsCustomerAuthenticated(true);
  };

  const handleCustomerLogout = () => {
    setCustomerPhone('');
    setIsCustomerAuthenticated(false);
  };

  const handleTechLogin = (code: string) => {
    const tech = technicians.find(t => t.accessCode === code && t.isActive);
    if (tech) {
      setActiveTechId(tech.id);
      return true;
    }
    return false;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900 overflow-x-hidden">
      {/* Dynamic Header */}
      <nav className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-[100] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-3 group cursor-pointer">
              <div className="bg-blue-600 text-white p-2.5 rounded-2xl shadow-lg shadow-blue-200 transform group-hover:rotate-12 transition-transform duration-300">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
              <div className="flex flex-col -space-y-1">
                <span className="text-xl font-black text-slate-900 tracking-tight">كفاءة <span className="text-blue-600">بلس</span></span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">المستقبل للصيانة</span>
              </div>
            </div>
            
            <div className="flex bg-slate-100/50 p-1.5 rounded-2xl border border-slate-200 backdrop-blur-sm hidden sm:flex">
              {Object.values(UserRole).map((r) => (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  className={`px-5 py-2 rounded-xl text-xs font-black transition-all duration-300 ${
                    role === r 
                    ? 'bg-white text-blue-600 shadow-sm border border-slate-200' 
                    : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            {/* Mobile Role Switcher Icon */}
            <div className="sm:hidden">
               <select 
                 value={role} 
                 onChange={(e) => setRole(e.target.value as UserRole)}
                 className="bg-slate-100 border-none rounded-xl px-3 py-2 text-xs font-black text-slate-700 outline-none"
               >
                  {Object.values(UserRole).map(r => <option key={r} value={r}>{r}</option>)}
               </select>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 pb-24">
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-700">
          {role === UserRole.CUSTOMER && (
            !isCustomerAuthenticated ? (
              <Auth onLoginSuccess={handleLoginSuccess} />
            ) : (
              <CustomerApp 
                orders={orders} 
                addOrder={addOrder} 
                rateTechnician={rateTechnician} 
                payOrder={payOrder}
                updateOrderStatus={updateOrderStatus}
                initialPhone={customerPhone}
                technicians={technicians}
                onLogout={handleCustomerLogout}
              />
            )
          )}
          {role === UserRole.TECHNICIAN && (
            <TechnicianApp 
              orders={orders} 
              technicians={technicians} 
              updateOrderStatus={updateOrderStatus}
              addOrderNotes={addOrderNotes}
              onLogin={handleTechLogin}
              activeTechId={activeTechId}
              onLogout={() => setActiveTechId(null)}
              payOrder={payOrder}
            />
          )}
          {role === UserRole.ADMIN && (
            <AdminApp 
              orders={orders} 
              technicians={technicians} 
              addTechnician={addTechnician} 
              removeTechnician={removeTechnician}
              updateTechnician={updateTechnician}
              toggleTechnicianActive={toggleTechnicianActive}
              updateOrderStatus={updateOrderStatus}
              payOrder={payOrder}
            />
          )}
        </div>
      </main>

      {/* Floating Bottom Navigation for Mobile Feel */}
      <footer className="bg-white/90 backdrop-blur-md border-t py-6 text-center text-slate-400 font-bold text-[11px] uppercase tracking-widest">
        &copy; {new Date().getFullYear()} كفاءة بلس • جميع الحقوق محفوظة
      </footer>
    </div>
  );
};

export default App;
