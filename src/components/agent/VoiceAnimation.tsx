import React, { useEffect, useRef } from 'react';
import { View, Animated } from 'react-native';

interface VoiceAnimationProps {
  size?: number;
  color?: string;
}

const VoiceAnimation: React.FC<VoiceAnimationProps> = ({
  size = 120,
  color = '#A61E1D',
}) => {
  const pulse1 = useRef(new Animated.Value(0)).current;
  const pulse2 = useRef(new Animated.Value(0)).current;
  const pulse3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const createPulseAnimation = (animValue: Animated.Value, delay: number) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.parallel([
            Animated.timing(animValue, {
              toValue: 1,
              duration: 1500,
              useNativeDriver: true,
            }),
            Animated.timing(animValue, {
              toValue: 0,
              duration: 1500,
              delay: 1500,
              useNativeDriver: true,
            }),
          ]),
        ])
      );
    };

    const animations = [
      createPulseAnimation(pulse1, 0),
      createPulseAnimation(pulse2, 500),
      createPulseAnimation(pulse3, 1000),
    ];

    animations.forEach((anim) => anim.start());

    return () => {
      animations.forEach((anim) => anim.stop());
    };
  }, [pulse1, pulse2, pulse3]);

  const scale1 = pulse1.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.5],
  });

  const opacity1 = pulse1.interpolate({
    inputRange: [0, 1],
    outputRange: [0.6, 0],
  });

  const scale2 = pulse2.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.7],
  });

  const opacity2 = pulse2.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 0],
  });

  const scale3 = pulse3.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.9],
  });

  const opacity3 = pulse3.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0],
  });

  return (
    <View
      className="justify-center items-center"
      style={{ width: size * 2, height: size * 2 }}
    >
      {/* Outer pulse ring */}
      <Animated.View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: color,
          transform: [{ scale: scale3 }],
          opacity: opacity3,
        }}
      />
      {/* Middle pulse ring */}
      <Animated.View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: color,
          transform: [{ scale: scale2 }],
          opacity: opacity2,
        }}
      />
      {/* Inner pulse ring */}
      <Animated.View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: color,
          transform: [{ scale: scale1 }],
          opacity: opacity1,
        }}
      />
      {/* Center circle */}
      <View
        className="rounded-full justify-center items-center"
        style={{
          width: size,
          height: size,
          backgroundColor: color,
        }}
      />
    </View>
  );
};

export default VoiceAnimation;
