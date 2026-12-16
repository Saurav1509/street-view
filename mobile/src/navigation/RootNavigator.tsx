import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';

// Auth Screens
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';

// Consumer Screens
import { ConsumerHomeScreen } from '../screens/consumer/ConsumerHomeScreen';
import { CartDetailScreen } from '../screens/consumer/CartDetailScreen';

// Cart Owner Screens
import { OwnerHomeScreen } from '../screens/owner/OwnerHomeScreen';
import { CreateCartScreen } from '../screens/owner/CreateCartScreen';
import { EditCartScreen } from '../screens/owner/EditCartScreen';
import { ManageMenuScreen } from '../screens/owner/ManageMenuScreen';

// Admin Screens
import { AdminHomeScreen } from '../screens/admin/AdminHomeScreen';
import { PendingCartsScreen } from '../screens/admin/PendingCartsScreen';
import { ApprovalCodesScreen } from '../screens/admin/ApprovalCodesScreen';
import { AllCartsScreen } from '../screens/admin/AllCartsScreen';

// Shared
import { Loading } from '../components/Loading';
import { Text } from 'react-native';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Auth Stack
const AuthStack = () => (
  <Stack.Navigator>
    <Stack.Screen
      name="Login"
      component={LoginScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="Register"
      component={RegisterScreen}
      options={{ title: 'Create Account' }}
    />
  </Stack.Navigator>
);

// Consumer Tab Navigator
const ConsumerTabs = () => (
  <Tab.Navigator
    screenOptions={{
      tabBarActiveTintColor: '#FF6B35',
      tabBarInactiveTintColor: '#999',
    }}
  >
    <Tab.Screen
      name="Home"
      component={ConsumerHomeScreen}
      options={{
        title: 'Find Food',
        tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>🔍</Text>,
      }}
    />
    <Tab.Screen
      name="Profile"
      component={ProfileScreen}
      options={{
        tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>👤</Text>,
      }}
    />
  </Tab.Navigator>
);

// Cart Owner Tab Navigator
const OwnerTabs = () => (
  <Tab.Navigator
    screenOptions={{
      tabBarActiveTintColor: '#FF6B35',
      tabBarInactiveTintColor: '#999',
    }}
  >
    <Tab.Screen
      name="MyCart"
      component={OwnerHomeScreen}
      options={{
        title: 'My Cart',
        tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>🛒</Text>,
      }}
    />
    <Tab.Screen
      name="Profile"
      component={ProfileScreen}
      options={{
        tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>👤</Text>,
      }}
    />
  </Tab.Navigator>
);

// Admin Tab Navigator
const AdminTabs = () => (
  <Tab.Navigator
    screenOptions={{
      tabBarActiveTintColor: '#FF6B35',
      tabBarInactiveTintColor: '#999',
    }}
  >
    <Tab.Screen
      name="Dashboard"
      component={AdminHomeScreen}
      options={{
        title: 'Dashboard',
        headerShown: false,
        tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>📊</Text>,
      }}
    />
    <Tab.Screen
      name="Profile"
      component={ProfileScreen}
      options={{
        tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>👤</Text>,
      }}
    />
  </Tab.Navigator>
);

// Profile Screen (shared by all roles)
const ProfileScreen = () => {
  const { user, logout } = useAuth();
  
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 8 }}>{user?.name}</Text>
      <Text style={{ fontSize: 16, color: '#666', marginBottom: 4 }}>{user?.email}</Text>
      <Text style={{ fontSize: 14, color: '#FF6B35', marginBottom: 32 }}>
        Role: {user?.role.replace('_', ' ').toUpperCase()}
      </Text>
      <TouchableOpacity
        style={{
          backgroundColor: '#FF6B35',
          paddingHorizontal: 32,
          paddingVertical: 12,
          borderRadius: 8,
        }}
        onPress={logout}
      >
        <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};



// Main App Stack (after authentication)
const AppStack = () => {
  const { user } = useAuth();

  return (
    <Stack.Navigator>
      {user?.role === 'consumer' ? (
        <>
          <Stack.Screen
            name="ConsumerTabs"
            component={ConsumerTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="CartDetail"
            component={CartDetailScreen}
            options={{ title: 'Cart Details' }}
          />
        </>
      ) : user?.role === 'cart_owner' ? (
        <>
          <Stack.Screen
            name="OwnerTabs"
            component={OwnerTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="CreateCart"
            component={CreateCartScreen}
            options={{ title: 'Create Your Cart' }}
          />
          <Stack.Screen
            name="EditCart"
            component={EditCartScreen}
            options={{ title: 'Edit Cart' }}
          />
          <Stack.Screen
            name="ManageMenu"
            component={ManageMenuScreen}
            options={{ title: 'Manage Menu' }}
          />
        </>
      ) : user?.role === 'admin' ? (
        <>
          <Stack.Screen
            name="AdminTabs"
            component={AdminTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="PendingCarts"
            component={PendingCartsScreen}
            options={{ title: 'Pending Carts' }}
          />
          <Stack.Screen
            name="ApprovalCodes"
            component={ApprovalCodesScreen}
            options={{ title: 'Approval Codes' }}
          />
          <Stack.Screen
            name="AllCarts"
            component={AllCartsScreen}
            options={{ title: 'All Carts' }}
          />
        </>
      ) : null}
    </Stack.Navigator>
  );
};

// Root Navigator
export const RootNavigator = () => {
  const { isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return <Loading message="Loading..." />;
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
};

import { View, TouchableOpacity } from 'react-native';
