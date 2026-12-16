import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  TextInput,
  Share,
  Clipboard,
} from 'react-native';
import { adminApi } from '../../api';
import { Loading } from '../../components/Loading';

interface ApprovalCode {
  id: string;
  code: string;
  is_used: boolean;
  used_by?: string;
  created_by: string;
  created_at: string;
  used_at?: string;
}

export const ApprovalCodesScreen: React.FC = () => {
  const [codes, setCodes] = useState<ApprovalCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [count, setCount] = useState('1');

  useEffect(() => {
    loadApprovalCodes();
  }, []);

  const loadApprovalCodes = async () => {
    try {
      const data = await adminApi.getApprovalCodes();
      setCodes(data);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load approval codes');
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadApprovalCodes();
  };

  const handleGenerateCodes = async () => {
    const numCodes = parseInt(count);
    if (isNaN(numCodes) || numCodes < 1 || numCodes > 100) {
      Alert.alert('Invalid Input', 'Please enter a number between 1 and 100');
      return;
    }

    setGenerating(true);
    try {
      await adminApi.generateApprovalCodes(numCodes);
      Alert.alert('Success', `Generated ${numCodes} approval code${numCodes > 1 ? 's' : ''}`);
      setCount('1');
      loadApprovalCodes();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to generate codes');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopyCode = (code: string) => {
    Clipboard.setString(code);
    Alert.alert('Copied', 'Code copied to clipboard');
  };

  const handleShareCode = async (code: string) => {
    try {
      await Share.share({
        message: `Here's your Street View cart owner approval code: ${code}\n\nUse this code when registering to skip the manual approval process.`,
      });
    } catch (error) {
      console.error('Failed to share code:', error);
    }
  };

  const unusedCodes = codes.filter(c => !c.is_used);
  const usedCodes = codes.filter(c => c.is_used);

  if (loading) {
    return <Loading />;
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.content}>
          {/* Generate New Codes Section */}
          <View style={styles.generateSection}>
            <Text style={styles.sectionTitle}>Generate New Codes</Text>
            <Text style={styles.sectionSubtitle}>
              Create approval codes for cart owners to skip manual approval
            </Text>

            <View style={styles.generateForm}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Number of codes (1-100):</Text>
                <TextInput
                  style={styles.input}
                  value={count}
                  onChangeText={setCount}
                  keyboardType="number-pad"
                  maxLength={3}
                  editable={!generating}
                />
              </View>

              <TouchableOpacity
                style={[styles.generateButton, generating && styles.buttonDisabled]}
                onPress={handleGenerateCodes}
                disabled={generating}
              >
                <Text style={styles.generateButtonText}>
                  {generating ? 'Generating...' : 'Generate Codes'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Stats Section */}
          <View style={styles.statsSection}>
            <View style={[styles.statCard, styles.statCardUnused]}>
              <Text style={styles.statNumber}>{unusedCodes.length}</Text>
              <Text style={styles.statLabel}>Unused</Text>
            </View>
            <View style={[styles.statCard, styles.statCardUsed]}>
              <Text style={styles.statNumber}>{usedCodes.length}</Text>
              <Text style={styles.statLabel}>Used</Text>
            </View>
          </View>

          {/* Unused Codes Section */}
          {unusedCodes.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Available Codes</Text>
              {unusedCodes.map((code) => (
                <View key={code.id} style={styles.codeCard}>
                  <View style={styles.codeHeader}>
                    <Text style={styles.code}>{code.code}</Text>
                    <View style={styles.statusBadge}>
                      <Text style={styles.statusText}>Available</Text>
                    </View>
                  </View>

                  <Text style={styles.codeDate}>
                    Created: {new Date(code.created_at).toLocaleString()}
                  </Text>

                  <View style={styles.codeActions}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleCopyCode(code.code)}
                    >
                      <Text style={styles.actionButtonText}>📋 Copy</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleShareCode(code.code)}
                    >
                      <Text style={styles.actionButtonText}>📤 Share</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Used Codes Section */}
          {usedCodes.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Used Codes</Text>
              {usedCodes.map((code) => (
                <View key={code.id} style={[styles.codeCard, styles.codeCardUsed]}>
                  <View style={styles.codeHeader}>
                    <Text style={[styles.code, styles.codeUsed]}>{code.code}</Text>
                    <View style={[styles.statusBadge, styles.statusBadgeUsed]}>
                      <Text style={styles.statusTextUsed}>Used</Text>
                    </View>
                  </View>

                  <Text style={styles.codeDate}>
                    Created: {new Date(code.created_at).toLocaleDateString()}
                  </Text>
                  {code.used_at && (
                    <Text style={styles.codeDate}>
                      Used: {new Date(code.used_at).toLocaleDateString()}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          )}

          {codes.length === 0 && (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🎟️</Text>
              <Text style={styles.emptyTitle}>No Approval Codes Yet</Text>
              <Text style={styles.emptyText}>
                Generate codes above to allow cart owners to register instantly
              </Text>
            </View>
          )}
        </View>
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
  generateSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    lineHeight: 20,
  },
  generateForm: {
    gap: 16,
  },
  inputContainer: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  generateButton: {
    backgroundColor: '#FF6B35',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  generateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  statsSection: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  statCardUnused: {
    backgroundColor: '#4CAF50',
  },
  statCardUsed: {
    backgroundColor: '#9E9E9E',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  statLabel: {
    fontSize: 14,
    color: '#fff',
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  codeCard: {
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
  codeCardUsed: {
    opacity: 0.7,
  },
  codeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  code: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    fontFamily: 'monospace',
  },
  codeUsed: {
    color: '#999',
    textDecorationLine: 'line-through',
  },
  statusBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeUsed: {
    backgroundColor: '#F5F5F5',
  },
  statusText: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600',
  },
  statusTextUsed: {
    fontSize: 12,
    color: '#999',
    fontWeight: '600',
  },
  codeDate: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  codeActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
    marginTop: 40,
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
});
