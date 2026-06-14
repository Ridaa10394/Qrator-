import React from 'react';
import { Text, View } from 'react-native';
import Icon from '../components/Icon';
import Orb from '../components/Orb';
import { buildingSteps } from '../data';
import { fonts, palette } from '../theme';
import { ScreenProps } from './props';

export default function BuildingScreen({ s }: ScreenProps) {
  const steps = buildingSteps({
    userType: s.userType,
    channelTitle: s.channelInfo?.title,
    capDone: s.capDone,
    capTotal: s.capTotal,
  });
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 }}>
      <Orb size={210} />
      <Text style={{ fontFamily: fonts.display, fontSize: 28, color: palette.ink, letterSpacing: -0.4, marginTop: 30, marginBottom: 4 }}>
        {s.userType === 'new' ? 'Building your starter DNA' : 'Building your Creator DNA'}
      </Text>
      <Text style={{ fontFamily: fonts.ui, fontSize: 14, color: palette.muted, marginBottom: 26 }}>
        {s.userType === 'new' ? 'From your answers' : 'Analyzing your channel on-device'}
      </Text>
      <View style={{ width: '100%', maxWidth: 300, gap: 13 }}>
        {steps.map((label, i) => {
          const done = i < s.buildStep;
          const active = i === s.buildStep && s.buildStep < steps.length;
          return (
            <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, opacity: done || active ? 1 : 0.4 }}>
              <View
                style={{
                  width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: done ? palette.ink : active ? palette.surface : 'transparent',
                  borderWidth: done ? 0 : 2, borderColor: active ? palette.ink : '#D8CDB8',
                }}
              >
                {done && <Icon d="M5 12.5l4.5 4.5L19 7.5" size={12} color={palette.canvas} strokeWidth={2.6} />}
              </View>
              <Text
                numberOfLines={1}
                style={{
                  flexShrink: 1,
                  fontFamily: active ? fonts.uiBold : fonts.uiSemi, fontSize: 14.5,
                  color: done ? palette.body : active ? palette.ink : palette.faint,
                }}
              >
                {label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}
