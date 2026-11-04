
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const router = useRouter();

  const [driveState, setDriveState] = useState('Stopped');
  const [operatingMode, setOperatingMode] = useState('Manual');

  const battery = 78;
  const lastSession = 'Not recorded';

  const startMowing = () => {
    setDriveState('Mowing');
    setOperatingMode('Automatic (demo)');
  };

  const stopMowing = () => {
    setDriveState('Stopped');
    setOperatingMode('Manual');
  };

  const returnToDock = () => {
    setDriveState('Returning to dock');
    setOperatingMode('Automatic (demo)');
  };

  const overviewRows = [
    { label: 'Operating mode', value: operatingMode },
    { label: 'Drive state', value: driveState },
    { label: 'Motor inverters', value: '4 configured (demo)' },
    { label: 'Last mowing session', value: lastSession },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>SmartMow</Text>
        <Text style={styles.subtitle}>
          Autonomous Lawn Mower Dashboard
        </Text>

        <View style={styles.demoBanner}>
          <Text style={styles.demoText}>
            SIMULATION MODE
          </Text>
        </View>

        {/* MOWER OVERVIEW */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Mower Overview</Text>

          {overviewRows.map((item, index) => (
            <View
              key={item.label}
              style={[
                styles.overviewRow,
                index === overviewRows.length - 1 &&
                  styles.lastRow,
              ]}
            >
              <Text style={styles.rowLabel}>{item.label}</Text>
              <Text style={styles.rowValue}>{item.value}</Text>
            </View>
          ))}
        </View>

        {/* BATTERY HEALTH */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Battery Health</Text>

          <Text style={styles.batteryValue}>{battery}%</Text>

          <View style={styles.batteryTrack}>
            <View
              style={[
                styles.batteryFill,
                { width: `${battery}%` },
              ]}
            />
          </View>

          <Text style={styles.note}>
            Battery reading is simulated
          </Text>
        </View>

        {/* MOWER CONTROLS */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Mower Controls</Text>

          <Pressable
            style={styles.startButton}
            onPress={startMowing}
          >
            <Text style={styles.startText}>Start Mowing</Text>
          </Pressable>

          <Pressable
            style={styles.stopButton}
            onPress={stopMowing}
          >
            <Text style={styles.buttonText}>Stop Mowing</Text>
          </Pressable>

          <Pressable
            style={styles.dockButton}
            onPress={returnToDock}
          >
            <Text style={styles.buttonText}>Return to Dock</Text>
          </Pressable>
        </View>

        {/* SYSTEM CONNECTION */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>System Connection</Text>

          <View style={styles.overviewRow}>
            <Text style={styles.rowLabel}>Mower status</Text>
            <Text style={styles.offline}>Offline</Text>
          </View>

          <View style={styles.overviewRow}>
            <Text style={styles.rowLabel}>CAN bus</Text>
            <Text style={styles.rowValue}>Unknown</Text>
          </View>

          <View style={styles.overviewRow}>
            <Text style={styles.rowLabel}>Motor inverters</Text>
            <Text style={styles.rowValue}>No telemetry</Text>
          </View>

          <Text style={styles.warning}>
            Website example: Mower not reachable at proxy /mower
          </Text>

          <Pressable
            style={styles.diagnosticsButton}
            onPress={() => router.push('/diagnostics')}
          >
            <Text style={styles.diagnosticsText}>
              View CAN Diagnostics
            </Text>
          </Pressable>
        </View>

        <Text style={styles.footer}>
          Simulation Mode — No physical mower commands
          are sent. A physical emergency stop must work
          independently of the mobile app.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1420',
  },
  content: {
    padding: 20,
    paddingTop: 24,
    paddingBottom: 50,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 6,
    marginBottom: 18,
  },
  demoBanner: {
    backgroundColor: '#423315',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
  },
  demoText: {
    color: '#FBBF24',
    textAlign: 'center',
    fontSize: 13,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#182537',
    borderRadius: 16,
    padding: 20,
    marginBottom: 18,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: 'bold',
    marginBottom: 18,
  },
  overviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 17,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
    gap: 12,
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  rowLabel: {
    color: '#94A3B8',
    fontSize: 14,
    flex: 1,
  },
  rowValue: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'right',
    flexShrink: 1,
  },
  batteryValue: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#4ADE80',
    marginBottom: 14,
  },
  batteryTrack: {
    height: 12,
    backgroundColor: '#334155',
    borderRadius: 10,
    overflow: 'hidden',
  },
  batteryFill: {
    height: '100%',
    backgroundColor: '#22C55E',
    borderRadius: 10,
  },
  note: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 12,
  },
  startButton: {
    backgroundColor: '#22C55E',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  startText: {
    color: '#052E16',
    fontSize: 16,
    fontWeight: 'bold',
  },
  stopButton: {
    backgroundColor: '#DC2626',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  dockButton: {
    backgroundColor: '#334155',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  offline: {
    color: '#F87171',
    fontSize: 14,
    fontWeight: 'bold',
  },
  warning: {
    color: '#FBBF24',
    fontSize: 13,
    marginTop: 16,
    lineHeight: 20,
  },
  diagnosticsButton: {
    backgroundColor: '#2563EB',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  diagnosticsText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    color: '#64748B',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 8,
  },
});
