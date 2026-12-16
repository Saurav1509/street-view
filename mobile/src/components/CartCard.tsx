import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Cart } from '../types';

interface CartCardProps {
  cart: Cart;
  onPress: () => void;
}

export const CartCard: React.FC<CartCardProps> = ({ cart, onPress }) => {
  const getCategoryLabel = (category: string) => {
    return category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <Text style={styles.name}>{cart.name}</Text>
        {cart.is_open && (
          <View style={styles.openBadge}>
            <Text style={styles.openText}>OPEN</Text>
          </View>
        )}
      </View>
      
      {cart.description && (
        <Text style={styles.description} numberOfLines={2}>
          {cart.description}
        </Text>
      )}
      
      <View style={styles.footer}>
        <Text style={styles.category}>{getCategoryLabel(cart.food_category)}</Text>
        
        <View style={styles.rating}>
          <Text style={styles.ratingText}>⭐ {cart.average_rating.toFixed(1)}</Text>
          <Text style={styles.ratingCount}>({cart.total_ratings})</Text>
        </View>
      </View>
      
      {cart.distance !== undefined && (
        <Text style={styles.distance}>
          📍 {(cart.distance / 1000).toFixed(1)} km away
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  openBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  openText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  category: {
    fontSize: 14,
    color: '#FF6B35',
    fontWeight: '600',
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  ratingCount: {
    fontSize: 12,
    color: '#999',
    marginLeft: 4,
  },
  distance: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
});
