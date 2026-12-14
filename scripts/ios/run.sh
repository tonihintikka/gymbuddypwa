#!/bin/bash
set -euo pipefail

device=${1:?Pass the UUID of a booted iOS simulator with GymTrack QA installed}
cd "$(dirname "$0")"
run_dir=$(mktemp -d "${TMPDIR:-/tmp}/gymtrack-ios.XXXXXX")
cp -R Phone.xcodeproj Phone.swift "$run_dir/"
echo "Test results and screenshots in $run_dir/Build/Logs/Test"
xcodebuild -project "$run_dir/Phone.xcodeproj" -scheme Phone \
  -derivedDataPath "$run_dir/Build" -destination "platform=iOS Simulator,id=$device" \
  -parallel-testing-enabled NO test
