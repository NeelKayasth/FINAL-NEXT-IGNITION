#!/bin/bash

# Build script for NextIgnition
# This script builds both Android and iOS apps using EAS

echo "🚀 Starting builds for NextIgnition..."

# Build Android
echo "📱 Building Android app..."
eas build --platform android --profile production

# Build iOS
echo "🍎 Building iOS app..."
eas build --platform ios --profile production

echo "✅ Builds initiated! Check your Expo dashboard for progress."
echo "📊 View builds at: https://expo.dev/accounts/[your-account]/projects/next-ignition/builds"

