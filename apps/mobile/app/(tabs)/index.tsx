import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Welcome to StudyOS</Text>
      <Text style={styles.subtitle}>Your daily overview across subjects, tasks, and focus.</Text>
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Daily Focus Goal</Text>
        <Text style={styles.cardValue}>90 / 120 min</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Pending Tasks</Text>
        <Text style={styles.cardValue}>3 assignments</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 12, backgroundColor: '#F8FAFC', flexGrow: 1 },
  heading: { fontSize: 22, fontWeight: '700', color: '#0F172A' },
  subtitle: { fontSize: 14, color: '#64748B', marginBottom: 8 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  cardLabel: { fontSize: 12, color: '#64748B', fontWeight: '500' },
  cardValue: { fontSize: 20, fontWeight: '600', color: '#0F172A', marginTop: 4 },
});
