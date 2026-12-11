// Bench test env (giga_r1_m7_can_bench). CAN only — no ignition, deck switch,
// or E-stop logic. Physical E-stop must still cut inverter power.
//
// Serial commands (115200 baud):
//   s        start RPDO1-4 streaming, motors OFF
//   p        toggle pot-controlled drive (left handle → both wheels)
//   b/B      blade ON at 200 rpm / blade OFF (INV2)
//   <rpm>    manually command rpm on all present inverters
//   x        stop all motors (streaming continues)
//   q        stop motors and streaming
//   i        targeted NMT reset for INV1 only (clears fault=110 without stopping stream)
//   r        CAN fault reset attempt (NOTE: ALARMED state requires key-switch cycle per manual)
//   v        toggle raw RX printing
//   d        toggle fast pot ADC reading (10 Hz) for calibration
//   l        loopback self-test (disconnect from inverter first)
#include <Arduino.h>
#include <Arduino_CAN.h>

#include "tm4_can.h"

// Loopback test via STM32 FDCAN registers — ACKs its own frames internally,
// bypasses the transceiver. PASS confirms FDCAN peripheral, not physical wiring.
namespace {
void setFdcanLoopback(bool enable) {
#if defined(FDCAN2)
  FDCAN_GlobalTypeDef* const fd = FDCAN2;
#elif defined(FDCAN1)
  FDCAN_GlobalTypeDef* const fd = FDCAN1;
#else
  (void)enable; return;
#endif
  fd->CCCR |= 0x01u;                          // INIT
  const uint32_t t0 = millis();
  while (!(fd->CCCR & 0x01u) && millis()-t0 < 10) {}
  fd->CCCR |= 0x02u;                          // CCE
  if (enable) {
    fd->CCCR |= 0x80u;                        // TEST
    fd->TEST |= 0x10u;                        // LBCK
  } else {
    fd->TEST &= ~0x10u;
    fd->CCCR &= ~0x80u;
  }
  fd->CCCR &= ~0x01u;                         // exit init
  const uint32_t t1 = millis();
  while ((fd->CCCR & 0x01u) && millis()-t1 < 10) {}
}

bool runLoopbackTest() {
  setFdcanLoopback(true);
  delay(5);
  while (CAN.available()) CAN.read();
  const uint8_t payload[8] = {0xDE,0xAD,0xBE,0xEF,0x01,0x02,0x03,0x04};
  CAN.write(CanMsg(CanStandardId(0x123), 8, payload));
  const uint32_t t = millis();
  bool passed = false;
  while (millis() - t < 50) {
    while (CAN.available()) {
      const CanMsg rx = CAN.read();
      const uint32_t id = rx.isExtendedId() ? rx.getExtendedId() : rx.getStandardId();
      if (id == 0x123) { passed = true; break; }
    }
    if (passed) break;
  }
  setFdcanLoopback(false);
  delay(5);
  return passed;
}
Tm4Can tm4Bus;
bool verbose    = false;
bool potControl = false;
bool fastPot    = false;
int16_t lastPotRpmR = 0;  // right wheel (A0)
int16_t lastPotRpmL = 0;  // left wheel  (A1)
uint32_t lastReportMs  = 0;
uint32_t lastFastPotMs = 0;
uint32_t lastRxCount   = 0;
char line[16];
uint8_t lineLen = 0;

// Handle pot calibration (10-bit ADC on A0, bench env).
// Forward push = lower ADC; reverse push = higher ADC.
// Use 'd' command to measure actual values before changing these.
// Right handle (A0) → right wheel (INV4). Forward = decreasing ADC.
static constexpr int POT_R_NEUTRAL    = 546;  // resting position observed 2026-11-29 (needs full recal)
static constexpr int POT_R_FWD_RANGE  =  30;  // placeholder — recalibrate before right wheel test
static constexpr int POT_R_REV_RANGE  =  16;  // placeholder
static constexpr int POT_R_DEADBAND   =  10;  // wide deadband until proper recal
// Left handle (A1) → left wheel (INV3). Forward = increasing ADC.
static constexpr int POT_L_NEUTRAL    = 1015; // resting position (measured 2026-11-30: 1015-1016)
static constexpr int POT_L_FWD_RANGE  =   8;  // counts neutral→full-forward (1023-1015; ADC ceiling)
static constexpr int POT_L_REV_RANGE  =  63;  // counts neutral→full-reverse (1015-952)
static constexpr int POT_L_DEADBAND   =   6;  // wide: only ADC>=1021 (extreme push) triggers forward
// Motor rpm (the wheel turns ~30x slower through the gearbox). Below ~200 rpm
// the inverter cannot hold speed (it hunts 0-110 rpm), so the handle starts at
// POT_MIN_RPM just past the dead zone and reaches POT_MAX_RPM at full travel.
static constexpr int16_t POT_MIN_RPM  = 200;
static constexpr int16_t POT_MAX_RPM  = 1000; // RPM ceiling — raise after confirming spin
// A neutral reading must last this long before the motor is stopped. Brief
// dips (pot noise near the reverse threshold) otherwise restart the 500 ms
// stop + PWM handshake over and over, clicking the brake without turning.
static constexpr uint32_t POT_STOP_DEBOUNCE_MS = 300;
// The raw handle reading spikes by ~25 counts at neutral (seen down to 351
// at a 378 neutral), enough to cross the forward threshold. Sample every
// 5 ms and low-pass filter (~50 ms time constant) so spikes cannot command
// the wheel.
static constexpr uint32_t POT_SAMPLE_MS = 5;
static constexpr float POT_FILTER_ALPHA = 0.1f;
float potFilteredR = -1.0f;  // right handle (A0); < 0: not primed yet
float potFilteredL = -1.0f;  // left  handle (A1)
uint32_t potZeroSinceMsR = 0;
uint32_t potZeroSinceMsL = 0;
uint32_t lastPotSampleMs = 0;

// Hysteresis: once running, the stop threshold is 3 counts wider than the
// engage threshold, so boundary noise cannot toggle the motor off.
// Distance d past neutral (beyond the dead zone) -> POT_MIN_RPM..POT_MAX_RPM.
int16_t scaleRpm(int d, int deadband, int range) {
  const int span = max(1, range - deadband);
  const int over = constrain(d - deadband, 0, span);
  return (int16_t)(POT_MIN_RPM + (long)(POT_MAX_RPM - POT_MIN_RPM) * over / span);
}

// Right handle (A0): forward = decreasing ADC.
int16_t potToRpmR(int raw, int16_t current) {
  const int fwd = (current > 0) ? (POT_R_NEUTRAL - POT_R_DEADBAND + 3)
                                : (POT_R_NEUTRAL - POT_R_DEADBAND);
  const int rev = (current < 0) ? (POT_R_NEUTRAL + POT_R_DEADBAND - 3)
                                : (POT_R_NEUTRAL + POT_R_DEADBAND);
  if (raw < fwd) return  scaleRpm(POT_R_NEUTRAL - raw, POT_R_DEADBAND, POT_R_FWD_RANGE);
  if (raw > rev) return -scaleRpm(raw - POT_R_NEUTRAL, POT_R_DEADBAND, POT_R_REV_RANGE);
  return 0;
}

// Left handle (A1): forward = increasing ADC.
int16_t potToRpmL(int raw, int16_t current) {
  const int fwd = (current > 0) ? (POT_L_NEUTRAL + POT_L_DEADBAND - 3)
                                : (POT_L_NEUTRAL + POT_L_DEADBAND);
  const int rev = (current < 0) ? (POT_L_NEUTRAL - POT_L_DEADBAND + 3)
                                : (POT_L_NEUTRAL - POT_L_DEADBAND);
  if (raw > fwd) return  scaleRpm(raw - POT_L_NEUTRAL, POT_L_DEADBAND, POT_L_FWD_RANGE);
  if (raw < rev) return -scaleRpm(POT_L_NEUTRAL - raw, POT_L_DEADBAND, POT_L_REV_RANGE);
  return 0;
}

void printRx(uint32_t id, const uint8_t* data, uint8_t len) {
  if (!verbose) return;
  Serial.print("RX: 0x");
  Serial.print(id, HEX);
  for (uint8_t i = 0; i < len; i++) {
    Serial.print(data[i] < 0x10 ? " 0" : " ");
    Serial.print(data[i], HEX);
  }
  Serial.println();
}

void requestAll(bool run, int16_t rpm) {
  for (uint8_t k = 0; k < tm4Bus.count(); k++) {
    const InverterConfig& cfg = tm4Bus.inverter(k).config();
    if (cfg.role != InverterRole::DECK)
      tm4Bus.inverter(k).request(run, rpm * cfg.direction);
  }
}

void requestWheel(InverterRole role, bool run, int16_t rpm) {
  for (uint8_t k = 0; k < tm4Bus.count(); k++) {
    const InverterConfig& cfg = tm4Bus.inverter(k).config();
    if (cfg.role == role)
      tm4Bus.inverter(k).request(run, rpm * cfg.direction);
  }
}

void handleCommand(const char* cmd, uint32_t now) {
  if (strcmp(cmd, "s") == 0) {
    tm4Bus.setPowerRequest(true);
    tm4Bus.setTransmit(true, now);  // no-op if already transmitting; fallback if 'q' was used
    Serial.println(tm4Bus.transmitting() ? "Power-up sequence started (staged 2→4→6)."
                                        : "CAN not started.");
  } else if (strcmp(cmd, "p") == 0) {
    if (!tm4Bus.transmitting()) {
      Serial.println("Start streaming with 's' first.");
    } else {
      potControl = !potControl;
      potFilteredR = potFilteredL = -1.0f;
      if (potControl) {
        Serial.print("Pot control ON — left handle → left wheel, right handle → right wheel, max ");
        Serial.print(POT_MAX_RPM);
        Serial.println(" rpm. 'p' or 'q' to stop.");
      } else {
        requestAll(false, 0);
        lastPotRpmR = lastPotRpmL = 0;
        Serial.println("Pot control OFF.");
      }
    }
  } else if (strcmp(cmd, "b") == 0) {
    if (!tm4Bus.transmitting()) { Serial.println("Start streaming with 's' first."); }
    else {
      potControl = false;
      requestWheel(InverterRole::DECK, true, TM4_DECK_RPM);
      Serial.print("Blade ON at "); Serial.print(TM4_DECK_RPM); Serial.println(" rpm. 'B' to stop.");
    }
  } else if (strcmp(cmd, "B") == 0) {
    requestWheel(InverterRole::DECK, false, 0);
    Serial.println("Blade OFF.");
  } else if (strcmp(cmd, "x") == 0) {
    potControl = false;
    lastPotRpmR = lastPotRpmL = 0;
    requestAll(false, 0);
    for (uint8_t k = 0; k < tm4Bus.count(); k++)
      if (tm4Bus.inverter(k).config().role == InverterRole::DECK)
        tm4Bus.inverter(k).request(false, 0);
    Serial.println("Motor stop requested.");
  } else if (strcmp(cmd, "q") == 0) {
    potControl = false;
    lastPotRpmR = lastPotRpmL = 0;
    tm4Bus.setTransmit(false, now);
    Serial.println("Streaming stopped; inverters will time out their RPDOs.");
  } else if (strcmp(cmd, "i") == 0) {
    // NMT Reset Communication to INV1 (node 2) only — stream keeps running so
    // contactor stays closed and INV1 can advance to mains=6 for commissioning.
    tm4Bus.resetNode(0x02);
    Serial.println("NMT reset sent to INV1 (node 2). Commission spin sensor in SmartView now.");
  } else if (strcmp(cmd, "r") == 0) {
    potControl = false;
    lastPotRpmR = lastPotRpmL = 0;
    requestAll(false, 0);
    Serial.println("Sending CAN alarm reset to all present inverters (200 ms)...");
    tm4Bus.resetAll();
    Serial.println("Reset sent. Type 's' to restart power-up sequence.");
  } else if (strcmp(cmd, "v") == 0) {
    verbose = !verbose;
  } else if (strcmp(cmd, "d") == 0) {
    fastPot = !fastPot;
    if (fastPot) Serial.println("Pot debug ON — raw ADC @ 10 Hz. Move handle slowly. 'd' to stop.");
    else         Serial.println("Pot debug OFF.");
  } else if (strcmp(cmd, "l") == 0) {
    potControl = false;
    tm4Bus.setTransmit(false, now);
    Serial.println("Loopback test (disconnect from inverter first)...");
    const bool ok = runLoopbackTest();
    Serial.println(ok ? "Loopback PASS — FDCAN + transceiver OK."
                      : "Loopback FAIL — check SN65HVD230 wiring/power.");
    Serial.println("Type 's' to resume normal streaming.");
  } else {
    char* end = nullptr;
    const long rpm = strtol(cmd, &end, 10);
    if (end == cmd || *end != '\0' || rpm < -10000 || rpm > 10000) {
      Serial.println("Commands: s, p, <rpm>, x, q, r, v");
    } else if (!tm4Bus.transmitting()) {
      Serial.println("Start streaming with 's' first.");
    } else {
      potControl = false;
      requestAll(true, (int16_t)rpm);
      Serial.print("Motor request: ");
      Serial.print(rpm);
      Serial.println(" rpm");
    }
  }
}

void report(uint32_t now) {
  if (tm4Bus.rxCount() == lastRxCount) Serial.println("No CAN message received.");
  lastRxCount = tm4Bus.rxCount();
  for (uint8_t k = 0; k < tm4Bus.count(); k++) {
    Tm4Inverter& inv = tm4Bus.inverter(k);
    if (!inv.config().present) continue;
    const tm4::Status& st = inv.status();
    Serial.print(inv.config().name);
    Serial.print(": healthy=");
    Serial.print(inv.healthy(now));
    Serial.print(" phase=");
    Serial.print((int)inv.phase());
    if (inv.pwmTimedOut()) Serial.print(" PWM-CONFIRM-TIMEOUT");
    Serial.print(" mains=");
    Serial.print(st.mainsState);
    Serial.print(" fault=");
    Serial.print(st.faultCode);
    Serial.print(" level=");
    Serial.print(st.faultLevel);
    Serial.print(" pwm=");
    Serial.print(st.pwmOutput);
    Serial.print(" mstate=");
    Serial.print(st.motorState);
    Serial.print(" rpm=");
    Serial.print(st.actualRpm);
    Serial.print(" dc=");
    Serial.print(st.dcBusVoltage, 1);
    Serial.print(" tx_err=");
    Serial.println(tm4Bus.txErrors());
  }

  // Handle positions (4-sample average). A0=right handle, A1=left handle.
  int sumA0 = 0, sumA1 = 0;
  for (int i = 0; i < 4; i++) { sumA0 += analogRead(A0); sumA1 += analogRead(A1); }
  const int rrawR = sumA0 >> 2;  // right handle (A0): fwd = decreasing
  const int rrawL = sumA1 >> 2;  // left  handle (A1): fwd = increasing
  // Right handle direction label
  const char* dirR;
  int pctR = 0;
  if (rrawR < POT_R_NEUTRAL - POT_R_DEADBAND) {
    dirR = "FWD";
    pctR = min(100, (POT_R_NEUTRAL - rrawR) * 100 / max(1, POT_R_FWD_RANGE));
  } else if (rrawR > POT_R_NEUTRAL + POT_R_DEADBAND) {
    dirR = "REV";
    pctR = min(100, (rrawR - POT_R_NEUTRAL) * 100 / max(1, POT_R_REV_RANGE));
  } else { dirR = "NEUTRAL"; }
  // Left handle direction label
  const char* dirL;
  int pctL = 0;
  if (rrawL > POT_L_NEUTRAL + POT_L_DEADBAND) {
    dirL = "FWD";
    pctL = min(100, (rrawL - POT_L_NEUTRAL) * 100 / max(1, POT_L_FWD_RANGE));
  } else if (rrawL < POT_L_NEUTRAL - POT_L_DEADBAND) {
    dirL = "REV";
    pctL = min(100, (POT_L_NEUTRAL - rrawL) * 100 / max(1, POT_L_REV_RANGE));
  } else { dirL = "NEUTRAL"; }

  Serial.print("handleR(A0)="); Serial.print(rrawR);
  Serial.print("("); Serial.print(dirR);
  if (pctR > 0) { Serial.print(" "); Serial.print(pctR); Serial.print("%)"); }
  else Serial.print(")");
  Serial.print("  handleL(A1)="); Serial.print(rrawL);
  Serial.print("("); Serial.print(dirL);
  if (pctL > 0) { Serial.print(" "); Serial.print(pctL); Serial.print("%)"); }
  else Serial.print(")");
  if (potControl) {
    Serial.print("  cmd_rpmL=");
    Serial.print(lastPotRpmL);
    Serial.print("  cmd_rpmR=");
    Serial.print(lastPotRpmR);
  }
  Serial.println();
}
}

