import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const MetricBar = ({ title, unit, value, levelText, color, percentage }) => {
  return (
    <View style={styles.metricRow}>
      <View style={styles.metricHeader}>
        <View style={styles.titleWrapper}>
          <Text style={styles.metricTitle}>{title} </Text>
          {unit && <Text style={styles.unitText}>{unit}</Text>}
        </View>
        <View style={styles.metricRight}>
          <Text style={styles.levelText}>{levelText}</Text>
          <Text style={styles.valueText}>{value}</Text>
        </View>
      </View>
      <View style={styles.progressBarBackground}>
        <View 
          style={[
            styles.progressBarFill, 
            { 
              width: percentage, 
              backgroundColor: color 
            }
          ]} 
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  metricRow: {
    marginBottom: 20,
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleWrapper: {
    flexDirection: 'row', 
    alignItems: 'baseline'
  },
  metricRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#555',
  },
  unitText: {
    fontSize: 13,
    color: '#888',
  },
  levelText: {
    fontSize: 14,
    color: '#888',
    marginRight: 15,
  },
  valueText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#444',
  },
  progressBarBackground: {
    height: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 5,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },
});

export default MetricBar;