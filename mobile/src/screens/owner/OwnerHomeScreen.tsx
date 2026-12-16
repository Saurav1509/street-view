import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Switch,
  ScrollView,
} from 'react-native';
import * as Location from 'expo-location';
import { cartApi } from '../../api';
import { Cart } from '../../types';
import { Loading } from '../../components/Loading';
import { useAuth } from '../../context/AuthContext';

export const OwnerHomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      const cartData = await cartApi.getMyCart();
      setCart(cartData);
    } catch (error: any) {
      if (error.response?.status === 404) {
        // No cart created yet
        setCart(null);
      } else {
        Alert.alert('Error', 'Failed to load your cart');
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleCartStatus = async () => {
    if (!cart) return;

    if (cart.status !== 'approved') {
      Alert.alert(
        'Cart Not Approved',
        'Your cart needs to be approved by an admin before you can open it.'
      );
      return;
    }

    if (!cart.is_open && (!cart.latitude || !cart.longitude)) {
      Alert.alert(
        'Location Required',
        'Please set your location before opening your cart',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Set Location', onPress: updateLocation },
        ]
      );
      return;
    }

    setUpdating(true);
    try {
      await cartApi.toggleStatus(cart.id, !cart.is_open);
      setCart({ ...cart, is_open: !cart.is_open });
      Alert.alert(
        'Success',
        cart.is_open ? 'Cart is now closed' : 'Cart is now open for customers!'
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to update cart status');
    } finally {
      setUpdating(false);
    }
  };

  const updateLocation = async () => {
    if (!cart) return;

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required');
        return;
      }

      setUpdating(true);
      const currentLocation = await Location.getCurrentPositionAsync({});

      await cartApi.updateLocation(cart.id, {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });

      setCart({
        ...cart,
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });

      Alert.alert('Success', 'Location updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update location');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <Loading message="Loading your cart..." />;
  }

  if (!cart) {
    return (
      <View style={styles.noCartContainer}>
        <Text style={styles.noCartTitle}>No Cart Yet</Text>
        <Text style={styles.noCartText}>Create your cart to start selling!</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => navigation.navigate('CreateCart')}
        >
          <Text style={styles.createButtonText}>Create Cart</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return '#4CAF50';
      case 'pending':
        return '#FF9800';
      case 'rejected':
        return '#f44336';
      default:
        return '#999';
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{cart.name}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(cart.status) }]}>
          <Text style={styles.statusText}>{cart.status.toUpperCase()}</Text>
        </View>
      </View>

      {cart.status === 'pending' && (
        <View style={styles.warningBox}>
          <Text style={styles.warningText}>
            ⏳ Your cart is pending admin approval. You'll be able to open it once approved.
          </Text>
        </View>
      )}

      {cart.status === 'rejected' && (
        <View style={[styles.warningBox, { backgroundColor: '#ffebee' }]}>
          <Text style={[styles.warningText, { color: '#c62828' }]}>
            ❌ Your cart was rejected. Please contact support.
          </Text>
        </View>
      )}

      {cart.status === 'approved' && (
        <View style={styles.toggleSection}>
          <View style={styles.toggleHeader}>
            <Text style={styles.toggleLabel}>Cart Status</Text>
            <View style={styles.toggleContainer}>
              <Text style={styles.toggleText}>
                {cart.is_open ? 'OPEN' : 'CLOSED'}
              </Text>
              <Switch
                value={cart.is_open}
                onValueChange={toggleCartStatus}
                disabled={updating}
                trackColor={{ false: '#ccc', true: '#4CAF50' }}
                thumbColor={cart.is_open ? '#fff' : '#f4f3f4'}
              />
            </View>
          </View>
          <Text style={styles.toggleHint}>
            Toggle to let customers know you're open for business
          </Text>
        </View>
      )}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Location</Text>
          <TouchableOpacity onPress={updateLocation} disabled={updating}>
            <Text style={styles.linkText}>
              {cart.latitude ? 'Update' : 'Set Location'}
            </Text>
          </TouchableOpacity>
        </View>
        {cart.latitude && cart.longitude ? (
          <View>
            <Text style={styles.locationText}>
              📍 {cart.latitude.toFixed(6)}, {cart.longitude.toFixed(6)}
            </Text>
            <Text style={styles.locationHint}>Tap "Update" to refresh your location</Text>
          </View>
        ) : (
          <Text style={styles.noLocationText}>
            No location set. Customers won't be able to find you.
          </Text>
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Details</Text>
          <TouchableOpacity onPress={() => navigation.navigate('EditCart', { cart })}>
            <Text style={styles.linkText}>Edit</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.detailText}>{cart.description || 'No description'}</Text>
        <Text style={styles.detailLabel}>Category:</Text>
        <Text style={styles.detailText}>
          {cart.food_category.replace(/_/g, ' ').toUpperCase()}
        </Text>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Menu</Text>
          <TouchableOpacity onPress={() => navigation.navigate('ManageMenu', { cart })}>
            <Text style={styles.linkText}>Manage</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.menuHint}>
          Add menu items to show customers what you're selling
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ratings</Text>
        <View style={styles.ratingInfo}>
          <Text style={styles.ratingBig}>⭐ {cart.average_rating.toFixed(1)}</Text>
          <Text style={styles.ratingCount}>({cart.total_ratings} ratings)</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  warningBox: {
    backgroundColor: '#fff3cd',
    padding: 16,
    margin: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffc107',
  },
  warningText: {
    color: '#856404',
    fontSize: 14,
    lineHeight: 20,
  },
  toggleSection: {
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  toggleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  toggleLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  toggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toggleText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 12,
    color: '#333',
  },
  toggleHint: {
    fontSize: 12,
    color: '#666',
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  linkText: {
    color: '#FF6B35',
    fontSize: 16,
    fontWeight: 'bold',
  },
  locationText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  locationHint: {
    fontSize: 12,
    color: '#666',
  },
  noLocationText: {
    fontSize: 14,
    color: '#f44336',
    fontStyle: 'italic',
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 12,
    marginBottom: 4,
  },
  detailText: {
    fontSize: 14,
    color: '#333',
  },
  menuHint: {
    fontSize: 14,
    color: '#666',
  },
  ratingInfo: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  ratingBig: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  ratingCount: {
    fontSize: 16,
    color: '#666',
    marginLeft: 8,
  },
  noCartContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#fff',
  },
  noCartTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  noCartText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 32,
    textAlign: 'center',
  },
  createButton: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
