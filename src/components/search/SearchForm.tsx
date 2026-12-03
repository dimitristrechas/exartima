'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';

import type { Suggestion } from '@/search/suggest';

import styles from './SearchForm.module.css';

type SearchFormProps = {
  defaultValue?: string;
  variant?: 'hero' | 'inline';
};

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | undefined {
  if (typeof window === 'undefined') {
    return undefined;
  }
  const globalWindow = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return globalWindow.SpeechRecognition ?? globalWindow.webkitSpeechRecognition;
}

function MicIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
      <path
        d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
      <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />
    </svg>
  );
}

export function SearchForm({ defaultValue = '', variant = 'inline' }: SearchFormProps) {
  const router = useRouter();
  const isHero = variant === 'hero';
  const inputId = useId();
  const listboxId = `${inputId}-listbox`;
  const optionId = (index: number) => `${inputId}-option-${index}`;

  const [query, setQuery] = useState(defaultValue);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const comboboxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSupported(getSpeechRecognitionConstructor() !== undefined);
  }, []);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const response = await fetch(`/api/search-suggestions?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error('suggestions request failed');
        }
        const data = (await response.json()) as { suggestions: Suggestion[] };
        setSuggestions(data.suggestions);
        if (data.suggestions.length > 0) {
          setOpen(true);
        }
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          setSuggestions([]);
          setOpen(false);
        }
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      abortControllerRef.current?.abort();
    };
  }, [query]);

  useEffect(() => {
    function handleMouseDown(event: MouseEvent) {
      if (comboboxRef.current && !comboboxRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleMouseDown);
    return () => document.removeEventListener('mousedown', handleMouseDown);
  }, []);

  function applyTranscript(value: string) {
    setTranscript(value);
    setQuery(value);
    const input = inputRef.current;
    if (input) {
      input.value = value;
    }
  }

  function stopListening() {
    recognitionRef.current?.stop();
  }

  function startListening() {
    const SpeechRecognition = getSpeechRecognitionConstructor();
    if (!SpeechRecognition) {
      return;
    }

    if (recognitionRef.current) {
      recognitionRef.current.abort();
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'el-GR';
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      let final = '';
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0].transcript;
        if (result.isFinal) {
          final += text;
        } else {
          interim += text;
        }
      }
      applyTranscript(final || interim);
    };

    recognition.onerror = () => {
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
      setListening(true);
      applyTranscript('');
    } catch {
      setListening(false);
    }
  }

  function toggleListening() {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  }

  function selectSuggestion(suggestion: Suggestion) {
    setOpen(false);
    setActiveIndex(-1);
    router.push(`/parts/${suggestion.slug}`);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!open || suggestions.length === 0) {
      if (event.key === 'ArrowDown' && suggestions.length > 0) {
        event.preventDefault();
        setOpen(true);
        setActiveIndex(0);
      }
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex((index) => Math.min(index + 1, suggestions.length - 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex((index) => Math.max(index - 1, 0));
        break;
      case 'Enter':
        if (activeIndex >= 0) {
          event.preventDefault();
          selectSuggestion(suggestions[activeIndex]);
        }
        break;
      case 'Escape':
        event.preventDefault();
        setOpen(false);
        setActiveIndex(-1);
        break;
      case 'Tab':
        setOpen(false);
        setActiveIndex(-1);
        break;
    }
  }

  const showSuggestions = open && suggestions.length > 0;

  return (
    <search>
      <form action="/search" method="get" className={isHero ? styles.hero : styles.inline}>
        <div ref={comboboxRef} className={styles.combobox}>
          <div className={styles.field}>
            <label htmlFor={inputId} className={styles.label}>
              Αναζήτηση εξαρτήματος ή όρου συνεργείου
            </label>
            <input
              ref={inputRef}
              id={inputId}
              type="search"
              name="q"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(-1);
              }}
              onKeyDown={handleKeyDown}
              placeholder={
                isHero ? 'π.χ. μπουζί ή τακάκια' : 'Ψάξε εξάρτημα ή όρο που άκουσες στο συνεργείο…'
              }
              className={styles.input}
              autoComplete="off"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={showSuggestions}
              aria-controls={listboxId}
              aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
            />
            {supported && (
              <button
                type="button"
                className={styles.mic}
                onClick={toggleListening}
                aria-label={listening ? 'Τέλος φωνητικής αναζήτησης' : 'Φωνητική αναζήτηση'}
                aria-pressed={listening}
              >
                {listening ? <StopIcon /> : <MicIcon />}
              </button>
            )}
          </div>
          {showSuggestions && (
            <div id={listboxId} role="listbox" className={styles.listbox}>
              {suggestions.map((suggestion, index) => (
                <div
                  key={suggestion.slug}
                  id={optionId(index)}
                  role="option"
                  tabIndex={-1}
                  aria-selected={activeIndex === index}
                  className={activeIndex === index ? styles.activeOption : styles.option}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    selectSuggestion(suggestion);
                  }}
                  onMouseEnter={() => setActiveIndex(index)}
                >
                  {suggestion.name}
                </div>
              ))}
            </div>
          )}
          <div className={styles.liveRegion} aria-live="polite" aria-atomic="true">
            {showSuggestions ? `${suggestions.length} προτάσεις` : ''}
          </div>
        </div>
        <button type="submit" className={styles.button}>
          Αναζήτηση
        </button>
      </form>
      {transcript && (
        <p className={styles.transcript} aria-live="polite" aria-atomic="true">
          Άκουσα: «{transcript}». Πάτησε Αναζήτηση για να συνεχίσεις.
        </p>
      )}
    </search>
  );
}
