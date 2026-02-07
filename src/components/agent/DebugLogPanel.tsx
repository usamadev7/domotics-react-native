import React from 'react';
import { ScrollView, Text, View } from 'react-native';

export default function DebugLogPanel({
  title = 'Debug',
  lines,
}: {
  title?: string;
  lines: string[];
}) {
  return (
    <View className="w-full mt-4 rounded-xl border border-gray-200 bg-white/90 overflow-hidden">
      <View className="px-3 py-2 border-b border-gray-200 bg-gray-50">
        <Text className="text-xs font-semibold text-gray-700">{title}</Text>
      </View>
      <ScrollView
        style={{ maxHeight: 180 }}
        contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 8 }}
      >
        {lines.length === 0 ? (
          <Text className="text-xs text-gray-500">No logs yet…</Text>
        ) : (
          lines.map((l, idx) => (
            <Text key={`${idx}-${l}`} className="text-[11px] text-gray-800">
              {l}
            </Text>
          ))
        )}
      </ScrollView>
    </View>
  );
}
