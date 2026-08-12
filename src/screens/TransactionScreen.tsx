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
    const year = String(date.getFullYear()).slice(-2);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  const formatPrice = (amount: number = 0) => {
    return amount.toLocaleString('de-DE') + ' đ';
  };

  const renderTransactionItem = ({ item }: { item: Transaction }) => {
    const customerName = item.customer ? item.customer.name : '';
    const isCancelled = item.status === 'cancelled';
    const code = item.id || (item._id ? item._id.substring(0, 10) : '');

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('TransactionDetail', { id: item._id })}
        activeOpacity={0.7}
      >
        {/* Top Header Row */}
        <View style={styles.cardHeader}>
          <Text style={styles.transactionId} numberOfLines={1}>
            {code} - {formatDate(item.createdAt)}
            {isCancelled && <Text style={styles.cancelledText}> - Cancelled</Text>}
          </Text>
          <Text style={styles.totalPrice}>{formatPrice(item.price || 0)}</Text>
        </View>

        {/* Services List */}
        {item.services && item.services.length > 0 && (
          <View style={styles.servicesContainer}>
            {item.services.map((srv, index) => (
              <Text key={srv._id || index} style={styles.serviceItem} numberOfLines={1}>
                - {srv.name}
              </Text>
            ))}
          </View>
        )}

        {/* Customer Footer */}
        <Text style={styles.customerText}>
          Customer: <Text style={styles.customerName}>{customerName}</Text>
        </Text>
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
    borderWidth: 1,
    borderColor: '#eee',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  transactionId: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  cancelledText: {
    color: '#ef5350',
    fontWeight: 'bold',
  },
  totalPrice: {
    fontSize: 14,
    color: '#ef5350',
    fontWeight: 'bold',
  },
  servicesContainer: {
    marginVertical: 4,
  },
  serviceItem: {
    fontSize: 13,
    color: '#666',
    marginVertical: 2,
  },
  customerText: {
    fontSize: 13,
    color: '#888',
    marginTop: 8,
  },
  customerName: {
    color: '#555',
    fontWeight: '500',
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

