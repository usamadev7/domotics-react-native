#!/bin/bash

# Script to start Android emulator
# Usage: ./start-android-emulator.sh

EMULATOR_PATH="$HOME/Library/Android/sdk/emulator/emulator"
AVD_NAME="Medium_Phone_API_36.1"

if [ ! -f "$EMULATOR_PATH" ]; then
    echo "❌ Android emulator not found at $EMULATOR_PATH"
    echo "Please check your Android SDK installation."
    exit 1
fi

echo "🚀 Starting Android emulator: $AVD_NAME"
echo "⏳ This may take a minute..."

# Start emulator in background
"$EMULATOR_PATH" -avd "$AVD_NAME" > /dev/null 2>&1 &

echo "✅ Emulator is starting..."
echo "💡 Wait for the emulator to fully boot, then run: npm run android"
