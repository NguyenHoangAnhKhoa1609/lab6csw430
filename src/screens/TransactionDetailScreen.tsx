import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Icon } from 'react-native-paper';
import { getTransactionByIdApi } from '../services/api';
import { Transaction, RootStackParamList } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type DetailRouteProp = RouteProp<RootStackParamList, 'TransactionDetail'>;

export const TransactionDetailScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<DetailRouteProp>();
  const { id } = route.params;

  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const data = await getTransactionByIdApi(id);
        setTransaction(data);
      } catch (error) {
        console.error('Failed to fetch transaction detail:', error);
        Alert.alert('Error', 'Could not load transaction details');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
  };

  const formatPrice = (amount: number = 0) => {
    return amount.toLocaleString('de-DE') + ' đ';
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ef5350" />
      </SafeAreaView>
    );
  }

  if (!transaction) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Icon source="arrow-left" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Transaction detail</Text>
        </View>
        <View style={styles.center}>
          <Text style={styles.errorText}>Transaction not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const customerName = transaction.customer ? transaction.customer.name : '';
  const customerPhone = transaction.customer ? transaction.customer.phone : '';
  const customerInfo = customerPhone ? `${customerName} - ${customerPhone}` : customerName;
  const code = transaction.id || transaction._id;

  // Calculate totals
  const servicesList = transaction.services || [];
  const servicesTotal = servicesList.reduce(
    (sum, srv) => sum + (srv.price || 0) * (srv.quantity || 1),
    0
  );
  
  const priceBeforeDiscount = transaction.priceBeforePromotion !== undefined && transaction.priceBeforePromotion > 0 
    ? transaction.priceBeforePromotion 
    : servicesTotal;
  const finalPrice = transaction.price || 0;
  const discountAmount = priceBeforeDiscount > finalPrice ? priceBeforeDiscount - finalPrice : 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon source="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Transaction detail</Text>
        <TouchableOpacity style={styles.moreButton}>
          <Icon source="dots-vertical" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Section 1: General information */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>General information</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Transaction code</Text>
            <Text style={styles.rowValueBold}>{code}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Customer</Text>
            <Text style={styles.rowValueBold}>{customerInfo}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Creation time</Text>
            <Text style={styles.rowValue}>{formatDate(transaction.createdAt)}</Text>
          </View>
        </View>

        {/* Section 2: Services list */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Services list</Text>
          {servicesList.length > 0 ? (
            servicesList.map((srv, index) => {
              const qty = srv.quantity || 1;
              const totalSrvPrice = (srv.price || 0) * qty;
              return (
                <View key={srv._id || index} style={styles.serviceRow}>
                  <Text style={styles.serviceName} numberOfLines={2}>
                    {srv.name}
                  </Text>
                  <Text style={styles.serviceQty}>x{qty}</Text>
                  <Text style={styles.servicePrice}>{formatPrice(totalSrvPrice)}</Text>
                </View>
              );
            })
          ) : (
            <Text style={styles.emptyText}>No services</Text>
          )}

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatPrice(servicesTotal)}</Text>
          </View>
        </View>

        {/* Section 3: Cost */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Cost</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Amount of money</Text>
            <Text style={styles.rowValueBold}>{formatPrice(priceBeforeDiscount)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Discount</Text>
            <Text style={styles.rowValueBold}>
              {discountAmount > 0 ? `-${formatPrice(discountAmount)}` : '-0 đ'}
            </Text>
          </View>
          <View style={[styles.row, { marginTop: 12 }]}>
            <Text style={styles.totalPaymentLabel}>Total payment</Text>
            <Text style={styles.totalPaymentValue}>{formatPrice(finalPrice)}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  header: {
    backgroundColor: '#ef5350',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  moreButton: {
    padding: 4,
  },
  scrollContent: {
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    marginBottom: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    borderWidth: 1,
    borderColor: '#eee',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#ef5350',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 6,
  },
  rowLabel: {
    fontSize: 14,
    color: '#666',
  },
  rowValue: {
    fontSize: 14,
    color: '#333',
  },
  rowValueBold: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  serviceName: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    paddingRight: 8,
  },
  serviceQty: {
    fontSize: 14,
    color: '#888',
    width: 35,
    textAlign: 'center',
  },
  servicePrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'right',
    minWidth: 90,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  totalValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  totalPaymentLabel: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
  },
  totalPaymentValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ef5350',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#888',
  },
  emptyText: {
    color: '#888',
    fontSize: 14,
  },
});

