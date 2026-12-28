import { StyleSheet, Text, View } from 'react-native';

export default function TasksScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tasks & Assignments</Text>
      <Text style={styles.body}>Track homework, priorities, and upcoming due dates.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#F8FAFC' },
  title: { fontSize: 20, fontWeight: '600', color: '#0F172A' },
  body: { fontSize: 14, color: '#64748B', marginTop: 8 },
});
