import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import * as Location from 'expo-location';
import { cartApi } from '../../api';
import { Cart, Location as LocationType } from '../../types';
import { CartCard } from '../../components/CartCard';
import { Loading } from '../../components/Loading';

export const ConsumerHomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [location, setLocation] = useState<LocationType | null>(null);
  const [carts, setCarts] = useState<Cart[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Location permission is required to find nearby carts'
        );
        setLoading(false);
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      const userLocation = {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      };
      
      setLocation(userLocation);
      await searchCarts(userLocation);
    } catch (error) {
      console.error('Location error:', error);
      Alert.alert('Error', 'Failed to get your location');
      setLoading(false);
    }
  };

  const searchCarts = async (searchLocation: LocationType) => {
    try {
      const radius = viewMode === 'map' ? 5000 : 12000;
      const results = await cartApi.searchCarts({
        latitude: searchLocation.latitude,
        longitude: searchLocation.longitude,
        radius,
      });
      setCarts(results);
    } catch (error) {
      console.error('Search error:', error);
      Alert.alert('Error', 'Failed to search nearby carts');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = async () => {
    if (!location) return;
    setRefreshing(true);
    await searchCarts(location);
  };

  const toggleViewMode = () => {
    const newMode = viewMode === 'map' ? 'list' : 'map';
    setViewMode(newMode);
    if (location) {
      searchCarts(location);
    }
  };

  if (loading) {
    return <Loading message="Finding nearby carts..." />;
  }

  if (!location) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Unable to get your location</Text>
        <TouchableOpacity style={styles.retryButton} onPress={requestLocationPermission}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Nearby Carts</Text>
        <TouchableOpacity style={styles.viewToggle} onPress={toggleViewMode}>
          <Text style={styles.viewToggleText}>
            {viewMode === 'map' ? '📋 List' : '🗺️ Map'}
          </Text>
        </TouchableOpacity>
      </View>

      {viewMode === 'map' ? (
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            provider={PROVIDER_DEFAULT}
            initialRegion={{
              latitude: location.latitude,
              longitude: location.longitude,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }}
            showsUserLocation
            showsMyLocationButton
          >
            {carts.map((cart) => (
              cart.latitude && cart.longitude && (
                <Marker
                  key={cart.id}
                  coordinate={{
                    latitude: cart.latitude,
                    longitude: cart.longitude,
                  }}
                  title={cart.name}
                  description={cart.description}
                  pinColor={cart.is_open ? '#4CAF50' : '#FF6B35'}
                  onCalloutPress={() => navigation.navigate('CartDetail', { cartId: cart.id })}
                />
              )
            ))}
          </MapView>
          
          {carts.length === 0 && (
            <View style={styles.noCartsOverlay}>
              <Text style={styles.noCartsText}>No open carts nearby</Text>
              <Text style={styles.noCartsSubtext}>Try refreshing or check back later</Text>
            </View>
          )}
        </View>
      ) : (
        <FlatList
          data={carts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <CartCard
              cart={item}
              onPress={() => navigation.navigate('CartDetail', { cartId: item.id })}
            />
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyList}>
              <Text style={styles.emptyText}>No open carts nearby</Text>
              <Text style={styles.emptySubtext}>Try refreshing or check back later</Text>
            </View>
          }
        />
      )}

      <View style={styles.infoBar}>
        <Text style={styles.infoText}>
          {carts.length} cart{carts.length !== 1 ? 's' : ''} within {viewMode === 'map' ? '5' : '12'} km
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  viewToggle: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  viewToggleText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  noCartsOverlay: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  noCartsText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  noCartsSubtext: {
    fontSize: 14,
    color: '#666',
  },
  listContent: {
    padding: 16,
  },
  emptyList: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  infoBar: {
    backgroundColor: '#fff',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    alignItems: 'center',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#fff',
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 24,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
