/**
 * Wrapper for Web Speech API Text-to-Speech (TTS).
 * Uses high-quality English voices, perfect for teaching toddlers.
 */

class SpeechService {
  private synth: SpeechSynthesis | null = null;
  private voice: SpeechSynthesisVoice | null = null;
  private viVoice: SpeechSynthesisVoice | null = null;
  private activeUtterance: SpeechSynthesisUtterance | null = null; // Store reference to prevent GC

  constructor() {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      this.synth = window.speechSynthesis;
      // Voices are loaded asynchronously
      this.loadVoice();
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = () => this.loadVoice();
      }
    }
  }

  private loadVoice() {
    if (!this.synth) return;
    const voices = this.synth.getVoices();
    if (voices.length === 0) return;

    // Prefer a female/clear English voice (Google US English, Samantha, Microsoft Zira, etc.)
    const preferredNames = ["google us english", "samantha", "zira", "karen", "moira", "tessa", "daniel"];
    const englishVoices = voices.filter(v => v.lang.startsWith("en"));
    
    if (englishVoices.length > 0) {
      let foundEnglish = false;
      for (const name of preferredNames) {
        const found = englishVoices.find(v => v.name.toLowerCase().includes(name));
        if (found) {
          this.voice = found;
          foundEnglish = true;
          break;
        }
      }
      if (!foundEnglish) {
        this.voice = englishVoices[0];
      }
    }

    // Find a Vietnamese voice (prefer Male/Nam voice as requested by user, then other Vietnamese voices)
    const vietnameseVoices = voices.filter(v => {
      const l = v.lang.toLowerCase();
      return l.startsWith("vi") || l.includes("vn");
    });
    
    if (vietnameseVoices.length > 0) {
      let selected: SpeechSynthesisVoice | null = null;
      
      // Look for a male voice with "nam" specifically (excluding "vietnam")
      const maleVoice = vietnameseVoices.find(v => {
        const name = v.name.toLowerCase();
        return name.includes(" nam") || name.startsWith("nam") || name.includes("nam ") || (name.includes("nam") && !name.includes("vietnam") && !name.includes("viet nam"));
      });
      
      if (maleVoice) {
        selected = maleVoice;
      } else {
        // Fallback to other high quality Vietnamese voices if Nam is not available
        const priorityNames = ["google", "linh", "an", "hanoi", "northern", "female", "tiếng việt", "vi-vn", "vi_vn"];
        for (const name of priorityNames) {
          const found = vietnameseVoices.find(v => v.name.toLowerCase().includes(name));
          if (found) {
            selected = found;
            break;
          }
        }
      }
      
      this.viVoice = selected || vietnameseVoices[0];
    }
  }

  /**
   * Speak a word or phrase in English
   */
  speak(text: string, onStart?: () => void, onEnd?: () => void) {
    if (!this.synth) {
      // Fallback if SpeechSynthesis not supported
      onStart?.();
      setTimeout(() => onEnd?.(), 1000);
      return;
    }

    // Cancel anything currently playing to prevent overlaps/freezing
    this.synth.cancel();
    this.loadVoice();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    if (this.voice) {
      utterance.voice = this.voice;
    }
    
    // Warm, friendly speed and pitch for toddlers
    utterance.rate = 0.75; // Slightly slower
    utterance.pitch = 1.1; // Slightly higher/friendly

    utterance.onstart = () => {
      onStart?.();
    };

    utterance.onend = () => {
      this.activeUtterance = null;
      onEnd?.();
    };

    utterance.onerror = (e) => {
      console.warn("Speech synthesis error", e);
      this.activeUtterance = null;
      onEnd?.();
    };

    this.activeUtterance = utterance;
    this.synth.speak(utterance);
  }

  /**
   * Speak a Vietnamese word or phrase
   */
  speakVietnamese(text: string, onStart?: () => void, onEnd?: () => void) {
    if (!this.synth) {
      onStart?.();
      setTimeout(() => onEnd?.(), 1000);
      return;
    }

    // Cancel anything in progress to prevent speech synthesis queue blocks
    this.synth.cancel();
    this.loadVoice();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "vi-VN"; // Explicitly force Vietnamese lang
    if (this.viVoice) {
      utterance.voice = this.viVoice;
    }

    // Friendly slow speed for toddlers
    utterance.rate = 0.82;
    utterance.pitch = 1.05;

    utterance.onstart = () => {
      onStart?.();
    };

    utterance.onend = () => {
      this.activeUtterance = null;
      onEnd?.();
    };

    utterance.onerror = (e) => {
      console.warn("Vietnamese speech synthesis error", e);
      this.activeUtterance = null;
      onEnd?.();
    };

    this.activeUtterance = utterance;
    this.synth.speak(utterance);
  }

  /**
   * Spell a word letter-by-letter, highlighting each letter, and then say the full word.
   * E.g., for "DOG" -> "D", "O", "G" ... "Dog!"
   */
  spellAndSpeak(
    word: string,
    onLetterActive?: (letter: string, index: number) => void,
    onWordActive?: () => void,
    onComplete?: () => void
  ) {
    if (!this.synth) {
      onWordActive?.();
      onComplete?.();
      return;
    }

    this.synth.cancel();
    this.loadVoice();

    const cleanWord = word.trim().toUpperCase();
    const letters = cleanWord.split("");
    let index = 0;

    const speakNextLetter = () => {
      if (index < letters.length) {
        const letter = letters[index];
        onLetterActive?.(letter, index);

        // Standard letter pronunciation (A, B, C...)
        const utterance = new SpeechSynthesisUtterance(letter);
        utterance.lang = "en-US";
        if (this.voice) utterance.voice = this.voice;
        utterance.rate = 0.7; // Slower for letters
        utterance.pitch = 1.15;

        utterance.onend = () => {
          this.activeUtterance = null;
          index++;
          // Pause slightly between letters for comprehension
          setTimeout(speakNextLetter, 400);
        };

        utterance.onerror = () => {
          this.activeUtterance = null;
          index++;
          speakNextLetter();
        };

        this.activeUtterance = utterance;
        this.synth!.speak(utterance);
      } else {
        // After spelling, say the full word
        setTimeout(() => {
          onWordActive?.();
          this.speak(
            word,
            undefined,
            () => {
              onComplete?.();
            }
          );
        }, 500);
      }
    };

    speakNextLetter();
  }

  stop() {
    if (this.synth) {
      this.synth.cancel();
    }
  }
}

export const speechService = new SpeechService();
