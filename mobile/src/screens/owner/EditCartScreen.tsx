import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { cartApi } from '../../api';
import { FoodCategory, Cart } from '../../types';
import { Loading } from '../../components/Loading';

export const EditCartScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const { cart: initialCart } = route.params;
  const [name, setName] = useState(initialCart?.name || '');
  const [description, setDescription] = useState(initialCart?.description || '');
  const [category, setCategory] = useState<FoodCategory>(
    initialCart?.food_category || 'street_snacks'
  );
  const [loading, setLoading] = useState(false);

  const foodCategories: { label: string; value: FoodCategory }[] = [
    { label: 'Indian Food', value: 'indian' },
    { label: 'Chinese Food', value: 'chinese' },
    { label: 'Fast Food', value: 'fast_food' },
    { label: 'Beverages', value: 'beverages' },
    { label: 'Desserts', value: 'desserts' },
    { label: 'Street Snacks', value: 'street_snacks' },
    { label: 'Healthy Food', value: 'healthy' },
    { label: 'Other', value: 'other' },
  ];

  const handleUpdateCart = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a cart name');
      return;
    }

    setLoading(true);
    try {
      await cartApi.updateCart(initialCart.id, {
        name: name.trim(),
        description: description.trim() || undefined,
        food_category: category,
      });

      Alert.alert('Success', 'Cart updated successfully', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update cart');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Edit Your Cart</Text>
        <Text style={styles.subtitle}>Update your cart information</Text>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Cart Name <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Ravi's Chaat Corner"
              value={name}
              onChangeText={setName}
              maxLength={100}
              editable={!loading}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Tell customers what makes your food special..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              maxLength={500}
              editable={!loading}
            />
            <Text style={styles.hint}>{description.length}/500 characters</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Food Category <Text style={styles.required}>*</Text>
            </Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={category}
                onValueChange={(value) => setCategory(value as FoodCategory)}
                enabled={!loading}
                style={styles.picker}
              >
                {foodCategories.map((cat) => (
                  <Picker.Item key={cat.value} label={cat.label} value={cat.value} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => navigation.goBack()}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.saveButton, loading && styles.buttonDisabled]}
              onPress={handleUpdateCart}
              disabled={loading}
            >
              <Text style={styles.saveButtonText}>
                {loading ? 'Saving...' : 'Save Changes'}
              </Text>
            </TouchableOpacity>
          </View>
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
  content: {
    padding: 20,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 32,
  },
  form: {
    gap: 24,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  required: {
    color: '#FF6B35',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
    padding: 18,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#FF6B35',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
});
