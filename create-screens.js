const fs = require('fs');
const path = require('path');

const indexContent = `import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface Transaction {
  id: number;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  date: string;
  description: string;
}

export default function HomeScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const router = useRouter();

  useEffect(() => {
    loadTransactions();
    const interval = setInterval(loadTransactions, 1000);
    return () => clearInterval(interval);
  }, []);

  const loadTransactions = async () => {
    try {
      const stored = await AsyncStorage.getItem('transactions');
      if (stored) {
        setTransactions(JSON.parse(stored));
      } else {
        const initial: Transaction[] = [
          { id: 1, type: 'income', amount: 3500, category: 'Salário', date: '2025-10-01', description: 'Salário mensal' },
          { id: 2, type: 'expense', amount: 150, category: 'Alimentação', date: '2025-10-05', description: 'Supermercado' },
          { id: 3, type: 'expense', amount: 80, category: 'Transporte', date: '2025-10-08', description: 'Combustível' },
          { id: 4, type: 'income', amount: 500, category: 'Freelance', date: '2025-10-15', description: 'Projeto web' },
          { id: 5, type: 'expense', amount: 200, category: 'Lazer', date: '2025-10-20', description: 'Cinema e jantar' },
        ];
        setTransactions(initial);
        await AsyncStorage.setItem('transactions', JSON.stringify(initial));
      }
    } catch (error) {
      console.error('Erro:', error);
    }
  };

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpense;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Saldo Total</Text>
        <Text style={styles.balanceAmount}>
          R$ {balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
        </Text>
        <View style={styles.balanceRow}>
          <View style={styles.balanceItem}>
            <Ionicons name="trending-up" size={16} color="#fff" />
            <Text style={styles.balanceItemLabel}>Receitas</Text>
            <Text style={styles.balanceItemAmount}>
              R$ {totalIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </Text>
          </View>
          <View style={styles.balanceItem}>
            <Ionicons name="trending-down" size={16} color="#fff" />
            <Text style={styles.balanceItemLabel}>Despesas</Text>
            <Text style={styles.balanceItemAmount}>
              R$ {totalExpense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Transações Recentes</Text>
          <TouchableOpacity onPress={() => router.push('/transactions')}>
            <Text style={styles.seeAllButton}>Ver todas</Text>
          </TouchableOpacity>
        </View>
        {transactions.slice(0, 5).map(transaction => (
          <View key={transaction.id} style={styles.transactionCard}>
            <View style={styles.transactionLeft}>
              <View style={[styles.transactionIcon, {
                backgroundColor: transaction.type === 'income' ? '#d1fae5' : '#fee2e2'
              }]}>
                <Ionicons 
                  name={transaction.type === 'income' ? 'trending-up' : 'trending-down'} 
                  size={20} 
                  color={transaction.type === 'income' ? '#10b981' : '#ef4444'} 
                />
              </View>
              <View>
                <Text style={styles.transactionCategory}>{transaction.category}</Text>
                <Text style={styles.transactionDescription}>{transaction.description}</Text>
              </View>
            </View>
            <View style={styles.transactionRight}>
              <Text style={[styles.transactionAmount, {
                color: transaction.type === 'income' ? '#10b981' : '#ef4444'
              }]}>
                {transaction.type === 'income' ? '+' : '-'} R$ {transaction.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </Text>
              <Text style={styles.transactionDate}>
                {new Date(transaction.date).toLocaleDateString('pt-BR')}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  balanceCard: {
    backgroundColor: '#4f46e5',
    margin: 20,
    marginTop: 10,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  balanceLabel: {
    color: '#fff',
    fontSize: 14,
    opacity: 0.9,
    marginBottom: 8,
  },
  balanceAmount: {
    color: '#fff',
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  balanceRow: {
    flexDirection: 'row',
    gap: 16,
  },
  balanceItem: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    padding: 12,
  },
  balanceItemLabel: {
    color: '#fff',
    fontSize: 12,
    opacity: 0.9,
    marginTop: 4,
  },
  balanceItemAmount: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
  },
  section: {
    padding: 20,
    paddingTop: 0,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  seeAllButton: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3b82f6',
  },
  transactionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  transactionCategory: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  transactionDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  transactionDate: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
});
`;

fs.writeFileSync(path.join(__dirname, 'app/(tabs)/index.tsx'), indexContent);
console.log('Created index.tsx');
console.log('Run this script with: node create-screens.js');
