import React from 'react';
import {createRoot} from 'react-dom/client';
import CustomerRescue from './CustomerRescue.jsx';
import Dashboard from './Dashboard.jsx';
import {Icon} from './shared.jsx';
import './dashboard.css';
function Demo(){return <div className="sr-demo-page"><header><div><Icon name="car" size={34}/><b>VINH QUANG MOTORS</b></div><a href="/dashboard">Dashboard nhân viên →</a></header><main><div className="sr-demo-hero"><small>SMART RESCUE · DEMO</small><h1>Dịch vụ ô tô toàn diện<br/>Uy tín – Chuyên nghiệp</h1><p>Trải nghiệm luồng cứu hộ ô tô thông minh: chọn vị trí, gửi yêu cầu và theo dõi trạng thái.</p></div><div className="sr-demo-services">{[['engine','Bảo dưỡng'],['settings','Sửa chữa'],['truck','Cứu hộ 24/7'],['car','Phụ tùng']].map(([i,t])=><div key={t}><Icon name={i} size={32}/>{t}</div>)}</div><section><h2>Dịch vụ cứu hộ</h2><p>Nhấn nút CỨU HỘ 24/7 để thử luồng nghiệp vụ. Đây là môi trường kiểm thử độc lập, không phải trang tiếp nhận cứu hộ thật.</p></section></main><CustomerRescue/></div>}
createRoot(document.getElementById('root')).render(location.pathname.startsWith('/dashboard')?<Dashboard/>:<Demo/>);
