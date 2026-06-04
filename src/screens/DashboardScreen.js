import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ScrollView } from 'react-native';
import { Smile, Meh, Frown, AlertCircle, AlertTriangle, Skull, Home } from 'lucide-react-native';

import TimelineChart from '../components/TimelineChart';
import MetricBar from '../components/MetricBar';
import { formatTimestamp } from '../utils/formatters';

// Thêm calculateAQI và getAQIUiConfig vào đây
import { getPM25Status, getCO2Status, calculateAQI, getAQIUiConfig } from '../utils/aqiCalculator'; 
import { db } from '../services/FirebaseConfig';
import { processHistoryData } from '../utils/chartProcessor';

const Dashboard = () => {
  const [sensorData, setSensorData] = useState({
    temp: '--',
    humidity: '--',
    pm25: 0, // [THÊM MỚI] Thêm state lưu pm25
    co2: 0,
    lastUpdated: '--:--',
  });

  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    const dataRef = db.ref('current_data');
    const historyRef = db.ref('history').limitToLast(2880);
    const onValueChange = dataRef.on('value', (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        
        setSensorData({
          temp: data.temp !== undefined ? data.temp : '--',
          humidity: data.humidity !== undefined ? data.humidity : '--',
          pm25: data.pm25 !== undefined ? Number(data.pm25).toFixed(1) : 0, // [THÊM MỚI] Lấy dữ liệu pm25 từ Firebase
          co2: data.co !== undefined ? Number(data.co).toFixed(0) : 0,
          lastUpdated: formatTimestamp(data.last_updated)
        });
      }
    });

    // 2. Lắng nghe history
    const onHistoryChange = historyRef.on('value', (snapshot) => {
      if (snapshot.exists()) {
        const rawHistory = snapshot.val();
        // Ném data thô vào "nhà máy" để xử lý ra 24 cột
        const processedData = processHistoryData(rawHistory);
        setChartData(processedData);
      } else {
        // Nếu node history chưa có gì (trường hợp hiện tại của bạn)
        // Mình truyền rỗng vào để hàm sinh ra 24 cột màu xám trống
        setChartData(processHistoryData(null)); 
      }
    });

    return () => {
      dataRef.off('value', onValueChange);
      historyRef.off('value', onHistoryChange);
    };
  }, []);

  // [THÊM MỚI] Tính toán trạng thái, màu sắc và % của PM2.5 trước khi render
  const pm25Status = getPM25Status(sensorData.pm25);
  const co2Status = getCO2Status(sensorData.co2);

  // [THÊM MỚI] Tính toán AQI và lấy cấu hình UI
  const currentAQI = calculateAQI(sensorData.pm25);
  const aqiUI = getAQIUiConfig(currentAQI);

  // [THÊM MỚI] Hàm render Icon linh hoạt dựa trên mức độ AQI
  const renderAQIIcon = () => {
    const iconProps = { color: aqiUI.textColor, size: 70, strokeWidth: 1.5 };
    switch (aqiUI.iconName) {
      case 'Smile': return <Smile {...iconProps} />;
      case 'Meh': return <Meh {...iconProps} />;
      case 'Frown': return <Frown {...iconProps} />;
      case 'AlertCircle': return <AlertCircle {...iconProps} />;
      case 'AlertTriangle': return <AlertTriangle {...iconProps} />;
      case 'Skull': return <Skull {...iconProps} />;
      default: return <Smile {...iconProps} />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* --- KHỐI 1: THÔNG TIN INDOOR --- */}
        <View style={styles.card}>
          <View style={styles.indoorHeader}>
            <View style={styles.iconCircle}>
              <Home color="#fff" size={16} strokeWidth={2.5} />
            </View>
            <Text style={styles.indoorText}>Indoor</Text>
          </View>

          {/* AQI Card (giữ nguyên tĩnh tạm thời) */}
          <View style={[styles.aqiCard, { backgroundColor: aqiUI.bgColor }]}>
            <View style={styles.iconSection}>
              {renderAQIIcon()}
            </View>
            <View style={styles.dataSection}>
              <Text style={[styles.aqiValue, { color: aqiUI.textColor }]}>{currentAQI}</Text>
              <Text style={[styles.aqiLabel, { color: aqiUI.textColor }]}>US AQI</Text>
            </View>
            <View style={styles.statusSection}>
              <Text style={[styles.statusText, { color: aqiUI.textColor }]}>{aqiUI.status}</Text>
            </View>
          </View>

          <View style={styles.metricsContainer}>
            
            {/* [THAY ĐỔI] Dùng Component MetricBar cho PM2.5 và truyền dữ liệu động vào */}
            <MetricBar 
              title="PM2.5"
              unit="µg/m³"
              value={sensorData.pm25}
              levelText={pm25Status.level}
              color={pm25Status.color}
              percentage={pm25Status.percentage}
            />

            {/* [THAY ĐỔI] Dùng Component MetricBar cho CO2 (vẫn để số tĩnh 705 như cũ) */}
            <MetricBar 
              title="CO2"
              unit="ppm"
              value={sensorData.co2}
              levelText={co2Status.level}
              color={co2Status.color}
              percentage={co2Status.percentage}
            />

            {/* Temperature */}
            <View style={styles.simpleRow}>
              <Text style={styles.metricTitle}>Temperature<Text style={styles.unitText}>°C</Text></Text>
              <Text style={styles.valueText}>{sensorData.temp}°C</Text>
            </View>
            
            <View style={styles.divider} />

            {/* Humidity */}
            <View style={styles.simpleRow}>
              <Text style={styles.metricTitle}>Humidity</Text>
              <Text style={styles.valueText}>{sensorData.humidity}%</Text>
            </View>

            {/* Timestamp */}
            <Text style={styles.timestamp}>{sensorData.lastUpdated}</Text>
          </View>
        </View>

        {/* --- KHỐI 2: BIỂU ĐỒ TIMELINE --- */}
        <TimelineChart chartData={chartData} />

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scrollContent: { padding: 15 },
  card: { backgroundColor: '#fff', borderRadius: 15, padding: 15, marginBottom: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  indoorHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  iconCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#8b8ba7', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  indoorText: { fontSize: 18, fontWeight: 'bold', color: '#444' },
  aqiCard: { backgroundColor: '#b4d473', borderRadius: 20, flexDirection: 'row', height: 160, alignItems: 'center', marginBottom: 25, overflow: 'hidden' },
  iconSection: { flex: 1.2, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.05)', height: '100%' },
  dataSection: { flex: 1, alignItems: 'center' },
  statusSection: { flex: 1, alignItems: 'center' },
  aqiValue: { fontSize: 55, fontWeight: 'bold', color: '#3d522b' },
  aqiLabel: { fontSize: 14, color: '#3d522b', opacity: 0.8 },
  statusText: { fontSize: 26, fontWeight: 'bold', color: '#3d522b' },
  metricsContainer: { paddingHorizontal: 5 },
  
  // [ĐÃ XÓA] Các style liên quan đến metricRow, progressBar đã được chuyển sang file MetricBar.js

  metricTitle: { fontSize: 16, fontWeight: '600', color: '#555' },
  unitText: { fontSize: 13, color: '#888' },
  valueText: { fontSize: 16, fontWeight: '500', color: '#444' },
  simpleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 5 },
  timestamp: { textAlign: 'center', color: '#888', fontSize: 13, marginTop: 15 },
});

export default Dashboard;
