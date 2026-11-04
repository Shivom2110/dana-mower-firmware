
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

type Severity = 'info' | 'warning' | 'critical';

type DiagnosticEvent = {
  id: string;
  message: string;
  severity: Severity;
  time: string;
};

const INVERTERS = [
  'Front Left',
  'Front Right',
  'Rear Left',
  'Rear Right',
];

export default function DiagnosticsScreen() {
  const router = useRouter();

  const [events, setEvents] = useState<DiagnosticEvent[]>([
    {
      id: 'initial-message',
      message: 'Mower not reachable at proxy /mower',
      severity: 'warning',
      time: 'Website example',
    },
  ]);

  const [simulationCount, setSimulationCount] = useState(0);

  const addDemoError = () => {
    const nextCount = simulationCount + 1;
    setSimulationCount(nextCount);

    const messages = [
      'Demo: CAN heartbeat timeout',
      'Demo: Inverter 1 communication timeout',
      'Demo: CAN message not received',
      'Demo: Inverter 3 telemetry unavailable',
    ];

    const message =
      messages[(nextCount - 1) % messages.length];

    const newEvent: DiagnosticEvent = {
      id: `${Date.now()}-${nextCount}`,
      message,
      severity: 'critical',
      time: new Date().toLocaleTimeString(),
    };

    setEvents((previous) => [newEvent, ...previous]);
  };

  const clearDemoErrors = () => {
    setEvents([]);
    setSimulationCount(0);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>
            ← Back to Dashboard
          </Text>
        </Pressable>

        <Text style={styles.title}>CAN Diagnostics</Text>
        <Text style={styles.subtitle}>
          Motor controllers and communication monitoring
        </Text>

        <View style={styles.demoBanner}>
          <Text style={styles.demoText}>
            SIMULATION ONLY — No live CAN data
          </Text>
        </View>

        {/* CAN BUS STATUS */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            CAN Bus Connection
          </Text>

          <View style={styles.row}>
            <Text style={styles.label}>
              Mower connection
            </Text>
            <Text style={styles.offline}>Offline</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>CAN bus</Text>
            <Text style={styles.unknown}>Unknown</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>
              Inverter telemetry
            </Text>
            <Text style={styles.unknown}>Unavailable</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>
              Last CAN message
            </Text>
            <Text style={styles.value}>No data</Text>
          </View>
        </View>

        {/* MOTOR INVERTERS */}
        <Text style={styles.sectionTitle}>
          Motor Inverters
        </Text>

        <View style={styles.inverterGrid}>
          {INVERTERS.map((name, index) => (
            <View
              key={name}
              style={styles.inverterCard}
            >
              <Text style={styles.inverterName}>
                {name}
              </Text>

              <Text style={styles.inverterNumber}>
                Inverter {index + 1}
              </Text>

              <Text style={styles.unknown}>
                No telemetry
              </Text>

              <Text style={styles.smallText}>
                CAN state unknown
              </Text>
            </View>
          ))}
        </View>

        {/* COMMUNICATION ERRORS */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Communication Errors
          </Text>

          {events.length === 0 ? (
            <Text style={styles.emptyText}>
              No demo errors recorded.
            </Text>
          ) : (
            events.map((event) => (
              <View
                key={event.id}
                style={styles.eventCard}
              >
                <Text
                  style={[
                    styles.eventSeverity,
                    event.severity === 'critical'
                      ? styles.critical
                      : styles.warning,
                  ]}
                >
                  {event.severity.toUpperCase()}
                </Text>

                <Text style={styles.eventMessage}>
                  {event.message}
                </Text>

                <Text style={styles.smallText}>
                  {event.time}
                </Text>
              </View>
            ))
          )}

          <Pressable
            style={styles.demoButton}
            onPress={addDemoError}
          >
            <Text style={styles.demoButtonText}>
              Simulate CAN Error
            </Text>
          </Pressable>

          <Pressable
            style={styles.clearButton}
            onPress={clearDemoErrors}
          >
            <Text style={styles.clearButtonText}>
              Clear Demo Log
            </Text>
          </Pressable>
        </View>

        {/* SYSTEM INFORMATION */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            System Information
          </Text>

          <View style={styles.row}>
            <Text style={styles.label}>
              Motor controllers
            </Text>
            <Text style={styles.value}>
              4 configured (demo)
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>
              Mower address
            </Text>
            <Text style={styles.value}>
              /mower
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>
              Connection source
            </Text>
            <Text style={styles.value}>
              Simulation
            </Text>
          </View>
        </View>

        <Text style={styles.footer}>
          These diagnostics are demonstration values.
          An unreachable mower proxy does not prove
          a physical CAN bus failure.
          Real inverter faults require telemetry
          from the mower controller.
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
  backButton: {
    marginBottom: 20,
  },
  backText: {
    color: '#4ADE80',
    fontSize: 15,
    fontWeight: 'bold',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 14,
    marginTop: 8,
    marginBottom: 18,
  },
  demoBanner: {
    backgroundColor: '#423315',
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
  },
  demoText: {
    color: '#FBBF24',
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#182537',
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
    paddingVertical: 14,
    gap: 12,
  },
  label: {
    color: '#94A3B8',
    fontSize: 14,
    flex: 1,
  },
  value: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'right',
    flexShrink: 1,
  },
  offline: {
    color: '#F87171',
    fontSize: 14,
    fontWeight: 'bold',
  },
  unknown: {
    color: '#FBBF24',
    fontSize: 14,
    fontWeight: 'bold',
  },
  inverterGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  inverterCard: {
    width: '48%',
    backgroundColor: '#182537',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    gap: 8,
  },
  inverterName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  inverterNumber: {
    color: '#94A3B8',
    fontSize: 12,
  },
  smallText: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 4,
  },
  eventCard: {
    backgroundColor: '#0B1420',
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
  },
  eventSeverity: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  warning: {
    color: '#FBBF24',
  },
  critical: {
    color: '#F87171',
  },
  eventMessage: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 20,
  },
  emptyText: {
    color: '#94A3B8',
    marginBottom: 16,
  },
  demoButton: {
    backgroundColor: '#22C55E',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  demoButtonText: {
    color: '#052E16',
    fontWeight: 'bold',
    fontSize: 15,
  },
  clearButton: {
    backgroundColor: '#334155',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  clearButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  footer: {
    color: '#64748B',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});
