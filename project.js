import React, { useState, useContext, createContext } from 'react';
import { View, Text, TextInput, Button, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// Context Setup
const FinanceContext = createContext();

const FinanceProvider = ({ children }) => {
  const [expenseList, setExpenseList] = useState([]);
  const [categoryList, setCategoryList] = useState([
    { label: 'Groceries', color: '#4CAF50' },
    { label: 'Bills', color: '#FF9800' },
  ]);
  const [currencySymbol, setCurrencySymbol] = useState('₹');
  const [summaryPeriod, setSummaryPeriod] = useState('This Month');

  const addNewExpense = (data) => setExpenseList([...expenseList, data]);
  const addNewCategory = (data) => setCategoryList([...categoryList, data]);
  const deleteCategory = (label) =>
    setCategoryList(categoryList.filter((item) => item.label !== label));

  return (
    <FinanceContext.Provider value={{
      expenseList, categoryList, addNewExpense, addNewCategory, deleteCategory,
      currencySymbol, setCurrencySymbol, summaryPeriod, setSummaryPeriod
    }}>
      {children}
    </FinanceContext.Provider>
  );
};

// Dashboard Screen
const Dashboard = () => {
  const { expenseList, currencySymbol, summaryPeriod } = useContext(FinanceContext);
  const todayStr = new Date().toDateString();
  const currentMonth = new Date().getMonth();

  const filteredExpenses = expenseList.filter((item) => {
    const itemDate = new Date(item.date);
    if (summaryPeriod === 'Today') return itemDate.toDateString() === todayStr;
    if (summaryPeriod === 'This Month') return itemDate.getMonth() === currentMonth;
    return true;
  });

  const summary = {};
  filteredExpenses.forEach((item) => {
    summary[item.category] = (summary[item.category] || 0) + item.amount;
  });

  return (
    <View style={styles.screen}>
      <Text style={styles.heading}>Expense Summary ({summaryPeriod})</Text>
      {Object.entries(summary).map(([cat, amt]) => (
        <Text key={cat}>{cat}: {currencySymbol}{amt.toFixed(2)}</Text>
      ))}
    </View>
  );
};

// Add Expense Screen
const AddExpense = () => {
  const { addNewExpense, categoryList } = useContext(FinanceContext);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(categoryList[0]?.label || '');
  const [note, setNote] = useState('');

  const handleSubmit = () => {
    const newEntry = {
      title,
      amount: parseFloat(amount),
      category,
      note,
      date: new Date()
    };
    addNewExpense(newEntry);
    setTitle('');
    setAmount('');
    setNote('');
  };

  return (
    <View style={styles.screen}>
      <TextInput style={styles.input} placeholder="Expense Title" value={title} onChangeText={setTitle} />
      <TextInput style={styles.input} placeholder="Amount" value={amount} onChangeText={setAmount} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Category" value={category} onChangeText={setCategory} />
      <TextInput style={styles.input} placeholder="Note (optional)" value={note} onChangeText={setNote} />
      <Button title="Save Expense" onPress={handleSubmit} />
    </View>
  );
};

// Settings Screen
const Settings = () => {
  const { currencySymbol, setCurrencySymbol, summaryPeriod, setSummaryPeriod } = useContext(FinanceContext);

  return (
    <View style={styles.screen}>
      <Text style={styles.heading}>App Settings</Text>
      <TextInput style={styles.input} placeholder="Currency Symbol" value={currencySymbol} onChangeText={setCurrencySymbol} />
      <TextInput style={styles.input} placeholder="Summary Period (Today / This Month)" value={summaryPeriod} onChangeText={setSummaryPeriod} />
    </View>
  );
};

// Category Management Screen
const CategoryManager = () => {
  const { categoryList, addNewCategory, deleteCategory } = useContext(FinanceContext);
  const [newLabel, setNewLabel] = useState('');
  const [colorCode, setColorCode] = useState('#000');

  return (
    <View style={styles.screen}>
      <Text style={styles.heading}>Manage Categories</Text>
      <FlatList
        data={categoryList}
        keyExtractor={(item) => item.label}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={{ color: item.color }}>{item.label}</Text>
            <Button title="Delete" onPress={() => deleteCategory(item.label)} />
          </View>
        )}
      />
      <TextInput style={styles.input} placeholder="New Category" value={newLabel} onChangeText={setNewLabel} />
      <TextInput style={styles.input} placeholder="Color Code" value={colorCode} onChangeText={setColorCode} />
      <Button title="Add Category" onPress={() => {
        addNewCategory({ label: newLabel, color: colorCode });
        setNewLabel('');
        setColorCode('#000');
      }} />
    </View>
  );
};

// Navigation Setup
const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <FinanceProvider>
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Dashboard" component={Dashboard} />
          <Tab.Screen name="Add Expense" component={AddExpense} />
          <Tab.Screen name="Settings" component={Settings} />
          <Tab.Screen name="Categories" component={CategoryManager} />
        </Tab.Navigator>
      </NavigationContainer>
    </FinanceProvider>
  );
}

// Styles
const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20 },
  input: { borderWidth: 1, marginVertical: 8, padding: 10 },
  heading: { fontSize: 18, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 5 }
});