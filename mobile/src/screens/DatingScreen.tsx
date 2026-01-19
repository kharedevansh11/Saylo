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
import { generateDatingReplies, Reply } from '../services/dating-generation.service';

type DatingPlatform = 'hinge' | 'bumble' | 'tinder' | 'other';
type DatingVibe = 'playful' | 'flirty' | 'confident' | 'mysterious';
type RiskLevel = 'low' | 'medium' | 'high';

export default function DatingScreen() {
  const { subscription, refreshSubscription } = useUser();
  
  const [step, setStep] = useState<'input' | 'platform' | 'vibe' | 'risk' | 'results'>('input');
  const [message, setMessage] = useState('');
  const [platform, setPlatform] = useState<DatingPlatform | null>(null);
  const [vibe, setVibe] = useState<DatingVibe | null>(null);
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('medium');
  const [replies, setReplies] = useState<Reply[]>([]);
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    if (step === 'input' && message.trim()) {
      setStep('platform');
    } else if (step === 'platform' && platform) {
      setStep('vibe');
    } else if (step === 'vibe' && vibe) {
      setStep('risk');
    } else if (step === 'risk') {
      handleGenerate();
    }
  };

  const handleGenerate = async () => {
    if (!message || !platform || !vibe) return;

    setLoading(true);
    setStep('results');

    try {
      const response = await generateDatingReplies({
        message,
        platform,
        vibe,
        riskLevel,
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
      
      setStep('risk');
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
    setPlatform(null);
    setVibe(null);
    setRiskLevel('medium');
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
          <Text style={styles.title}>Dating Mode</Text>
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
              placeholder="Paste their message here..."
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

        {/* Platform Selection */}
        {step === 'platform' && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Which platform?</Text>
            {(['hinge', 'bumble', 'tinder', 'other'] as DatingPlatform[]).map((p) => (
              <TouchableOpacity
                key={p}
                style={[styles.optionButton, platform === p && styles.optionButtonSelected]}
                onPress={() => setPlatform(p)}
              >
                <Text style={[styles.optionText, platform === p && styles.optionTextSelected]}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.button, !platform && styles.buttonDisabled]}
              onPress={handleNext}
              disabled={!platform}
            >
              <Text style={styles.buttonText}>Next</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Vibe Selection */}
        {step === 'vibe' && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>What vibe do you want?</Text>
            {(['playful', 'flirty', 'confident', 'mysterious'] as DatingVibe[]).map((v) => (
              <TouchableOpacity
                key={v}
                style={[styles.optionButton, vibe === v && styles.optionButtonSelected]}
                onPress={() => setVibe(v)}
              >
                <Text style={[styles.optionText, vibe === v && styles.optionTextSelected]}>
                  {v.charAt(0).toUpperCase() + v.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.button, !vibe && styles.buttonDisabled]}
              onPress={handleNext}
              disabled={!vibe}
            >
              <Text style={styles.buttonText}>Next</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Risk Level Selection */}
        {step === 'risk' && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>How bold should I be?</Text>
            <TouchableOpacity
              style={[styles.riskButton, styles.riskButtonLow, riskLevel === 'low' && styles.riskButtonSelected]}
              onPress={() => setRiskLevel('low')}
            >
              <Text style={[styles.riskTitle, riskLevel === 'low' && styles.riskTitleSelected]}>Low Risk</Text>
              <Text style={styles.riskDescription}>Safe and friendly</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.riskButton, styles.riskButtonMedium, riskLevel === 'medium' && styles.riskButtonSelected]}
              onPress={() => setRiskLevel('medium')}
            >
              <Text style={[styles.riskTitle, riskLevel === 'medium' && styles.riskTitleSelected]}>Medium Risk</Text>
              <Text style={styles.riskDescription}>Balanced with slight edge</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.riskButton, styles.riskButtonHigh, riskLevel === 'high' && styles.riskButtonSelected]}
              onPress={() => setRiskLevel('high')}
            >
              <Text style={[styles.riskTitle, riskLevel === 'high' && styles.riskTitleSelected]}>High Risk</Text>
              <Text style={styles.riskDescription}>Bold and confident</Text>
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
                <ActivityIndicator size="large" color="#FF6B6B" />
                <Text style={styles.loadingText}>Crafting your replies...</Text>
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
    backgroundColor: '#FFF5F5',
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
    color: '#FF6B6B',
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
    borderColor: '#FFD6D6',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#FF6B6B',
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
    borderColor: '#FFD6D6',
  },
  optionButtonSelected: {
    borderColor: '#FF6B6B',
    backgroundColor: '#FFE8E8',
  },
  optionText: {
    fontSize: 16,
    color: '#000',
    textAlign: 'center',
  },
  optionTextSelected: {
    color: '#FF6B6B',
    fontWeight: '600',
  },
  riskButton: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#DDD',
  },
  riskButtonLow: {},
  riskButtonMedium: {},
  riskButtonHigh: {},
  riskButtonSelected: {
    borderColor: '#FF6B6B',
    backgroundColor: '#FFE8E8',
  },
  riskTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  riskTitleSelected: {
    color: '#FF6B6B',
  },
  riskDescription: {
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
    borderColor: '#FFD6D6',
  },
  replyNumber: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FF6B6B',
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
    borderColor: '#FF6B6B',
  },
  resetButtonText: {
    color: '#FF6B6B',
    fontSize: 16,
    fontWeight: '600',
  },
});
