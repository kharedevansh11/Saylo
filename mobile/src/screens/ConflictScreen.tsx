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
import { generateConflictReplies, Reply } from '../services/conflict-generation.service';

type ConflictOutcome = 'calm' | 'set_boundary' | 'apologize' | 'clarify';
type ToneStrength = 'soft' | 'neutral' | 'firm';

export default function ConflictScreen() {
  const { subscription, refreshSubscription } = useUser();
  
  const [step, setStep] = useState<'input' | 'outcome' | 'tone' | 'results'>('input');
  const [message, setMessage] = useState('');
  const [outcome, setOutcome] = useState<ConflictOutcome | null>(null);
  const [toneStrength, setToneStrength] = useState<ToneStrength>('neutral');
  const [replies, setReplies] = useState<Reply[]>([]);
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    if (step === 'input' && message.trim()) {
      setStep('outcome');
    } else if (step === 'outcome' && outcome) {
      setStep('tone');
    } else if (step === 'tone') {
      handleGenerate();
    }
  };

  const handleGenerate = async () => {
    if (!message || !outcome) return;

    setLoading(true);
    setStep('results');

    try {
      const response = await generateConflictReplies({
        message,
        outcome,
        toneStrength,
      });
      
      setReplies(response.replies);
      await refreshSubscription();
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
      
      setStep('tone');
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
    setOutcome(null);
    setToneStrength('neutral');
    setReplies([]);
  };

  const outcomeDescriptions: Record<ConflictOutcome, string> = {
    'calm': 'De-escalate and reduce tension',
    'set_boundary': 'Establish a clear boundary',
    'apologize': 'Take accountability',
    'clarify': 'Clear up misunderstanding'
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Conflict Resolution</Text>
          <Text style={styles.subtitle}>
            {subscription ? `${subscription.usageRemaining} generations left today` : ''}
          </Text>
        </View>

        {/* Input Step */}
        {step === 'input' && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>What message did you receive?</Text>
            <TextInput
              style={styles.textInput}
              multiline
              placeholder="Paste the message here..."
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

        {/* Outcome Selection */}
        {step === 'outcome' && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>What's your goal?</Text>
            {(['calm', 'set_boundary', 'apologize', 'clarify'] as ConflictOutcome[]).map((o) => (
              <TouchableOpacity
                key={o}
                style={[styles.optionButton, outcome === o && styles.optionButtonSelected]}
                onPress={() => setOutcome(o)}
              >
                <Text style={[styles.optionTitle, outcome === o && styles.optionTitleSelected]}>
                  {o.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                </Text>
                <Text style={styles.optionDescription}>
                  {outcomeDescriptions[o]}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.button, !outcome && styles.buttonDisabled]}
              onPress={handleNext}
              disabled={!outcome}
            >
              <Text style={styles.buttonText}>Next</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Tone Strength Selection */}
        {step === 'tone' && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Choose your tone</Text>
            <TouchableOpacity
              style={[styles.toneButton, toneStrength === 'soft' && styles.toneButtonSelected]}
              onPress={() => setToneStrength('soft')}
            >
              <Text style={[styles.toneTitle, toneStrength === 'soft' && styles.toneTitleSelected]}>Soft</Text>
              <Text style={styles.toneDescription}>Gentle and empathetic</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toneButton, toneStrength === 'neutral' && styles.toneButtonSelected]}
              onPress={() => setToneStrength('neutral')}
            >
              <Text style={[styles.toneTitle, toneStrength === 'neutral' && styles.toneTitleSelected]}>Neutral</Text>
              <Text style={styles.toneDescription}>Balanced and clear</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toneButton, toneStrength === 'firm' && styles.toneButtonSelected]}
              onPress={() => setToneStrength('firm')}
            >
              <Text style={[styles.toneTitle, toneStrength === 'firm' && styles.toneTitleSelected]}>Firm</Text>
              <Text style={styles.toneDescription}>Direct and assertive</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={handleNext}>
              <Text style={styles.buttonText}>Generate Replies</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Results */}
        {step === 'results' && (
          <View style={styles.stepContainer}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#8B5CF6" />
                <Text style={styles.loadingText}>Crafting thoughtful replies...</Text>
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
    backgroundColor: '#FAF5FF',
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
    color: '#8B5CF6',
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
    borderColor: '#E9D5FF',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#8B5CF6',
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
    borderColor: '#E9D5FF',
  },
  optionButtonSelected: {
    borderColor: '#8B5CF6',
    backgroundColor: '#F3E8FF',
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  optionTitleSelected: {
    color: '#8B5CF6',
  },
  optionDescription: {
    fontSize: 13,
    color: '#666',
  },
  toneButton: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E9D5FF',
  },
  toneButtonSelected: {
    borderColor: '#8B5CF6',
    backgroundColor: '#F3E8FF',
  },
  toneTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  toneTitleSelected: {
    color: '#8B5CF6',
  },
  toneDescription: {
    fontSize: 13,
    color: '#666',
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
    borderColor: '#E9D5FF',
  },
  replyNumber: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8B5CF6',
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
    borderColor: '#8B5CF6',
  },
  resetButtonText: {
    color: '#8B5CF6',
    fontSize: 16,
    fontWeight: '600',
  },
});
