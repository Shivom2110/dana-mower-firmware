
import { useState } from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Command =
  | 'STOPPED'
  | 'FORWARD'
  | 'BACKWARD'
  | 'LEFT'
  | 'RIGHT'
  | 'EMERGENCY STOP';

export default function ControlScreen() {
  const [command, setCommand] = useState<Command>('STOPPED');
  const [speed, setSpeed] = useState(50);
  const [emergency, setEmergency] = useState(false);

  const move = (direction: Command) => {
    if (!emergency) {
      setCommand(direction);
    }
  };

  const stop = () => {
    if (!emergency) {
      setCommand('STOPPED');
    }
  };

  const emergencyStop = () => {
    setEmergency(true);
    setCommand('EMERGENCY STOP');
  };

  const resetEmergency = () => {
    setEmergency(false);
    setCommand('STOPPED');
  };

  const DirectionButton = ({
    label,
    direction,
  }: {
    label: string;
    direction: Command;
  }) => (
    <Pressable
      style={[
        styles.directionButton,
        emergency && styles.disabledButton,
      ]}
      disabled={emergency}
      onPressIn={() => move(direction)}
      onPressOut={stop}
    >
      <Text style={styles.arrow}>{label}</Text>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Remote Control</Text>
        <Text style={styles.subtitle}>
          Manual mower movement - Simulation Mode
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>CURRENT COMMAND</Text>
          <Text
            style={[
              styles.command,
              emergency && styles.dangerText,
            ]}
          >
            {command}
          </Text>
          <Text style={styles.note}>
            No commands are being sent to hardware.
          </Text>
        </View>

        <View style={styles.controls}>
          <DirectionButton label="↑" direction="FORWARD" />

          <View style={styles.middleRow}>
            <DirectionButton label="←" direction="LEFT" />

            <Pressable style={styles.centerStop} onPress={stop}>
              <Text style={styles.stopSymbol}>■</Text>
            </Pressable>

            <DirectionButton label="→" direction="RIGHT" />
          </View>

          <DirectionButton label="↓" direction="BACKWARD" />
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>MOVEMENT SPEED</Text>
          <Text style={styles.speedText}>{speed}%</Text>

          <View style={styles.speedButtons}>
            <Pressable
              style={styles.speedButton}
              onPress={() => setSpeed(Math.max(0, speed - 10))}
            >
              <Text style={styles.speedButtonText}>−</Text>
            </Pressable>

            <View style={styles.speedTrack}>
              <View
                style={[
                  styles.speedFill,
                  { width: `${speed}%` },
                ]}
              />
            </View>

            <Pressable
              style={styles.speedButton}
              onPress={() => setSpeed(Math.min(100, speed + 10))}
            >
              <Text style={styles.speedButtonText}>+</Text>
            </Pressable>
          </View>
        </View>

        <Pressable
          style={styles.emergencyButton}
          onPress={emergencyStop}
        >
          <Text style={styles.emergencyText}>
            EMERGENCY STOP
          </Text>
        </Pressable>

        {emergency && (
          <Pressable
            style={styles.resetButton}
            onPress={resetEmergency}
          >
            <Text style={styles.resetText}>
              Reset Simulation Stop
            </Text>
          </Pressable>
        )}

        <Text style={styles.footer}>
          Simulation only. Physical emergency stop must
          remain independent of this app.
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
    padding: 24,
    paddingTop: 24,
    paddingBottom: 40,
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
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#182537',
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
  },
  label: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
  },
  command: {
    color: '#4ADE80',
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 12,
  },
  dangerText: {
    color: '#F87171',
  },
  note: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 10,
  },
  controls: {
    alignItems: 'center',
    marginBottom: 28,
    gap: 12,
  },
  middleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  directionButton: {
    width: 76,
    height: 68,
    backgroundColor: '#334155',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.35,
  },
  arrow: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
  },
  centerStop: {
    width: 76,
    height: 68,
    backgroundColor: '#182537',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopSymbol: {
    color: '#4ADE80',
    fontSize: 25,
  },
  speedText: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 16,
  },
  speedButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  speedButton: {
    backgroundColor: '#334155',
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speedButtonText: {
    color: '#FFFFFF',
    fontSize: 26,
  },
  speedTrack: {
    flex: 1,
    height: 10,
    backgroundColor: '#334155',
    borderRadius: 10,
    overflow: 'hidden',
  },
  speedFill: {
    height: '100%',
    backgroundColor: '#22C55E',
  },
  emergencyButton: {
    backgroundColor: '#DC2626',
    padding: 20,
    borderRadius: 14,
    alignItems: 'center',
  },
  emergencyText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  resetButton: {
    backgroundColor: '#334155',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  resetText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  footer: {
    color: '#64748B',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 24,
    lineHeight: 18,
  },
});
