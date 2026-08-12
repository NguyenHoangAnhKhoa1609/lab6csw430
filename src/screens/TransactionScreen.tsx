import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Icon } from 'react-native-paper';
import { getTransactionsApi } from '../services/api';
import { Transaction, RootStackParamList } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const TransactionScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const fetchTransactions = async () => {
    try {
      const data = await getTransactionsApi();
      setTransactions(data);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchTransactions();
    }, [])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchTransactions();
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  const renderTransactionItem = ({ item }: { item: Transaction }) => {
    const customerName = item.customer ? item.customer.name : 'Khách hàng';
    const isCancelled = item.status === 'cancelled';

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('TransactionDetail', { id: item._id })}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.transactionId}>
            {item.id || item._id.substring(0, 10)} - {formatDate(item.createdAt)}
          </Text>
          <View style={[styles.statusBadge, isCancelled ? styles.cancelledBadge : styles.activeBadge]}>
            <Text style={[styles.statusText, isCancelled ? styles.cancelledText : styles.activeText]}>
              {isCancelled ? 'Đã hủy' : 'Hoàn thành'}
            </Text>
          </View>
        </View>

        <Text style={styles.customerText}>Khách hàng: {customerName}</Text>

        {item.services && item.services.length > 0 && (
          <View style={styles.servicesContainer}>
            {item.services.map((srv, index) => (
              <Text key={srv._id || index} style={styles.serviceItem}>
                - {srv.name} {srv.quantity > 1 ? `(x${srv.quantity})` : ''}
              </Text>
            ))}
          </View>
        )}

        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Tổng tiền:</Text>
          <Text style={styles.priceValue}>
            {(item.price || 0).toLocaleString('vi-VN')} ₫
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Transaction</Text>
      </View>

      {loading ? (
        <View style={styles.loadingCenter}>
          <ActivityIndicator size="large" color="#ef5350" />
        </View>
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={(item) => item._id}
          renderItem={renderTransactionItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#ef5350']} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon source="cash-multiple" size={50} color="#ccc" />
              <Text style={styles.emptyText}>Chưa có giao dịch nào</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#ef5350',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  loadingCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  transactionId: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  activeBadge: {
    backgroundColor: '#e8f5e9',
  },
  cancelledBadge: {
    backgroundColor: '#ffebee',
  },
  statusText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  activeText: {
    color: '#4caf50',
  },
  cancelledText: {
    color: '#e53935',
  },
  customerText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 6,
    fontWeight: '500',
  },
  servicesContainer: {
    marginVertical: 4,
    paddingLeft: 4,
  },
  serviceItem: {
    fontSize: 13,
    color: '#666',
    marginVertical: 1,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 8,
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: 'bold',
  },
  priceValue: {
    fontSize: 16,
    color: '#ef5350',
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    marginTop: 10,
    color: '#888',
    fontSize: 15,
  },
});
