import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import { LayoutDashboard, History, Settings } from 'lucide-react-native';

// 1. Định nghĩa kiểu dữ liệu cho các tham số của các Route (Screens)
export type RootTabParamList = {
  Dashboard: undefined;
  History: undefined;
  Settings: undefined;
};

import DashboardScreen from './src/screens/DashboardScreen';
import HistoryScreen from './src/screens/History';
import SettingsScreen from './src/screens/Settings';
// 2. Khởi tạo Navigator với kiểu dữ liệu đã định nghĩa
const Tab = createBottomTabNavigator<RootTabParamList>();


const getScreenOptions = ({ route }: { route: { name: keyof RootTabParamList } }) => ({
  tabBarIcon: ({ focused, color, size }: { focused: boolean, color: string, size: number }) => {
    let iconName: string = '';

    if (route.name === 'Dashboard') {
      iconName = focused ? 'leaf' : 'leaf-outline';
    } else if (route.name === 'History') {
      iconName = focused ? 'stats-chart' : 'stats-chart-outline';
    } else if (route.name === 'Settings') {
      iconName = focused ? 'settings' : 'settings-outline';
    }

    return <Icon name={iconName} size={size} color={color} />;
  },
  tabBarActiveTintColor: '#2ecc71',
  tabBarInactiveTintColor: 'gray',
  headerShown: true,
});

const App: React.FC = () => {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={getScreenOptions}
      >
        <Tab.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{
            tabBarIcon: ({ color, size }) => (
              <LayoutDashboard color={color} size={size} />
            ),
          }}
        />
        <Tab.Screen
          name="History"
          component={HistoryScreen}
          options={{
            tabBarIcon: ({ color, size }) => (
              <History color={color} size={size} />
            ),
          }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            tabBarIcon: ({ color, size }) => (
              <Settings color={color} size={size} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

export default App;