#!/bin/bash

echo "🔍 Testing Real Printer Status Detection"
echo "======================================="

echo "📊 System printer status (lpstat -p):"
lpstat -p

echo ""
echo "📊 Detailed printer status:"
for printer in $(lpstat -p | grep "printer " | awk '{print $2}'); do
    echo "🖨️  $printer:"
    lpstat -p "$printer" -l | head -3 | sed 's/^/    /'
    echo ""
done

echo "📊 Default printer:"
lpstat -d 2>/dev/null || echo "No default printer set"

echo ""
echo "🏥 Printer connectivity test:"
for printer in $(lpstat -p | grep "printer " | awk '{print $2}'); do
    echo -n "🖨️  $printer: "
    if lpstat -p "$printer" | grep -q "idle"; then
        if lpstat -p "$printer" | grep -q "enabled"; then
            echo "✅ ONLINE (idle & enabled)"
        else
            echo "⚠️  OFFLINE (idle but disabled)"
        fi
    elif lpstat -p "$printer" | grep -q "disabled"; then
        echo "❌ OFFLINE (disabled)"
    else
        echo "❓ UNKNOWN STATUS"
    fi
done

echo ""
echo "🔄 This is how WebCloudPrint should detect printer status"