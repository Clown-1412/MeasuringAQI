import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ScrollView } from 'react-native';
import { Smile, Home } from 'lucide-react-native';

// Import các module đã tách
import TimelineChart from '../components/TimelineChart';

import { formatTimestamp } from '../utils/formatters';
import { db } from '../services/FirebaseConfig'; // Import từ file service của bạn

const Dashboard = () => {
  const [sensorData, setSensorData] = useState({
    temp: '--',
    humidity: '--',
    lastUpdated: '--:--',
  });

useEffect(() => {
    // Trỏ tới node 'current_data' trong Realtime Database
    const dataRef = db.ref('current_data');

    // Lắng nghe sự kiện 'value' (khi dữ liệu thay đổi trên server, nó sẽ tự động chạy lại hàm này)
    const onValueChange = dataRef.on('value', (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        
        setSensorData({
          temp: data.temp !== undefined ? data.temp : '--',
          humidity: data.humidity !== undefined ? data.humidity : '--',
          lastUpdated: formatTimestamp(data.last_updated)
        });
      }
    });

    // Cleanup function: Hủy lắng nghe khi người dùng rời khỏi màn hình Dashboard
    return () => dataRef.off('value', onValueChange);
  }, []);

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
          <View style={styles.aqiCard}>
            <View style={styles.iconSection}>
              <Smile color="#3d522b" size={70} strokeWidth={1.5} />
            </View>
            <View style={styles.dataSection}>
              <Text style={styles.aqiValue}>12</Text>
              <Text style={styles.aqiLabel}>US AQI</Text>
            </View>
            <View style={styles.statusSection}>
              <Text style={styles.statusText}>Good</Text>
            </View>
          </View>

          <View style={styles.metricsContainer}>
            {/* PM2.5 & CO2 (giữ nguyên tĩnh tạm thời) */}
            <View style={styles.metricRow}>
              <View style={styles.metricHeader}>
                <Text style={styles.metricTitle}>PM2.5</Text>
                <View style={styles.metricRight}>
                  <Text style={styles.levelText}>Good</Text>
                  <Text style={styles.valueText}>3.2</Text>
                </View>
              </View>
              <View style={styles.progressBarBackground}>
                <View style={[styles.progressBarFill, { width: '10%', backgroundColor: '#b4d473' }]} />
              </View>
            </View>

            <View style={styles.metricRow}>
              <View style={styles.metricHeader}>
                <View style={{flexDirection: 'row', alignItems: 'baseline'}}>
                  <Text style={styles.metricTitle}>CO2 </Text>
                  <Text style={styles.unitText}>ppm</Text>
                </View>
                <View style={styles.metricRight}>
                  <Text style={styles.levelText}>Moderate</Text>
                  <Text style={styles.valueText}>705</Text>
                </View>
              </View>
              <View style={styles.progressBarBackground}>
                <View style={[styles.progressBarFill, { width: '40%', backgroundColor: '#f9d15d' }]} />
              </View>
            </View>

            {/* ---> HIỂN THỊ DỮ LIỆU ĐỘNG TỪ FIREBASE Ở ĐÂY <--- */}
            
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
        <TimelineChart />

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  // Copy phần styles của container, card, aqiCard, metricRow... từ file cũ của bạn dán vào đây
  // XÓA PHẦN STYLES CỦA BIỂU ĐỒ VÌ ĐÃ CHUYỂN SANG COMPONENT BÊN KIA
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
  metricRow: { marginBottom: 20 },
  metricHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  metricRight: { flexDirection: 'row', alignItems: 'center' },
  metricTitle: { fontSize: 16, fontWeight: '600', color: '#555' },
  unitText: { fontSize: 13, color: '#888' },
  levelText: { fontSize: 14, color: '#888', marginRight: 15 },
  valueText: { fontSize: 16, fontWeight: '500', color: '#444' },
  progressBarBackground: { height: 10, backgroundColor: '#f0f0f0', borderRadius: 5 },
  progressBarFill: { height: '100%', borderRadius: 5 },
  simpleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 5 },
  timestamp: { textAlign: 'center', color: '#888', fontSize: 13, marginTop: 15 },
});

export default Dashboard;