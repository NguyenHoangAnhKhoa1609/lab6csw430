import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Icon, FAB } from 'react-native-paper';
import { getCustomersApi } from '../services/api';
import { Customer, RootStackParamList } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const CustomerScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const fetchCustomers = async () => {
    try {
      const data = await getCustomersApi();
      setCustomers(data);
    } catch (error) {
      console.error('Failed to fetch customers:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchCustomers();
    }, [])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchCustomers();
  };

  const formatPrice = (amount: number = 0) => {
    return amount.toLocaleString('de-DE') + ' đ';
  };

  const renderCustomerItem = ({ item }: { item: Customer }) => {
    const isMember = item.loyalty && item.loyalty.toLowerCase() === 'member';
    const loyaltyText = isMember ? 'Member' : 'Guest';
    const totalSpent = item.totalSpent || 0;

    return (
      <View style={styles.card}>
        <View style={styles.cardLeft}>
          <Text style={styles.customerName}>
            Customer: <Text style={styles.nameValue}>{item.name}</Text>
          </Text>
          <Text style={styles.infoText}>
            Phone: <Text style={styles.infoValue}>{item.phone}</Text>
          </Text>
          <Text style={styles.infoText}>
            Total money:{' '}
            <Text style={styles.priceValue}>{formatPrice(totalSpent)}</Text>
          </Text>
        </View>

        <View style={styles.cardRight}>
          <Icon source="crown" size={24} color="#ef5350" />
          <Text style={styles.loyaltyText}>{loyaltyText}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Customer</Text>
      </View>

      {loading ? (
        <View style={styles.loadingCenter}>
          <ActivityIndicator size="large" color="#ef5350" />
        </View>
      ) : (
        <FlatList
          data={customers}
          keyExtractor={(item) => item._id}
          renderItem={renderCustomerItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#ef5350']} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon source="account-group-outline" size={50} color="#ccc" />
              <Text style={styles.emptyText}>Chưa có khách hàng nào</Text>
            </View>
          }
        />
      )}

      <FAB
        icon="plus"
        style={styles.fab}
        color="#fff"
        onPress={() => navigation.navigate('AddCustomer')}
      />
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
    paddingBottom: 80,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    borderWidth: 1,
    borderColor: '#eee',
  },
  cardLeft: {
    flex: 1,
    paddingRight: 10,
  },
  customerName: {
    fontSize: 15,
    color: '#666',
    marginBottom: 4,
  },
  nameValue: {
    fontWeight: 'bold',
    color: '#333',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  infoValue: {
    color: '#333',
  },
  priceValue: {
    color: '#ef5350',
    fontWeight: 'bold',
  },
  cardRight: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 60,
  },
  loyaltyText: {
    color: '#ef5350',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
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
  fab: {
    position: 'absolute',
    margin: 16,
    right: 10,
    bottom: 10,
    backgroundColor: '#ef5350',
    borderRadius: 28,
  },
});

