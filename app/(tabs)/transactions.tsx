import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  TouchableWithoutFeedback,
  Keyboard
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';

interface Transaction {
  id: number;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  date: string;
  description: string;
}

export default function TransactionsScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newTransaction, setNewTransaction] = useState({
    type: 'expense',
    amount: '',
    category: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  const categories = {
    expense: ['Alimentação', 'Transporte', 'Lazer', 'Saúde', 'Moradia', 'Educação', 'Outros'],
    income: ['Salário', 'Freelance', 'Investimentos', 'Outros']
  };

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
          { id: 1, type: 'income', amount: 3500, category: 'Salário', date: '2025-09-30', description: 'Salário mensal' },
          { id: 2, type: 'expense', amount: 150, category: 'Alimentação', date: '2025-10-04', description: 'Supermercado' },
          { id: 3, type: 'expense', amount: 80, category: 'Transporte', date: '2025-10-07', description: 'Combustível' },
          { id: 4, type: 'income', amount: 500, category: 'Freelance', date: '2025-10-14', description: 'Projeto web' },
        ];
        setTransactions(initial);
        await AsyncStorage.setItem('transactions', JSON.stringify(initial));
      }
    } catch (error) {
      console.error('Erro:', error);
    }
  };

  const addTransaction = async () => {
    if (!newTransaction.amount || !newTransaction.category) {
      Toast.show({
        type: 'error',
        text1: 'Erro',
        text2: 'Preencha todos os campos obrigatórios',
        position: 'top',
        visibilityTime: 3000,
      });
      return;
    }

    const transaction: Transaction = {
      id: Date.now(),
      type: newTransaction.type as 'income' | 'expense',
      category: newTransaction.category,
      description: newTransaction.description,
      date: newTransaction.date,
      amount: parseFloat(newTransaction.amount)
    };

    const updated = [transaction, ...transactions];
    setTransactions(updated);
    await AsyncStorage.setItem('transactions', JSON.stringify(updated));
    
    Toast.show({
      type: 'success',
      text1: 'Sucesso! 🎉',
      text2: `${transaction.type === 'income' ? 'Receita' : 'Despesa'} de R$ ${transaction.amount.toFixed(2)} adicionada`,
      position: 'top',
      visibilityTime: 2000,
    });
    
    setNewTransaction({
      type: 'expense',
      amount: '',
      category: '',
      description: '',
      date: new Date().toISOString().split('T')[0]
    });
    setModalVisible(false);
  };

  const deleteTransaction = async (id: number) => {
    try {
      const updated = transactions.filter(t => t.id !== id);
      setTransactions(updated);
      await AsyncStorage.setItem('transactions', JSON.stringify(updated));
      
      Toast.show({
        type: 'success',
        text1: 'Transação excluída',
        text2: 'A transação foi removida com sucesso',
        position: 'top',
        visibilityTime: 2000,
      });
    } catch (error) {
      console.error('Erro ao excluir:', error);
      Toast.show({
        type: 'error',
        text1: 'Erro',
        text2: 'Não foi possível excluir a transação',
        position: 'top',
        visibilityTime: 3000,
      });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Transações</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="add-circle" size={24} color="#3b82f6" />
          <Text style={styles.addButtonText}>Nova</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.transactionsList}>
        {transactions.map(transaction => (
          <View key={transaction.id} style={styles.transactionCard}>
            <View style={styles.transactionLeft}>
              <View style={[
                styles.transactionIcon,
                { backgroundColor: transaction.type === 'income' ? '#d1fae5' : '#fee2e2' }
              ]}>
                <Ionicons 
                  name={transaction.type === 'income' ? 'trending-up' : 'trending-down'} 
                  size={24} 
                  color={transaction.type === 'income' ? '#10b981' : '#ef4444'} 
                />
              </View>
              <View style={styles.transactionInfo}>
                <Text style={styles.transactionCategory}>{transaction.category}</Text>
                <Text style={styles.transactionDescription}>{transaction.description}</Text>
                <View style={styles.transactionMeta}>
                  <Ionicons name="calendar-outline" size={12} color="#9ca3af" />
                  <Text style={styles.transactionDate}>
                    {new Date(transaction.date).toLocaleDateString('pt-BR')}
                  </Text>
                  <Ionicons name="pricetag-outline" size={12} color="#9ca3af" style={{marginLeft: 8}} />
                  <Text style={styles.transactionType}>
                    {transaction.type === 'income' ? 'Receita' : 'Despesa'}
                  </Text>
                </View>
              </View>
            </View>
            <View style={styles.transactionRight}>
              <Text style={[
                styles.transactionAmount,
                { color: transaction.type === 'income' ? '#10b981' : '#ef4444' }
              ]}>
                {transaction.type === 'income' ? '+' : '-'} R$ {transaction.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </Text>
              <TouchableOpacity 
                onPress={() => deleteTransaction(transaction.id)}
                style={styles.deleteButtonContainer}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="trash-outline" size={20} color="#ef4444" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Nova Transação</Text>

            <Text style={styles.inputLabel}>Tipo</Text>
            <View style={styles.typeSelector}>
              <TouchableOpacity
                style={[
                  styles.typeButton,
                  newTransaction.type === 'expense' && styles.typeButtonExpense
                ]}
                onPress={() => setNewTransaction({...newTransaction, type: 'expense', category: ''})}
              >
                <Text style={[
                  styles.typeButtonText,
                  newTransaction.type === 'expense' && styles.typeButtonTextActive
                ]}>
                  Despesa
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.typeButton,
                  newTransaction.type === 'income' && styles.typeButtonIncome
                ]}
                onPress={() => setNewTransaction({...newTransaction, type: 'income', category: ''})}
              >
                <Text style={[
                  styles.typeButtonText,
                  newTransaction.type === 'income' && styles.typeButtonTextActive
                ]}>
                  Receita
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Valor</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              keyboardType="numeric"
              returnKeyType="done"
              value={newTransaction.amount}
              onChangeText={(text) => setNewTransaction({...newTransaction, amount: text})}
              onSubmitEditing={() => Keyboard.dismiss()}
            />

            <Text style={styles.inputLabel}>Categoria</Text>
            <ScrollView horizontal style={styles.categoryScroll} showsHorizontalScrollIndicator={false}>
              {categories[newTransaction.type as 'income' | 'expense'].map((cat: string) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryButton,
                    newTransaction.category === cat && styles.categoryButtonActive
                  ]}
                  onPress={() => setNewTransaction({...newTransaction, category: cat})}
                >
                  <Text style={[
                    styles.categoryButtonText,
                    newTransaction.category === cat && styles.categoryButtonTextActive
                  ]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.inputLabel}>Descrição</Text>
            <TextInput
              style={styles.input}
              placeholder="Descrição da transação"
              returnKeyType="done"
              value={newTransaction.description}
              onChangeText={(text) => setNewTransaction({...newTransaction, description: text})}
              onSubmitEditing={() => Keyboard.dismiss()}
            />

            <Text style={styles.inputLabel}>Data</Text>
            <TextInput
              style={styles.input}
              placeholder="26/10/2025"
              value={newTransaction.date.split('-').reverse().join('/')}
              onChangeText={(text) => {
                const dateStr = text.split('/').reverse().join('-');
                setNewTransaction({...newTransaction, date: dateStr});
              }}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={addTransaction}
              >
                <Text style={styles.saveButtonText}>Adicionar</Text>
              </TouchableOpacity>
            </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
      <Toast />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3b82f6',
  },
  transactionsList: {
    flex: 1,
    padding: 20,
  },
  transactionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  transactionLeft: {
    flexDirection: 'row',
    flex: 1,
    gap: 12,
  },
  transactionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  transactionInfo: {
    flex: 1,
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
  transactionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  transactionDate: {
    fontSize: 12,
    color: '#9ca3af',
  },
  transactionType: {
    fontSize: 12,
    color: '#9ca3af',
  },
  transactionRight: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  deleteButtonContainer: {
    marginTop: 8,
    padding: 8,
    backgroundColor: '#fee2e2',
    borderRadius: 6,
  },
  deleteButton: {
    fontSize: 12,
    color: '#ef4444',
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#1f2937',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginTop: 12,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 10,
  },
  typeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  typeButtonExpense: {
    borderColor: '#ef4444',
    backgroundColor: '#fef2f2',
  },
  typeButtonIncome: {
    borderColor: '#10b981',
    backgroundColor: '#f0fdf4',
  },
  typeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  typeButtonTextActive: {
    color: '#1f2937',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  categoryScroll: {
    maxHeight: 50,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    marginRight: 8,
  },
  categoryButtonActive: {
    backgroundColor: '#3b82f6',
  },
  categoryButtonText: {
    fontSize: 14,
    color: '#6b7280',
  },
  categoryButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f3f4f6',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  saveButton: {
    backgroundColor: '#3b82f6',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});