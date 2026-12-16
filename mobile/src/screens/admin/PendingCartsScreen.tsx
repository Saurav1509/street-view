import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { adminApi } from '../../api';
import { Cart } from '../../types';
import { Loading } from '../../components/Loading';

export const PendingCartsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [carts, setCarts] = useState<Cart[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    loadPendingCarts();
  }, []);

  const loadPendingCarts = async () => {
    try {
      const data = await adminApi.getPendingCarts();
      setCarts(data);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load pending carts');
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadPendingCarts();
  };

  const handleApprove = (cartId: string, cartName: string) => {
    Alert.alert(
      'Approve Cart',
      `Are you sure you want to approve "${cartName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          style: 'default',
          onPress: () => updateCartStatus(cartId, 'approved'),
        },
      ]
    );
  };

  const handleReject = (cartId: string, cartName: string) => {
    Alert.alert(
      'Reject Cart',
      `Are you sure you want to reject "${cartName}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: () => updateCartStatus(cartId, 'rejected'),
        },
      ]
    );
  };

  const updateCartStatus = async (cartId: string, status: 'approved' | 'rejected') => {
    setProcessingId(cartId);
    try {
      await adminApi.approveCart(cartId, status);
      Alert.alert(
        'Success',
        `Cart ${status === 'approved' ? 'approved' : 'rejected'} successfully`
      );
      loadPendingCarts();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update cart status');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {carts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>✅</Text>
            <Text style={styles.emptyTitle}>All caught up!</Text>
            <Text style={styles.emptyText}>No pending cart approvals at the moment</Text>
          </View>
        ) : (
          <View style={styles.content}>
            <Text style={styles.header}>
              {carts.length} Cart{carts.length !== 1 ? 's' : ''} Pending Approval
            </Text>
            {carts.map((cart) => (
              <View key={cart.id} style={styles.cartCard}>
                <View style={styles.cartHeader}>
                  <Text style={styles.cartName}>{cart.name}</Text>
                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryText}>
                      {cart.food_category.replace('_', ' ')}
                    </Text>
                  </View>
                </View>

                {cart.description && (
                  <Text style={styles.cartDescription}>{cart.description}</Text>
                )}

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Owner ID:</Text>
                  <Text style={styles.infoValue}>{cart.owner_id.substring(0, 8)}...</Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Submitted:</Text>
                  <Text style={styles.infoValue}>
                    {new Date(cart.created_at).toLocaleDateString()}
                  </Text>
                </View>

                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={[
                      styles.button,
                      styles.rejectButton,
                      processingId === cart.id && styles.buttonDisabled,
                    ]}
                    onPress={() => handleReject(cart.id, cart.name)}
                    disabled={processingId === cart.id}
                  >
                    <Text style={styles.rejectButtonText}>
                      {processingId === cart.id ? 'Processing...' : 'Reject'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.button,
                      styles.approveButton,
                      processingId === cart.id && styles.buttonDisabled,
                    ]}
                    onPress={() => handleApprove(cart.id, cart.name)}
                    disabled={processingId === cart.id}
                  >
                    <Text style={styles.approveButtonText}>
                      {processingId === cart.id ? 'Processing...' : 'Approve'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  header: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    marginTop: 100,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  cartCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cartName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  categoryBadge: {
    backgroundColor: '#FFF0E6',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  categoryText: {
    fontSize: 12,
    color: '#FF6B35',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  cartDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#999',
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  rejectButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#FF6B35',
  },
  rejectButtonText: {
    color: '#FF6B35',
    fontWeight: 'bold',
    fontSize: 14,
  },
  approveButton: {
    backgroundColor: '#4CAF50',
  },
  approveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});
