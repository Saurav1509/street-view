import React, { useState } from 'react';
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
import { FoodCategory } from '../../types';

export const CreateCartScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<FoodCategory>('street_snacks');
  const [approvalCode, setApprovalCode] = useState('');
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

  const handleCreateCart = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a cart name');
      return;
    }

    setLoading(true);
    try {
      await cartApi.createCart({
        name: name.trim(),
        description: description.trim() || undefined,
        food_category: category,
        approval_code: approvalCode.trim() || undefined,
      });

      Alert.alert(
        'Success',
        approvalCode.trim() 
          ? 'Your cart has been created and approved! You can start adding menu items and opening your cart.'
          : 'Your cart has been created successfully! It will be available after admin approval.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create cart');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Create Your Cart</Text>
        <Text style={styles.subtitle}>
          Tell customers about your street food business
        </Text>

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
            <Text style={styles.hint}>This is what customers will see</Text>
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
            <Text style={styles.hint}>
              {description.length}/500 characters
            </Text>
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
            <Text style={styles.hint}>Choose the category that best fits your food</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Approval Code (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter approval code if you have one"
              value={approvalCode}
              onChangeText={setApprovalCode}
              autoCapitalize="characters"
              maxLength={20}
              editable={!loading}
            />
            <Text style={styles.hint}>
              Have a code? Your cart will be approved instantly!
            </Text>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>📝 What happens next?</Text>
            <Text style={styles.infoText}>
              1. Your cart will be submitted for admin approval{'\n'}
              2. You'll be notified once approved{'\n'}
              3. After approval, you can add menu items and start accepting customers
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleCreateCart}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Creating Cart...' : 'Create Cart'}
            </Text>
          </TouchableOpacity>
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
  infoBox: {
    backgroundColor: '#E3F2FD',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
    marginTop: 8,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#1565C0',
    lineHeight: 22,
  },
  button: {
    backgroundColor: '#FF6B35',
    padding: 18,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
