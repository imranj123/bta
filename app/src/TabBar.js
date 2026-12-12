import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, Animated, StyleSheet, Platform } from 'react-native';
import { C, F } from './theme';
import { Icon } from './ui';

const native = Platform.OS !== 'web';

// Floating tab bar: every tab shows its icon and name; a soft gold glow slides behind the active one,
// and the icon bounces when tapped.
function Tab({ icon, label, on, onPress }) {
  const pop = useRef(new Animated.Value(1)).current;
  const press = () => {
    pop.setValue(0.78);
    Animated.spring(pop, { toValue: 1, friction: 3.2, tension: 220, useNativeDriver: native }).start();
    onPress();
  };
  const color = on ? C.gold : C.faint;
  return (
    <Pressable onPress={press} style={st.tab} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={label}>
      <Animated.View style={{ transform: [{ scale: pop }] }}><Icon name={icon} size={22} color={color} /></Animated.View>
      <Text numberOfLines={1} style={{ fontFamily: on ? F.semi : F.medium, fontSize: 10.5, color, marginTop: 3 }}>{label}</Text>
    </Pressable>
  );
}

export default function TabBar({ tabs, active, onPress }) {
  const [w, setW] = useState(0);
  const idx = Math.max(0, tabs.findIndex(([k]) => k === active));
  const x = useRef(new Animated.Value(idx)).current;
  useEffect(() => { Animated.spring(x, { toValue: idx, friction: 7, tension: 80, useNativeDriver: native }).start(); }, [idx]);
  const slot = w / tabs.length;
  return (
    <View style={st.wrap}>
      <View style={st.bar} accessibilityRole="tablist" onLayout={(e) => setW(e.nativeEvent.layout.width - 12)}>
        {w > 0 && (
          <Animated.View pointerEvents="none" style={[st.glow, { width: slot - 4, transform: [{ translateX: Animated.multiply(x, slot) }] }]} />
        )}
        {tabs.map(([key, icon, label]) => <Tab key={key} icon={icon} label={label} on={active === key} onPress={() => onPress(key)} />)}
      </View>
    </View>
  );
}
const st = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 14 },
  bar: { height: 66, borderRadius: 33, backgroundColor: C.tab, borderWidth: 1, borderColor: C.tabLine, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6,
    shadowColor: '#000', shadowOpacity: 0.45, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 12 },
  glow: { position: 'absolute', left: 8, top: 6, bottom: 6, borderRadius: 27, backgroundColor: 'rgba(230,193,122,0.16)' },
  tab: { flex: 1, height: 54, alignItems: 'center', justifyContent: 'center' },
});
