import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  FlatList,
} from 'react-native';
import { cartApi, menuApi, ratingApi, favoritesApi } from '../../api';
import { Cart, MenuItem, Rating } from '../../types';
import { Loading } from '../../components/Loading';

export const CartDetailScreen: React.FC<{ route: any; navigation: any }> = ({
  route,
  navigation,
}) => {
  const { cartId } = route.params;
  const [cart, setCart] = useState<Cart | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [showRatingForm, setShowRatingForm] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  useEffect(() => {
    loadCartDetails();
  }, []);

  const loadCartDetails = async () => {
    try {
      const [cartData, menuData, ratingsData] = await Promise.all([
        cartApi.getCartById(cartId),
        cartApi.getMenu(cartId),
        ratingApi.getRatings(cartId),
      ]);

      setCart(cartData);
      setMenu(menuData);
      setRatings(ratingsData);

      // Check if favorited
      try {
        const favoriteStatus = await favoritesApi.checkFavorite(cartId);
        setIsFavorite(favoriteStatus);
      } catch (error) {
        // User might not be a consumer, ignore
      }
    } catch (error) {
      console.error('Error loading cart:', error);
      Alert.alert('Error', 'Failed to load cart details');
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async () => {
    try {
      if (isFavorite) {
        await favoritesApi.removeFavorite(cartId);
        setIsFavorite(false);
        Alert.alert('Success', 'Removed from favorites');
      } else {
        await favoritesApi.addFavorite(cartId);
        setIsFavorite(true);
        Alert.alert('Success', 'Added to favorites');
      }
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.error || 'Failed to update favorites');
    }
  };

  const submitRating = async () => {
    if (!reviewText.trim() && newRating === 0) {
      Alert.alert('Error', 'Please provide a rating');
      return;
    }

    try {
      await ratingApi.createRating(cartId, {
        rating: newRating,
        review_text: reviewText.trim() || undefined,
      });
      
      setShowRatingForm(false);
      setReviewText('');
      Alert.alert('Success', 'Rating submitted successfully');
      
      // Reload ratings
      const updatedRatings = await ratingApi.getRatings(cartId);
      setRatings(updatedRatings);
      
      // Reload cart to update average rating
      const updatedCart = await cartApi.getCartById(cartId);
      setCart(updatedCart);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.error || 'Failed to submit rating');
    }
  };

  if (loading) {
    return <Loading message="Loading cart details..." />;
  }

  if (!cart) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Cart not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.cartName}>{cart.name}</Text>
          {cart.is_open && (
            <View style={styles.openBadge}>
              <Text style={styles.openText}>OPEN NOW</Text>
            </View>
          )}
        </View>
        
        {cart.description && (
          <Text style={styles.description}>{cart.description}</Text>
        )}

        <View style={styles.infoRow}>
          <Text style={styles.category}>
            {cart.food_category.replace(/_/g, ' ').toUpperCase()}
          </Text>
          <Text style={styles.rating}>
            ⭐ {cart.average_rating.toFixed(1)} ({cart.total_ratings} ratings)
          </Text>
        </View>

        {cart.distance !== undefined && (
          <Text style={styles.distance}>
            📍 {(cart.distance / 1000).toFixed(1)} km away
          </Text>
        )}

        <TouchableOpacity style={styles.favoriteButton} onPress={toggleFavorite}>
          <Text style={styles.favoriteButtonText}>
            {isFavorite ? '❤️ Remove from Favorites' : '🤍 Add to Favorites'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Menu */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Menu</Text>
        {menu.length === 0 ? (
          <Text style={styles.emptyText}>No menu items available</Text>
        ) : (
          menu.map((item) => (
            <View key={item.id} style={styles.menuItem}>
              <View style={styles.menuItemHeader}>
                <Text style={styles.menuItemName}>{item.name}</Text>
                <Text style={styles.menuItemPrice}>₹{item.price}</Text>
              </View>
              {item.description && (
                <Text style={styles.menuItemDescription}>{item.description}</Text>
              )}
              {!item.is_available && (
                <Text style={styles.soldOut}>SOLD OUT</Text>
              )}
            </View>
          ))
        )}
      </View>

      {/* Rating Form */}
      {!showRatingForm ? (
        <TouchableOpacity
          style={styles.rateButton}
          onPress={() => setShowRatingForm(true)}
        >
          <Text style={styles.rateButtonText}>Rate This Cart</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.ratingForm}>
          <Text style={styles.sectionTitle}>Rate This Cart</Text>
          
          <View style={styles.starsContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                onPress={() => setNewRating(star)}
                style={styles.star}
              >
                <Text style={styles.starText}>
                  {star <= newRating ? '⭐' : '☆'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            style={styles.reviewInput}
            placeholder="Write a review (optional)"
            value={reviewText}
            onChangeText={setReviewText}
            multiline
            numberOfLines={4}
          />

          <View style={styles.ratingFormButtons}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => setShowRatingForm(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.submitButton]}
              onPress={submitRating}
            >
              <Text style={styles.submitButtonText}>Submit</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Ratings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Reviews ({ratings.length})</Text>
        {ratings.length === 0 ? (
          <Text style={styles.emptyText}>No reviews yet</Text>
        ) : (
          ratings.map((rating) => (
            <View key={rating.id} style={styles.ratingCard}>
              <View style={styles.ratingHeader}>
                <Text style={styles.ratingUser}>{rating.user_name || 'Anonymous'}</Text>
                <Text style={styles.ratingStars}>{'⭐'.repeat(rating.rating)}</Text>
              </View>
              {rating.review_text && (
                <Text style={styles.reviewText}>{rating.review_text}</Text>
              )}
              <Text style={styles.ratingDate}>
                {new Date(rating.created_at).toLocaleDateString()}
              </Text>
            </View>
          ))
        )}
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
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cartName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  openBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  openText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  description: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  category: {
    fontSize: 14,
    color: '#FF6B35',
    fontWeight: 'bold',
  },
  rating: {
    fontSize: 14,
    color: '#333',
  },
  distance: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  favoriteButton: {
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  favoriteButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  menuItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  menuItemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  menuItemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  menuItemDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  soldOut: {
    fontSize: 12,
    color: '#f44336',
    fontWeight: 'bold',
    marginTop: 4,
  },
  rateButton: {
    backgroundColor: '#FF6B35',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  rateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  ratingForm: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
  },
  star: {
    padding: 8,
  },
  starText: {
    fontSize: 32,
  },
  reviewInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  ratingFormButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: '#FF6B35',
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  ratingCard: {
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  ratingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  ratingUser: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  ratingStars: {
    fontSize: 14,
  },
  reviewText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  ratingDate: {
    fontSize: 12,
    color: '#999',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  errorText: {
    fontSize: 18,
    color: '#666',
  },
});
