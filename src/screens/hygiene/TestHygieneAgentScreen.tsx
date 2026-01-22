import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, spacing, borderRadius, fontSize, fontFamily } from '../../theme';
import { RootStackParamList } from '../../navigation/types';

type TestHygieneAgentScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'TestHygieneAgent'>;
};

const TestHygieneAgentScreen: React.FC<TestHygieneAgentScreenProps> = ({ navigation }) => {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Array<{ text: string; isUser: boolean }>>([
    {
      text: 'Hello! I\'m your Hygiene Agent. I can help you maintain a clean and healthy home environment. What would you like me to do?',
      isUser: false,
    },
  ]);

  const handleSend = () => {
    if (!message.trim()) return;

    // Add user message
    const userMessage = { text: message, isUser: true };
    setMessages((prev) => [...prev, userMessage]);

    // Add mock agent response
    setTimeout(() => {
      const mockResponses = [
        'I understand you want to improve air quality. I\'ll turn on the AC and open the curtains to let in fresh air.',
        'I\'ve adjusted the lighting to create a more comfortable environment. The lights are now set to 70% brightness.',
        'I\'ve scheduled a cleaning reminder for tomorrow at 10 AM. Would you like me to adjust the time?',
        'The current temperature is 22°C. I can adjust it if you\'d like. What temperature would you prefer?',
        'I\'ve activated the "Fresh Air" scene. The AC is now on, curtains are open, and the fan is running at low speed.',
      ];
      const randomResponse =
        mockResponses[Math.floor(Math.random() * mockResponses.length)];
      setMessages((prev) => [...prev, { text: randomResponse, isUser: false }]);
    }, 500);

    setMessage('');
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.messagesContainer} contentContainerStyle={styles.messagesContent}>
        {messages.map((msg, index) => (
          <View
            key={index}
            style={[styles.messageBubble, msg.isUser ? styles.userBubble : styles.agentBubble]}
          >
            <Text style={[styles.messageText, msg.isUser && styles.userMessageText]}>
              {msg.text}
            </Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Ask your Hygiene agent..."
          placeholderTextColor={colors.textTertiary}
          value={message}
          onChangeText={setMessage}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendButton, !message.trim() && styles.sendButtonDisabled]}
          onPress={handleSend}
          disabled={!message.trim()}
          activeOpacity={0.7}
        >
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
    borderBottomRightRadius: borderRadius.xs,
  },
  agentBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderBottomLeftRadius: borderRadius.xs,
  },
  messageText: {
    fontSize: fontSize.base,
    fontFamily: fontFamily.regular,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  userMessageText: {
    color: colors.white,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: spacing.md,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: fontSize.base,
    fontFamily: fontFamily.regular,
    color: colors.textPrimary,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  sendButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 80,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    fontSize: fontSize.base,
    fontFamily: fontFamily.semibold,
    color: colors.white,
  },
});

export default TestHygieneAgentScreen;
