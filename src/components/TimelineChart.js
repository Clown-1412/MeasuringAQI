import React from 'react';
import { View, Text, StyleSheet } from 'react-native';


const TimelineChart = ({ chartData }) => {
  if (!chartData || chartData.length === 0) return null;
  return (
    <View style={styles.card}>
      <View style={styles.chartWrapper}>
        <View style={styles.barsContainer}>
          {chartData.map((item) => (
            <View key={`bar-${item.id}`} style={styles.barColumn}>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { height: item.height, backgroundColor: item.color }]} />
              </View>
            </View>
          ))}
        </View>

        <View style={styles.baseLine} />

        <View style={styles.labelsContainer}>
          {chartData.map((item) => (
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