import { calculateAQI, getAQIUiConfig } from './aqiCalculator';

export const processHistoryData = (historyObject) => {
  // 1. Tạo 24 "cái rổ" (buckets) đại diện cho 24 giờ qua
  const now = new Date();
  // Làm tròn về đầu giờ hiện tại (VD: 11:37 -> 11:00)
  now.setMinutes(0, 0, 0); 
  
  const buckets = [];
  for (let i = 23; i >= 0; i--) {
    const hourTime = new Date(now.getTime() - i * 60 * 60 * 1000);
    buckets.push({
      id: i,
      timeValue: hourTime.getTime(),
      hourString: `${hourTime.getHours().toString().padStart(2, '0')}:00`,
      sumPm25: 0,
      count: 0
    });
  }

  // 2. Nhặt dữ liệu từ Firebase thả vào đúng rổ
  if (historyObject) {
    Object.values(historyObject).forEach(record => {
      // Lưu ý: Timestamp trên Firebase của bạn là GIÂY (1778002034), JS cần MILI-GIÂY nên nhân 1000
      const recordTime = record.timestamp * 1000; 
      
      // Tìm rổ phù hợp (trong cùng 1 giờ)
      const bucket = buckets.find(b => 
        recordTime >= b.timeValue && recordTime < b.timeValue + 3600000
      );

      if (bucket && record.pm25 !== undefined) {
        bucket.sumPm25 += Number(record.pm25);
        bucket.count += 1;
      }
    });
  }

  // 3. Xử lý từng rổ để tạo ra mảng data cuối cùng vẽ biểu đồ
  const MAX_AQI_CHART = 200; // Đặt mốc AQI 200 là đầy 100% cột (bạn có thể chỉnh)

  return buckets.map((bucket, index) => {
    let avgPm25 = 0;
    let aqi = 0;
    let uiConfig = { bgColor: '#EAEAEA' }; // Màu xám mặc định nếu giờ đó mất điện/không có data
    let heightPercent = '5%'; // Chiều cao tối thiểu để hiện mấu nhỏ

    if (bucket.count > 0) {
      avgPm25 = bucket.sumPm25 / bucket.count;
      aqi = calculateAQI(avgPm25);
      uiConfig = getAQIUiConfig(aqi);
      
      // Tính % chiều cao cột
      let height = (aqi / MAX_AQI_CHART) * 100;
      if (height > 100) height = 100;
      if (height < 5) height = 5;
      heightPercent = `${height}%`;
    }

    // Hiển thị nhãn giờ (Mỗi 3 tiếng hiện 1 lần cho đỡ rối mắt giống thiết kế của bạn)
    // VD: 14:00, 17:00, 20:00...
    const showLabel = index % 3 === 0;

    return {
      id: bucket.id,
      height: heightPercent,
      color: uiConfig.bgColor,
      label: showLabel ? bucket.hourString : null,
      aqi: aqi // Lưu thêm để sau này nếu muốn làm popup nhấn vào cột
    };
  });
};