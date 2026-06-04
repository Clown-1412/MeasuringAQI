/**
 * Hàm đánh giá chỉ số PM2.5
 * @param {number} pm25 - Nồng độ bụi PM2.5 (µg/m³)
 * @returns {object} - { level: Chữ đánh giá, color: Mã màu, percentage: % độ dài thanh bar }
 */
export const getPM25Status = (pm25) => {
  const value = parseFloat(pm25);
  // Xử lý lỗi nếu dữ liệu chưa có
  if (isNaN(value)) return { level: '--', color: '#e0e0e0', percentage: '0%' };

  let level = '';
  let color = '';
  
  // Định mức chiều dài tối đa của thanh Progress Bar (Ví dụ: 150 µg/m³ là đầy 100% thanh)
  const MAX_BAR_VALUE = 150; 
  let percentCalc = (value / MAX_BAR_VALUE) * 100;
  if (percentCalc > 100) percentCalc = 100; // Giới hạn không cho thanh bar tràn ra ngoài

  // Phân loại theo chuẩn EPA AQI cho PM2.5
  if (value <= 12.0) {
    level = 'Good'; 
    color = '#b4d473'; // Xanh lá
  } else if (value <= 35.4) {
    level = 'Moderate'; 
    color = '#f9d15d'; // Vàng
  } else if (value <= 55.4) {
    level = 'Sensitive'; 
    color = '#f49f57'; // Cam (Kém cho người nhạy cảm)
  } else if (value <= 150.4) {
    level = 'Unhealthy'; 
    color = '#f0625d'; // Đỏ
  } else if (value <= 250.4) {
    level = 'Very Unhealthy'; 
    color = '#a25bb8'; // Tím
  } else {
    level = 'Hazardous'; 
    color = '#7e0023'; // Nâu đỏ
  }

  return { 
    level, 
    color, 
    percentage: `${percentCalc}%` 
  };
};

/**
 * Hàm đánh giá chỉ số CO2
 * @param {number} co2 - Nồng độ CO2 (ppm)
 * @returns {object} - { level, color, percentage }
 */
export const getCO2Status = (co2) => {
  const value = parseFloat(co2);
  if (isNaN(value)) return { level: '--', color: '#e0e0e0', percentage: '0%' };

  let level = '';
  let color = '';
  
  // Mức tối đa để thanh bar đầy 100% (Ví dụ: 3000 ppm)
  const MAX_BAR_VALUE = 3000; 
  let percentCalc = (value / MAX_BAR_VALUE) * 100;
  if (percentCalc > 100) percentCalc = 100;

  // Phân loại mức độ CO2
  if (value <= 1000) {
    level = 'Good'; 
    color = '#b4d473'; // Xanh lá
  } else if (value <= 2000) {
    level = 'Moderate'; 
    color = '#f9d15d'; // Vàng
  } else if (value <= 3000) {
    level = 'Unhealthy'; 
    color = '#f49f57'; // Cam
  } else {
    level = 'Hazardous'; 
    color = '#f0625d'; // Đỏ
  }

  return { 
    level, 
    color, 
    percentage: `${percentCalc}%` 
  };
};

/**
 * Hàm tính toán AQI bằng nội suy tuyến tính dựa trên PM2.5
 */
export const calculateAQI = (pm25) => {
  const c = parseFloat(pm25);
  if (isNaN(c) || c < 0) return 0;

  // Bảng giới hạn (Breakpoints) chuẩn EPA cho PM2.5
  const breakpoints = [
    { cLow: 0.0, cHigh: 12.0, iLow: 0, iHigh: 50 },
    { cLow: 12.1, cHigh: 35.4, iLow: 51, iHigh: 100 },
    { cLow: 35.4, cHigh: 55.4, iLow: 101, iHigh: 150 },
    { cLow: 55.4, cHigh: 150.4, iLow: 151, iHigh: 200 },
    { cLow: 150.4, cHigh: 250.4, iLow: 201, iHigh: 300 },
    { cLow: 250.4, cHigh: 350.4, iLow: 301, iHigh: 400 },
    { cLow: 350.4, cHigh: 500.4, iLow: 401, iHigh: 500 },
  ];

  let bp = breakpoints.find(b => c >= b.cLow && c <= b.cHigh);
  
  // Nếu nồng độ bụi vượt quá mức tối đa của bảng, dùng mức cao nhất
  if (!bp) bp = breakpoints[breakpoints.length - 1];

  // Công thức nội suy tuyến tính
  const aqi = ((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (c - bp.cLow) + bp.iLow;
  
  return Math.round(aqi); // AQI luôn là số nguyên
};

/**
 * Hàm lấy giao diện (Màu sắc, Text, Icon) cho thẻ AQI Card
 */
export const getAQIUiConfig = (aqi) => {
  if (aqi <= 50) return { status: 'Good', bgColor: '#b4d473', textColor: '#3d522b', iconName: 'Smile' };
  if (aqi <= 100) return { status: 'Moderate', bgColor: '#f9d15d', textColor: '#8c6d1f', iconName: 'Meh' };
  if (aqi <= 150) return { status: 'Sensitive', bgColor: '#f49f57', textColor: '#8a4000', iconName: 'Frown' };
  if (aqi <= 200) return { status: 'Unhealthy', bgColor: '#f0625d', textColor: '#6b1111', iconName: 'AlertCircle' };
  if (aqi <= 300) return { status: 'Very Unhealthy', bgColor: '#a25bb8', textColor: '#451855', iconName: 'AlertTriangle' };
  return { status: 'Hazardous', bgColor: '#7e0023', textColor: '#ffd1d1', iconName: 'Skull' };
};