export type JlptLevel = "n5" | "n4" | "n3" | "n2" | "n1";

export type ReadingMode = "furigana" | "romaji";

export type ThemeMode = "system" | "light" | "dark";

export type SpeechGender = "female" | "male";

export interface KanjiExample {
  w: string;
  f: string;
  r: string;
  m: string;
}

export interface KanjiWord {
  id: string;
  k: string;
  f: string;
  r: string;
  m: string[];
  kind: "kanji" | "word";
  on?: string[];
  kun?: string[];
  examples?: KanjiExample[];
}

export interface ListeningTurn {
  speaker: "female" | "male";
  text: string;
  furigana: string;
  romaji: string;
  meaningId: string;
  audioUrl: string;
}

export interface ListeningOptionReading {
  furigana: string;
  romaji: string;
}

export interface ListeningQuestion {
  id: string;
  level: "N5" | "N4" | "N3";
  dialogue: ListeningTurn[];
  questionText: string;
  questionFurigana: string;
  questionRomaji: string;
  questionMeaningId: string;
  questionAudioUrl: string;
  options: string[];
  optionReadings?: ListeningOptionReading[];
  answerIndex: number;
  explanationId: string;
}
