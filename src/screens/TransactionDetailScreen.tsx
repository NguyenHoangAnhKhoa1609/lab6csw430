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
        Alert.alert('Lỗi', 'Không thể tải chi tiết giao dịch');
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
    return `${day}/${month}/${year} ${hours}:${minutes}`;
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
          <Text style={styles.headerTitle}>Transaction Detail</Text>
        </View>
        <View style={styles.center}>
          <Text style={styles.errorText}>Không tìm thấy thông tin giao dịch</Text>
        </View>
      </SafeAreaView>
    );
  }

  const isCancelled = transaction.status === 'cancelled';
  const creatorName = typeof transaction.createdBy === 'object' && transaction.createdBy ? transaction.createdBy.name : 'N/A';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon source="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Transaction Detail</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Section 1: General Info */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Thông tin chung</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Mã giao dịch:</Text>
            <Text style={styles.rowValueBold}>{transaction.id || transaction._id}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Thời gian:</Text>
            <Text style={styles.rowValue}>{formatDate(transaction.createdAt)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Trạng thái:</Text>
            <Text style={[styles.statusTag, isCancelled ? styles.cancelledTag : styles.activeTag]}>
              {isCancelled ? 'Đã hủy' : 'Hoàn thành'}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Người tạo:</Text>
            <Text style={styles.rowValue}>{creatorName}</Text>
          </View>
        </View>

        {/* Section 2: Customer Info */}
        {transaction.customer && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Thông tin khách hàng</Text>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Tên khách hàng:</Text>
              <Text style={styles.rowValueBold}>{transaction.customer.name}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Số điện thoại:</Text>
              <Text style={styles.rowValue}>{transaction.customer.phone}</Text>
            </View>
          </View>
        )}

        {/* Section 3: Services */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Danh sách dịch vụ</Text>
          {transaction.services && transaction.services.length > 0 ? (
            transaction.services.map((srv, index) => (
              <View key={srv._id || index} style={styles.serviceRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.serviceName}>{srv.name}</Text>
                  <Text style={styles.serviceSub}>
                    {srv.price.toLocaleString('vi-VN')} ₫ x {srv.quantity || 1}
                  </Text>
                </View>
                <Text style={styles.serviceTotal}>
                  {((srv.price || 0) * (srv.quantity || 1)).toLocaleString('vi-VN')} ₫
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>Không có dịch vụ</Text>
          )}
        </View>

        {/* Section 4: Total Payment */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Thanh toán</Text>
          {transaction.priceBeforePromotion !== undefined && (
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Giá trước giảm:</Text>
              <Text style={styles.rowValue}>
                {transaction.priceBeforePromotion.toLocaleString('vi-VN')} ₫
              </Text>
            </View>
          )}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tổng tiền thanh toán:</Text>
            <Text style={styles.totalPrice}>
              {(transaction.price || 0).toLocaleString('vi-VN')} ₫
            </Text>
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
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ef5350',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#ffebee',
    paddingBottom: 6,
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
  statusTag: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  activeTag: {
    backgroundColor: '#e8f5e9',
    color: '#4caf50',
  },
  cancelledTag: {
    backgroundColor: '#ffebee',
    color: '#e53935',
  },
  serviceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f9f9f9',
  },
  serviceName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  serviceSub: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  serviceTotal: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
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
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
  },
  totalPrice: {
    fontSize: 18,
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
