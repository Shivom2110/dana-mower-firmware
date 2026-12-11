#pragma once

// Arduino GIGA R1 WiFi assignments from the approved wiring diagram.
// D2/D3 must receive protected 3.3 V logic from the 12 V input circuits;
// connect 12 V directly to neither pin.
//
// Each handle directly commands one drive wheel (skid-steer / zero-turn):
//   Left handle (A1)  → left wheel inverter  (INV3, DRIVE_LEFT role)
//   Right handle (A0) → right wheel inverter (INV4, DRIVE_RIGHT role)
// NOTE: physical wiring confirmed 2026-11-29 — A0 and A1 are swapped from initial assumption.
#define PIN_HANDLE_LEFT  A1
#define PIN_HANDLE_RIGHT A0
#define PIN_IGNITION     2
#define PIN_ESTOP        3
// Deck (blade) motor switch; same protected 3.3 V conditioning as D2/D3.
#define PIN_DECK_SWITCH  4

// GIGA FDCAN2 logic connections to the isolated CAN transceiver.
#define PIN_CAN_RX 93
#define PIN_CAN_TX 94

// Set these to match the final conditioned-input circuit, after bench test.
#define IGNITION_ACTIVE_HIGH true
#define ESTOP_ACTIVE_LOW     true
#define DECK_SWITCH_ACTIVE_HIGH true

// Handle ADC calibration (12-bit, analogReadResolution(12)).
// 10-bit values measured 2026-11-29; 12-bit = 10-bit × 4.
// Left handle (A1): forward = increasing ADC.
// Right handle (A0): forward = decreasing ADC — hal_arduino.cpp negates this reading.
#define HANDLE_ADC_BITS            12

#define HANDLE_L_ADC_CENTER      4060   // 10-bit neutral 1015 × 4
#define HANDLE_L_ADC_DEADBAND      12   // 10-bit 3 × 4
#define HANDLE_L_ADC_FWD_RANGE     32   // 10-bit fwd range 8 × 4 (ADC ceiling limits travel)
#define HANDLE_L_ADC_REV_RANGE    252   // 10-bit rev range 63 × 4

#define HANDLE_R_ADC_CENTER       700   // 10-bit neutral 175 × 4
#define HANDLE_R_ADC_DEADBAND      20   // ≈ 5 × 4
#define HANDLE_R_ADC_FWD_RANGE    120   // 10-bit fwd range 30 × 4
#define HANDLE_R_ADC_REV_RANGE     64   // 10-bit rev range 16 × 4
