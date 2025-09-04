import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Home from './src/screens/Home';
import Reunioes from './src/screens/Reunioes';
import Designacoes from './src/screens/Designacoes';
import Notificacoes from './src/screens/Notificacoes';
import Login from './src/screens/Login';
import { SessionProvider, useSession } from './src/store/SessionContext';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function Tabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: true }}>
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Reuniões" component={Reunioes} />
      <Tab.Screen name="Designações" component={Designacoes} />
      <Tab.Screen name="Notificações" component={Notificacoes} />
    </Tab.Navigator>
  );
}

function RootNav() {
  const { token } = useSession();
  return (
    <NavigationContainer>
      {token ? (
        <Tabs />
      ) : (
        <Stack.Navigator>
          <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SessionProvider>
      <RootNav />
    </SessionProvider>
  );
}
