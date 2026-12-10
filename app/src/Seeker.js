import React, { useRef, useState } from 'react';
import { View, Text, PanResponder, StyleSheet } from 'react-native';
import { C, F } from './theme';
import { fmt } from './ui';

// Draggable seek bar. While dragging, a bubble above the thumb shows the time you'll jump to.
export default function Seeker({ position, duration, onSeek }) {
  const [width, setWidth] = useState(1);
  const [drag, setDrag] = useState(null); // fraction 0..1 while dragging
  const state = useRef({ width: 1, duration: 0, startX: 0 });
  state.current.width = width; state.current.duration = duration;
  const clamp = (x) => Math.max(0, Math.min(1, x / state.current.width));

  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => { state.current.startX = e.nativeEvent.locationX; setDrag(clamp(state.current.startX)); },
    onPanResponderMove: (_e, g) => setDrag(clamp(state.current.startX + g.dx)),
    onPanResponderRelease: (_e, g) => {
      const f = clamp(state.current.startX + g.dx);
      if (state.current.duration) onSeek(f * state.current.duration);
      setDrag(null);
    },
    onPanResponderTerminate: () => setDrag(null),
  })).current;

  const frac = drag ?? (duration ? position / duration : 0);
  const shown = drag != null ? drag * duration : position;
  const bubbleLeft = Math.max(0, Math.min(width - 64, frac * width - 32));
  return (
    <View style={{ alignSelf: 'stretch', marginTop: 30 }}>
      {drag != null && (
        <View pointerEvents="none" style={[st.bubble, { left: bubbleLeft }]}>
          <Text style={st.bubbleText}>{fmt(shown)}</Text>
        </View>
      )}
      <View {...pan.panHandlers} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={st.hit}
        accessible accessibilityRole="adjustable" accessibilityLabel="Seek"
        accessibilityValue={{ min: 0, max: Math.round(duration), now: Math.round(shown), text: `${fmt(shown)} of ${fmt(duration)}` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => onSeek(Math.max(0, Math.min(duration, position + (e.nativeEvent.actionName === 'increment' ? 15 : -15))))}>
        <View pointerEvents="none" style={st.track}>
          <View style={[st.fill, { width: `${frac * 100}%` }]} />
        </View>
        <View pointerEvents="none" style={[st.thumb, drag != null && st.thumbActive, { left: frac * width - (drag != null ? 10 : 7) }]} />
      </View>
      <View style={st.times}>
        <Text style={st.time}>{fmt(shown)}</Text>
        <Text style={st.time}>-{fmt(Math.max(0, duration - shown))}</Text>
      </View>
    </View>
  );
}
const st = StyleSheet.create({
  hit: { height: 32, justifyContent: 'center', cursor: 'pointer' },
  track: { height: 4, borderRadius: 2, backgroundColor: C.cardLine, overflow: 'hidden' },
  fill: { height: 4, backgroundColor: C.gold },
  thumb: { position: 'absolute', width: 14, height: 14, borderRadius: 7, backgroundColor: C.text, top: 9 },
  thumbActive: { width: 20, height: 20, borderRadius: 10, top: 6, backgroundColor: C.gold },
  bubble: { position: 'absolute', top: -30, width: 64, height: 26, borderRadius: 13, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  bubbleText: { fontFamily: F.semi, fontSize: 13, color: C.onGold },
  times: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
  time: { fontFamily: F.body, fontSize: 12, color: C.faint },
});
