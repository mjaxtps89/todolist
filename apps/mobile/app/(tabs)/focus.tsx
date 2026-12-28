import { StyleSheet, Text, View } from 'react-native';

export default function FocusScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Focus Room</Text>
      <Text style={styles.timer}>25:00</Text>
      <Text style={styles.body}>Pomodoro timer synced to your StudyOS study sessions.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#F8FAFC', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '600', color: '#0F172A' },
  timer: { fontSize: 56, fontWeight: '700', color: '#3B82F6', marginVertical: 16 },
  body: { fontSize: 14, color: '#64748B', textAlign: 'center' },
});
