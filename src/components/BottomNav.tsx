import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import Orb from './Orb';
import { fonts, palette } from '../theme';
import { ScreenProps } from '../screens/props';

export default function BottomNav({ s, a }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const C = (active: boolean) => (active ? palette.caputMortuum : palette.faint);
  const tab = s.activeTab;
  const pad = insets.bottom;

  return (
    <>
      <View
        style={{
          position: 'absolute', left: 0, right: 0, bottom: 0, height: 76 + pad, paddingBottom: pad,
          backgroundColor: 'rgba(251,246,236,0.96)', borderTopWidth: 1, borderTopColor: palette.line,
          flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between',
          paddingTop: 13, paddingHorizontal: 26, zIndex: 40,
        }}
      >
        <NavItem label="Home" color={C(tab === 'home')} onPress={() => a.goTab('home')}>
          <Path d="M4 11l8-6.5 8 6.5v8.5a1 1 0 0 1-1 1h-4.5V14h-5v6H5a1 1 0 0 1-1-1V11Z" stroke={C(tab === 'home')} strokeWidth={2} strokeLinejoin="round" />
        </NavItem>
        <NavItem label="Library" color={C(tab === 'library')} onPress={() => a.goTab('library')}>
          <Rect x={4} y={4} width={7} height={7} rx={2} stroke={C(tab === 'library')} strokeWidth={2} />
          <Rect x={13} y={4} width={7} height={7} rx={2} stroke={C(tab === 'library')} strokeWidth={2} />
          <Rect x={4} y={13} width={7} height={7} rx={2} stroke={C(tab === 'library')} strokeWidth={2} />
          <Rect x={13} y={13} width={7} height={7} rx={2} stroke={C(tab === 'library')} strokeWidth={2} />
        </NavItem>
        <View style={{ width: 56 }} />
        <NavItem label="Coach" color={C(tab === 'coach')} onPress={() => a.goTab('coach')}>
          <Path d="M5 19V5M5 19h15M9 16l3.5-4 3 2.5L20 8" stroke={C(tab === 'coach')} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </NavItem>
        <TouchableOpacity onPress={() => a.goTab('profile')} style={{ alignItems: 'center', gap: 5, width: 52 }}>
          <View style={{ width: 23, height: 23, borderRadius: 12, overflow: 'hidden', borderWidth: 2, borderColor: tab === 'profile' ? palette.caputMortuum : 'transparent' }}>
            <Orb size={23} />
          </View>
          <Text style={{ fontFamily: fonts.uiBold, fontSize: 10.5, color: C(tab === 'profile') }}>DNA</Text>
        </TouchableOpacity>
      </View>

      {/* center create button */}
      <TouchableOpacity
        onPress={a.openPicker}
        style={{
          position: 'absolute', bottom: 36 + pad, left: '50%', marginLeft: -30, width: 60, height: 60, borderRadius: 21,
          backgroundColor: palette.caputMortuum, alignItems: 'center', justifyContent: 'center', zIndex: 41,
          borderWidth: 4, borderColor: palette.canvas,
        }}
      >
        <Svg width={26} height={26} viewBox="0 0 24 24" fill="none"><Path d="M12 5v14M5 12h14" stroke={palette.canvas} strokeWidth={2.6} strokeLinecap="round" /></Svg>
      </TouchableOpacity>
    </>
  );
}

function NavItem({ label, color, onPress, children }: { label: string; color: string; onPress: () => void; children: React.ReactNode }) {
  return (
    <TouchableOpacity onPress={onPress} style={{ alignItems: 'center', gap: 5, width: 52 }}>
      <Svg width={23} height={23} viewBox="0 0 24 24" fill="none">{children}</Svg>
      <Text style={{ fontFamily: fonts.uiBold, fontSize: 10.5, color }}>{label}</Text>
    </TouchableOpacity>
  );
}
