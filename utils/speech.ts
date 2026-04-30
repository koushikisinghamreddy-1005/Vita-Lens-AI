import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

const LANG_MAP: Record<string, string> = {
  'EN': 'en-US',
  'తెలుగు': 'te-IN',
  'HI': 'hi-IN',
  'ES': 'es-ES',
  'FR': 'fr-FR',
  'DE': 'de-DE',
  // Fallbacks for common i18next internal mappings
  'en': 'en-US',
  'te': 'te-IN',
  'hi': 'hi-IN',
  'es': 'es-ES',
  'fr': 'fr-FR',
  'de': 'de-DE'
};

export const getLanguageTag = (i18nCode: string) => {
  // Try exact match, then normalized match
  if (LANG_MAP[i18nCode]) return LANG_MAP[i18nCode];
  
  const normalized = i18nCode.toUpperCase();
  if (LANG_MAP[normalized]) return LANG_MAP[normalized];

  // Try 2-letter prefix match
  const short = i18nCode.substring(0, 2).toLowerCase();
  if (LANG_MAP[short]) return LANG_MAP[short];
  
  return 'en-US';
};

export const speak = async (text: string, options?: Speech.SpeechOptions) => {
  try {
    if (Platform.OS === 'web' && !window.speechSynthesis) {
      console.warn('[Speech] Browser does not support speech synthesis.');
      return;
    }

    const isSpeaking = await Speech.isSpeakingAsync();
    if (isSpeaking) {
      await Speech.stop();
    }

    // Basic cleaning of text to avoid synthesis issues
    const cleanText = text.replace(/[*_#]/g, '').trim();
    
    if (!cleanText) return;

    const speechLang = options?.language || 'en-US';
    console.log(`[Speech] Requesting speech in language: ${speechLang}`);

    // On Web, explicitly finding a voice can help avoid defaulting to English
    let voiceIdentifier = options?.voice;
    if (!voiceIdentifier && Platform.OS === 'web') {
      try {
        const voices = await Speech.getVoicesAsync();
        // Try to find a voice matching the exact language tag
        const matchingVoice = voices.find(v => v.language.toLowerCase() === speechLang.toLowerCase()) 
                            || voices.find(v => v.language.toLowerCase().startsWith(speechLang.toLowerCase().substring(0, 2)));
        
        if (matchingVoice) {
          voiceIdentifier = matchingVoice.identifier;
          console.log(`[Speech] Found matching voice: ${matchingVoice.name} (${matchingVoice.language})`);
        }
      } catch (e) {
        console.warn('[Speech] Error fetching voices:', e);
      }
    }

    await Speech.speak(cleanText, {
      pitch: 1.0,
      rate: 1.0,
      ...options,
      language: speechLang,
      voice: voiceIdentifier,
      onError: (error) => {
        console.warn('[Speech] Error during speaking:', error);
      },
      onDone: () => {
        console.log('[Speech] Finished speaking.');
        options?.onDone?.();
      }
    });
  } catch (error) {
    console.warn('[Speech] Could not initialize speech:', error);
    // Silent fail to avoid crashing the UI if speech fails
  }
};

export const stopSpeech = async () => {
  try {
    await Speech.stop();
  } catch (error) {
    console.warn('[Speech] Error stopping speech:', error);
  }
};
