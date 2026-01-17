import React, { useState, useEffect, useRef } from 'react';

interface Props {
  onLoginSuccess: (phone: string) => void;
}

const Auth: React.FC<Props> = ({ onLoginSuccess }) => {
  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const MASTER_PHONE = '0501234567';

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^05\d{8}$/.test(phone)) { setError('يرجى إدخال رقم جوال سعودي صحيح يبدأ بـ 05'); return; }
    setError(''); setIsLoading(true);
    if (phone === MASTER_PHONE) { setTimeout(() => { setIsLoading(false); onLoginSuccess(phone); }, 800); return; }
    setTimeout(() => { setIsLoading(false); setStep('OTP'); }, 1500);
  };

  const handleOtpChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;
    const newOtp = [...otp]; newOtp[index] = value.slice(-1); setOtp(newOtp);
    if (value && index < 3) otpRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) otpRefs.current[index - 1]?.focus();
  };

  const handleVerify = () => {
    const fullOtp = otp.join(''); if (fullOtp.length < 4) return;
    setIsLoading(true); setTimeout(() => { setIsLoading(false); onLoginSuccess(phone); }, 1000);
  };

  return (
    <div className="max-w-md mx-auto mt-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-100 text-black rounded-full mb-4 shadow-inner text-3xl font-bold">👤</div>
          <h2 className="text-2xl font-black text-black">{step === 'PHONE' ? 'تسجيل الدخول' : 'تأكيد الرمز'}</h2>
          <p className="text-black/60 text-sm mt-2 font-bold">{step === 'PHONE' ? 'أدخل رقم جوالك لنرسل لك كود التحقق' : `تم إرسال رمز التحقق إلى الرقم ${phone}`}</p>
        </div>

        {step === 'PHONE' ? (
          <form onSubmit={handleSendOtp} className="space-y-6">
            <div>
              <label className="block text-sm font-black text-black mb-2">رقم الجوال</label>
              <div className="relative">
                <input type="tel" value={phone} onChange={(e) => { setPhone(e.target.value); if (error) setError(''); }} placeholder="05xxxxxxxx" className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-black/5 focus:border-black outline-none transition-all text-left font-mono tracking-widest text-lg text-black font-black" dir="ltr" maxLength={10} />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-black/40">📱</span>
              </div>
              {error && <p className="text-red-500 text-xs mt-2 font-black">{error}</p>}
              {phone === MASTER_PHONE && <p className="text-green-600 text-[10px] mt-2 font-black flex items-center gap-1"><span>⚡</span> هذا الرقم متاح للدخول المباشر</p>}
            </div>
            <button type="submit" disabled={isLoading || phone.length < 10} className="w-full bg-black text-white font-black py-4 rounded-2xl hover:bg-slate-800 disabled:bg-slate-300 transition-all shadow-lg active:scale-[0.98] flex items-center justify-center gap-2">{isLoading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : (phone === MASTER_PHONE ? 'دخول مباشر' : 'إرسال الرمز')}</button>
          </form>
        ) : (
          <div className="space-y-8">
            <div className="flex justify-center gap-3" dir="ltr">
              {otp.map((digit, idx) => (
                <input key={idx} ref={(el) => (otpRefs.current[idx] = el)} type="text" maxLength={1} value={digit} onChange={(e) => handleOtpChange(idx, e.target.value)} onKeyDown={(e) => handleKeyDown(idx, e)} className="w-14 h-16 text-center text-2xl font-black bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-black/5 focus:border-black outline-none transition-all text-black" />
              ))}
            </div>
            <div className="space-y-4">
              <button onClick={handleVerify} disabled={isLoading || otp.join('').length < 4} className="w-full bg-black text-white font-black py-4 rounded-2xl hover:bg-slate-800 disabled:bg-slate-300 transition-all shadow-lg active:scale-[0.98] flex items-center justify-center gap-2">{isLoading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : 'تحقق ودخول'}</button>
              <button onClick={() => setStep('PHONE')} className="w-full text-black text-sm font-black hover:underline italic">تغيير رقم الجوال</button>
            </div>
          </div>
        )}
        <div className="mt-8 pt-6 border-t border-slate-50 text-center"><p className="text-xs text-black/40 font-bold">باستخدامك للتطبيق، أنت توافق على شروط الخدمة وسياسة الخصوصية</p></div>
      </div>
    </div>
  );
};

export default Auth;