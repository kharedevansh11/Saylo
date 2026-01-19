import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useUser } from '../context/UserContext';
import { generateReplies, Reply } from '../services/generation.service';

type Context = 'dating' | 'relationship_conflict';
type Intent = 'calm' | 'flirty' | 'assertive' | 'apologetic';

export default function MainScreen() {
  const { subscription, refreshSubscription } = useUser();
  
  const [step, setStep] = useState<'input' | 'context' | 'intent' | 'results'>('input');
  const [message, setMessage] = useState('');
  const [context, setContext] = useState<Context | null>(null);
  const [intent, setIntent] = useState<Intent | null>(null);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    if (step === 'input' && message.trim()) {
      setStep('context');
    } else if (step === 'context' && context) {
      setStep('intent');
    } else if (step === 'intent' && intent) {
      handleGenerate();
    }
  };

  const handleGenerate = async () => {
    if (!message || !context || !intent) return;

    setLoading(true);
    setStep('results');

    try {
      const response = await generateReplies({ message, context, intent });
      setReplies(response.replies);
      await refreshSubscription(); // Update usage remaining
    } catch (error: any) {
      console.error('Generation error:', error);
      
      if (error.response?.status === 429) {
        Alert.alert(
          'Daily Limit Reached',
          'You\'ve used all your daily generations. Upgrade to continue!',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Upgrade', onPress: () => {/* Navigate to subscription */ } },
          ]
        );
      } else {
        Alert.alert('Error', 'Failed to generate replies. Please try again.');
      }
      
      setStep('intent');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string) => {
    await Clipboard.setStringAsync(text);
    Alert.alert('Copied!', 'Reply copied to clipboard');
  };

  const handleReset = () => {
    setStep('input');
    setMessage('');
    setContext(null);
    setIntent(null);
    setReplies([]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Saylo</Text>
          <Text style={styles.subtitle}>
            {subscription ? `${subscription.usageRemaining} generations left today` : ''}
          </Text>
        </View>

        {/* Input Step */}
        {step === 'input' && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Paste the message you received</Text>
            <TextInput
              style={styles.textInput}
              multiline
              placeholder="Type or paste message here..."
              value={message}
              onChangeText={setMessage}
              autoFocus
            />
            <TouchableOpacity
              style={[styles.button, !message.trim() && styles.buttonDisabled]}
              onPress={handleNext}
              disabled={!message.trim()}
            >
              <Text style={styles.buttonText}>Next</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Context Selection */}
        {step === 'context' && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>What's the context?</Text>
            <TouchableOpacity
              style={[styles.optionButton, context === 'dating' && styles.optionButtonSelected]}
              onPress={() => setContext('dating')}
            >
              <Text style={[styles.optionText, context === 'dating' && styles.optionTextSelected]}>
                Dating / Romance
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.optionButton, context === 'relationship_conflict' && styles.optionButtonSelected]}
              onPress={() => setContext('relationship_conflict')}
            >
              <Text style={[styles.optionText, context === 'relationship_conflict' && styles.optionTextSelected]}>
                Relationship Conflict
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, !context && styles.buttonDisabled]}
              onPress={handleNext}
              disabled={!context}
            >
              <Text style={styles.buttonText}>Next</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Intent Selection */}
        {step === 'intent' && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>How do you want to respond?</Text>
            {(['calm', 'flirty', 'assertive', 'apologetic'] as Intent[]).map((i) => (
              <TouchableOpacity
                key={i}
                style={[styles.optionButton, intent === i && styles.optionButtonSelected]}
                onPress={() => setIntent(i)}
              >
                <Text style={[styles.optionText, intent === i && styles.optionTextSelected]}>
                  {i.charAt(0).toUpperCase() + i.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.button, !intent && styles.buttonDisabled]}
              onPress={handleNext}
              disabled={!intent}
            >
              <Text style={styles.buttonText}>Generate Replies</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Results */}
        {step === 'results' && (
          <View style={styles.stepContainer}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={styles.loadingText}>Generating replies...</Text>
              </View>
            ) : (
              <>
                <Text style={styles.stepTitle}>Choose your reply</Text>
                {replies.map((reply, index) => (
                  <TouchableOpacity
                    key={reply.id}
                    style={styles.replyCard}
                    onPress={() => handleCopy(reply.text)}
                  >
                    <Text style={styles.replyNumber}>Option {index + 1}</Text>
                    <Text style={styles.replyText}>{reply.text}</Text>
                    <Text style={styles.replyTone}>Tone: {reply.tone}</Text>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
                  <Text style={styles.resetButtonText}>Start New</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollContent: {
    padding: 20,
    paddingTop: 60,
  },
  header: {
    marginBottom: 40,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  stepContainer: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
    marginBottom: 24,
    textAlign: 'center',
  },
  textInput: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 150,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#DDD',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonDisabled: {
    backgroundColor: '#CCC',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  optionButton: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#DDD',
  },
  optionButtonSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#E3F2FD',
  },
  optionText: {
    fontSize: 16,
    color: '#000',
    textAlign: 'center',
  },
  optionTextSelected: {
    color: '#007AFF',
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  replyCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#DDD',
  },
  replyNumber: {
    fontSize: 12,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 8,
  },
  replyText: {
    fontSize: 16,
    color: '#000',
    lineHeight: 24,
    marginBottom: 8,
  },
  replyTone: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  resetButton: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  resetButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
