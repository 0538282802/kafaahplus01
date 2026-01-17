
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

// معالجة زر الرجوع في أجهزة الأندرويد
window.addEventListener('popstate', (event) => {
  // يمكن إضافة منطق مخصص هنا إذا كنت تستخدم Routing
  // حالياً سيقوم بمنع الخروج المفاجئ من التطبيق
  if (window.confirm("هل تريد إغلاق التطبيق؟")) {
    // الخروج
  } else {
    window.history.pushState(null, "", window.location.pathname);
  }
});

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
