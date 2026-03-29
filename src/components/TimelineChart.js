import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const mockChartData = [
  { id: 1, height: '30%', color: '#f9d15d', label: '14:00' },
  { id: 2, height: '40%', color: '#f9d15d' },
  { id: 3, height: '50%', color: '#f9d15d' },
  { id: 4, height: '40%', color: '#f49f57', label: '17:00' },
  { id: 5, height: '60%', color: '#f49f57' },
  { id: 6, height: '70%', color: '#f0625d' },
  { id: 7, height: '80%', color: '#f0625d', label: '20:00' },
  { id: 8, height: '90%', color: '#a25bb8' },
  { id: 9, height: '100%', color: '#a25bb8' },
  { id: 10, height: '95%', color: '#a25bb8', label: '23:00' },
  { id: 11, height: '50%', color: '#b4d473' },
  { id: 12, height: '55%', color: '#f49f57' },
  { id: 13, height: '20%', color: '#b4d473', label: '02:00' },
  { id: 14, height: '50%', color: '#b4d473' },
  { id: 15, height: '85%', color: '#a25bb8' },
  { id: 16, height: '90%', color: '#a25bb8', label: '05:00' },
  { id: 17, height: '70%', color: '#f0625d' },
  { id: 18, height: '65%', color: '#f0625d' },
  { id: 19, height: '60%', color: '#f0625d', label: '08:00' },
  { id: 20, height: '55%', color: '#f49f57' },
  { id: 21, height: '50%', color: '#f49f57' },
  { id: 22, height: '40%', color: '#b4d473', label: '10:00' },
  { id: 23, height: '30%', color: '#b4d473' },
];

const TimelineChart = () => {
  return (
    <View style={styles.card}>
      <View style={styles.chartWrapper}>
        <View style={styles.barsContainer}>
          {mockChartData.map((item) => (
            <View key={`bar-${item.id}`} style={styles.barColumn}>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { height: item.height, backgroundColor: item.color }]} />
              </View>
            </View>
          ))}
        </View>

        <View style={styles.baseLine} />

        <View style={styles.labelsContainer}>
          {mockChartData.map((item) => (
            <View key={`label-${item.id}`} style={styles.barColumn}>
              {item.label ? <View style={styles.tickMark} /> : <View style={styles.tickMarkHidden} />}
              <Text style={styles.xAxisLabel}>
                {item.label ? item.label : ''}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3, 
  },
  // ... (Copy /* --- STYLES CHO BIỂU ĐỒ --- */ )
  chartWrapper: { paddingTop: 10, paddingBottom: 5, paddingHorizontal: 10 },
  barsContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120 },
  barColumn: { alignItems: 'center', flex: 1 },
  barTrack: { height: '100%', justifyContent: 'flex-end', width: '100%', alignItems: 'center' },
  barFill: { width: 9, borderRadius: 4.5 },
  baseLine: { height: 2, backgroundColor: '#EAEAEA', marginTop: 8, borderRadius: 1 },
  labelsContainer: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10 },
  tickMark: { width: 2, height: 4, backgroundColor: '#D0D0D0' },
  tickMarkHidden: { width: 2, height: 4, backgroundColor: 'transparent' },
  xAxisLabel: { fontSize: 10, color: '#999', marginTop: 2, width: 40, textAlign: 'center' }
});

export default TimelineChart;