void setup() {
  Serial.begin(115200);
  while (!Serial && millis() < 3000) {}

  Serial.println("Connecting to CAN...");
  const bool started = tm4Bus.begin(millis());
  // Transmit Req=1 (STARTUP) immediately so inverters receive a master command the
  // moment they power on. Without this they autonomous-start, fault=43 on bench PSU,
  // and go ALARMED before 's' is ever pressed.
  tm4Bus.setPowerRequest(false);
  tm4Bus.setTransmit(started, millis());
  tm4Bus.onReceive(printRx);
  Serial.println(started ? "Connected: FDCAN2 @ 250000 bit/s — holding inverters at STARTUP. Type 's' to power up." : "CAN not started.");
  Serial.println("Commands: s (start), p (pot drive), <rpm>, x (stop), q (stop all), r (reset alarm), v (raw RX)");
}

void loop() {
  const uint32_t now = millis();
  tm4Bus.update(now);

  // Dual-handle pot control: right handle (A0) → right wheel, left handle (A1) → left wheel.
  if (potControl && tm4Bus.transmitting() && now - lastPotSampleMs >= POT_SAMPLE_MS) {
    lastPotSampleMs = now;

    // Right handle (A0) → INV4 (right wheel, forward = decreasing ADC)
    int sumR = 0;
    for (int i = 0; i < 8; i++) sumR += analogRead(A0);
    const float rawR = sumR / 8.0f;
    potFilteredR = potFilteredR < 0.0f ? rawR : potFilteredR + POT_FILTER_ALPHA * (rawR - potFilteredR);
    int16_t rpmR = potToRpmR((int)lroundf(potFilteredR), lastPotRpmR);
    if (rpmR == 0 && lastPotRpmR != 0) {
      if (potZeroSinceMsR == 0) potZeroSinceMsR = now;
      if (now - potZeroSinceMsR < POT_STOP_DEBOUNCE_MS) rpmR = lastPotRpmR;
    } else { potZeroSinceMsR = 0; }
    if (rpmR != lastPotRpmR) {
      requestWheel(InverterRole::DRIVE_RIGHT, rpmR != 0, rpmR);
      lastPotRpmR = rpmR;
    }

    // Left handle (A1) → INV3 (left wheel, forward = increasing ADC)
    int sumL = 0;
    for (int i = 0; i < 8; i++) sumL += analogRead(A1);
    const float rawL = sumL / 8.0f;
    potFilteredL = potFilteredL < 0.0f ? rawL : potFilteredL + POT_FILTER_ALPHA * (rawL - potFilteredL);
    int16_t rpmL = potToRpmL((int)lroundf(potFilteredL), lastPotRpmL);
    if (rpmL == 0 && lastPotRpmL != 0) {
      if (potZeroSinceMsL == 0) potZeroSinceMsL = now;
      if (now - potZeroSinceMsL < POT_STOP_DEBOUNCE_MS) rpmL = lastPotRpmL;
    } else { potZeroSinceMsL = 0; }
    if (rpmL != lastPotRpmL) {
      requestWheel(InverterRole::DRIVE_LEFT, rpmL != 0, rpmL);
      lastPotRpmL = rpmL;
    }
  }

  if (fastPot && now - lastFastPotMs >= 100) {
    lastFastPotMs = now;
    int sumL = 0, sumR = 0;
    for (int i = 0; i < 4; i++) { sumL += analogRead(A0); sumR += analogRead(A1); }
    Serial.print("R(A0)="); Serial.print(sumL >> 2);
    Serial.print(" L(A1)="); Serial.println(sumR >> 2);
  }

  while (Serial.available()) {
    const char c = (char)Serial.read();
    if (c == '\r' || c == '\n') {
      line[lineLen] = '\0';
      if (lineLen) handleCommand(line, now);
      lineLen = 0;
    } else if (lineLen < sizeof(line) - 1) {
      line[lineLen++] = c;
    }
  }

  if (now - lastReportMs >= 1000) {
    lastReportMs = now;
    report(now);
  }
}
