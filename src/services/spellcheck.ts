/**
 * Spellcheck Service
 * Uses a dictionary-based approach with common misspellings and suggestions
 */

// Common misspellings and their corrections
const COMMON_MISSPELLINGS: Record<string, string[]> = {
  'teh': ['the'],
  'recieve': ['receive'],
  'occured': ['occurred'],
  'seperate': ['separate'],
  'definately': ['definitely'],
  'accomodate': ['accommodate'],
  'occurence': ['occurrence'],
  'untill': ['until'],
  'thier': ['their', 'there'],
  'wierd': ['weird'],
  'beleive': ['believe'],
  'freind': ['friend'],
  'acheive': ['achieve'],
  'begining': ['beginning'],
  'calender': ['calendar'],
  'collegue': ['colleague'],
  'commitee': ['committee'],
  'concious': ['conscious'],
  'embarass': ['embarrass'],
  'enviroment': ['environment'],
  'existance': ['existence'],
  'familar': ['familiar'],
  'finaly': ['finally'],
  'flourescent': ['fluorescent'],
  'foriegn': ['foreign'],
  'fourty': ['forty'],
  'goverment': ['government'],
  'grammer': ['grammar'],
  'harrass': ['harass'],
  'humourous': ['humorous'],
  'immediatly': ['immediately'],
  'independant': ['independent'],
  'knowlege': ['knowledge'],
  'liason': ['liaison'],
  'libary': ['library'],
  'lisence': ['license'],
  'maintainance': ['maintenance'],
  'millenium': ['millennium'],
  'mispell': ['misspell'],
  'neccessary': ['necessary'],
  'noticable': ['noticeable'],
  'occassion': ['occasion'],
  'paralell': ['parallel'],
  'pasttime': ['pastime'],
  'persistant': ['persistent'],
  'posession': ['possession'],
  'prefered': ['preferred'],
  'priviledge': ['privilege'],
  'pronounciation': ['pronunciation'],
  'publically': ['publicly'],
  'realy': ['really'],
  'reccomend': ['recommend'],
  'refered': ['referred'],
  'relevent': ['relevant'],
  'rythm': ['rhythm'],
  'similiar': ['similar'],
  'successfull': ['successful'],
  'suprise': ['surprise'],
  'tommorow': ['tomorrow'],
  'truely': ['truly'],
  'tyrany': ['tyranny'],
  'unfortunatly': ['unfortunately'],
  'vaccuum': ['vacuum'],
  'wether': ['whether', 'weather'],
  'writting': ['writing'],
  'youre': ["you're", 'your'],
  'alot': ['a lot'],
  'shouldnt': ["shouldn't"],
  'couldnt': ["couldn't"],
  'wouldnt': ["wouldn't"],
  'dont': ["don't"],
  'wont': ["won't"],
  'cant': ["can't"],
  'isnt': ["isn't"],
  'arent': ["aren't"],
  'wasnt': ["wasn't"],
  'werent': ["weren't"],
  'hasnt': ["hasn't"],
  'havent': ["haven't"],
  'hadnt': ["hadn't"],
  'doesnt': ["doesn't"],
  'didnt': ["didn't"],
  'lets': ["let's"],
  'thats': ["that's"],
  'whats': ["what's"],
  'heres': ["here's"],
  'theres': ["there's"],
  'wheres': ["where's"],
  'its': ["it's", 'its'],
  'ive': ["I've"],
  'youve': ["you've"],
  'weve': ["we've"],
  'theyve': ["they've"],
  'ill': ["I'll"],
  'youll': ["you'll"],
  'well': ["we'll", 'well'],
  'theyll': ["they'll"],
  'im': ["I'm"],
};

// Basic English word list for validation (subset - in production, use a full dictionary)
const VALID_WORDS = new Set([
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i',
  'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at',
  'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she',
  'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what',
  'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me',
  'when', 'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take',
  'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other',
  'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also',
  'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way',
  'even', 'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us',
  'is', 'are', 'was', 'were', 'been', 'being', 'has', 'had', 'does', 'did',
  'doing', 'done', 'said', 'says', 'saying', 'made', 'making', 'got', 'getting',
  'went', 'going', 'gone', 'came', 'coming', 'took', 'taking', 'taken',
  'saw', 'seeing', 'seen', 'knew', 'knowing', 'known', 'thought', 'thinking',
  'found', 'finding', 'gave', 'giving', 'given', 'told', 'telling',
  'asked', 'asking', 'used', 'using', 'tried', 'trying', 'called', 'calling',
  'needed', 'needing', 'felt', 'feeling', 'become', 'becoming', 'became',
  'left', 'leaving', 'put', 'putting', 'meant', 'meaning', 'kept', 'keeping',
  'let', 'letting', 'began', 'beginning', 'begun', 'seemed', 'seeming',
  'helped', 'helping', 'showed', 'showing', 'shown', 'heard', 'hearing',
  'played', 'playing', 'ran', 'running', 'moved', 'moving', 'lived', 'living',
  'believed', 'believing', 'held', 'holding', 'brought', 'bringing',
  'happened', 'happening', 'wrote', 'writing', 'written', 'provided', 'providing',
  'sat', 'sitting', 'stood', 'standing', 'lost', 'losing', 'paid', 'paying',
  'met', 'meeting', 'included', 'including', 'continued', 'continuing',
  'set', 'setting', 'learned', 'learning', 'changed', 'changing',
  'led', 'leading', 'understood', 'understanding', 'watched', 'watching',
  'followed', 'following', 'stopped', 'stopping', 'created', 'creating',
  'spoke', 'speaking', 'spoken', 'read', 'reading', 'allowed', 'allowing',
  'added', 'adding', 'spent', 'spending', 'grew', 'growing', 'grown',
  'opened', 'opening', 'walked', 'walking', 'won', 'winning', 'offered', 'offering',
  'remembered', 'remembering', 'loved', 'loving', 'considered', 'considering',
  'appeared', 'appearing', 'bought', 'buying', 'waited', 'waiting',
  'served', 'serving', 'died', 'dying', 'sent', 'sending', 'expected', 'expecting',
  'built', 'building', 'stayed', 'staying', 'fell', 'falling', 'fallen',
  'cut', 'cutting', 'reached', 'reaching', 'killed', 'killing',
  'remained', 'remaining', 'suggested', 'suggesting', 'raised', 'raising',
  'passed', 'passing', 'sold', 'selling', 'required', 'requiring',
  'reported', 'reporting', 'decided', 'deciding', 'pulled', 'pulling',
  // Common words
  'chapter', 'book', 'story', 'character', 'scene', 'dialogue', 'plot',
  'manuscript', 'author', 'writer', 'novel', 'fiction', 'narrative',
  'paragraph', 'sentence', 'word', 'page', 'draft', 'edit', 'revision',
  'prologue', 'epilogue', 'introduction', 'conclusion', 'beginning', 'ending',
  'hero', 'villain', 'protagonist', 'antagonist', 'conflict', 'resolution',
  'setting', 'theme', 'tone', 'voice', 'style', 'genre', 'literary',
  'dialogue', 'monologue', 'description', 'action', 'emotion', 'feeling',
  'love', 'hate', 'fear', 'hope', 'dream', 'nightmare', 'memory', 'future',
  'past', 'present', 'moment', 'instant', 'forever', 'never', 'always',
  'sometimes', 'often', 'rarely', 'usually', 'generally', 'specifically',
  'however', 'therefore', 'moreover', 'furthermore', 'nevertheless',
  'although', 'though', 'despite', 'unless', 'until', 'while', 'whereas',
  'whether', 'either', 'neither', 'both', 'each', 'every', 'all', 'none',
  'few', 'many', 'much', 'more', 'most', 'less', 'least', 'several',
  'another', 'other', 'same', 'different', 'such', 'own', 'next', 'last',
  'long', 'great', 'little', 'old', 'young', 'right', 'wrong', 'high', 'low',
  'early', 'late', 'hard', 'easy', 'far', 'near', 'fast', 'slow',
  'strong', 'weak', 'full', 'empty', 'hot', 'cold', 'warm', 'cool',
  'dark', 'light', 'bright', 'dim', 'loud', 'quiet', 'soft', 'rough',
  'smooth', 'sharp', 'dull', 'thick', 'thin', 'wide', 'narrow', 'deep', 'shallow',
  'beautiful', 'ugly', 'pretty', 'handsome', 'lovely', 'wonderful', 'terrible',
  'amazing', 'incredible', 'fantastic', 'excellent', 'perfect', 'horrible',
  'awful', 'strange', 'weird', 'normal', 'usual', 'common', 'rare', 'unique',
  'special', 'important', 'necessary', 'possible', 'impossible', 'certain',
  'sure', 'clear', 'obvious', 'apparent', 'evident', 'visible', 'hidden',
  'secret', 'public', 'private', 'personal', 'general', 'particular',
  'specific', 'exact', 'precise', 'accurate', 'correct', 'true', 'false',
  'real', 'fake', 'genuine', 'original', 'natural', 'artificial',
  'simple', 'complex', 'complicated', 'difficult', 'easy', 'basic', 'advanced',
  'modern', 'ancient', 'traditional', 'classic', 'contemporary', 'current',
  'recent', 'previous', 'former', 'latter', 'final', 'initial', 'primary',
  'secondary', 'main', 'major', 'minor', 'central', 'essential', 'fundamental',
  'house', 'home', 'room', 'door', 'window', 'wall', 'floor', 'ceiling',
  'table', 'chair', 'bed', 'desk', 'lamp', 'book', 'paper', 'pen', 'pencil',
  'water', 'food', 'drink', 'coffee', 'tea', 'bread', 'meat', 'fruit',
  'car', 'bus', 'train', 'plane', 'boat', 'ship', 'road', 'street', 'path',
  'city', 'town', 'village', 'country', 'world', 'earth', 'sun', 'moon', 'star',
  'sky', 'cloud', 'rain', 'snow', 'wind', 'storm', 'fire', 'ice',
  'tree', 'flower', 'grass', 'plant', 'animal', 'bird', 'fish', 'dog', 'cat',
  'man', 'woman', 'child', 'boy', 'girl', 'baby', 'adult', 'person', 'people',
  'family', 'friend', 'mother', 'father', 'sister', 'brother', 'son', 'daughter',
  'husband', 'wife', 'parent', 'teacher', 'student', 'doctor', 'nurse',
  'eye', 'ear', 'nose', 'mouth', 'face', 'head', 'hand', 'arm', 'leg', 'foot',
  'heart', 'mind', 'body', 'soul', 'spirit', 'brain', 'blood', 'bone',
  'name', 'number', 'letter', 'word', 'line', 'point', 'part', 'place',
  'thing', 'fact', 'idea', 'thought', 'question', 'answer', 'problem', 'solution',
  'reason', 'cause', 'effect', 'result', 'end', 'start', 'middle',
  'morning', 'afternoon', 'evening', 'night', 'today', 'tomorrow', 'yesterday',
  'week', 'month', 'year', 'decade', 'century', 'second', 'minute', 'hour',
  'spring', 'summer', 'autumn', 'fall', 'winter', 'season',
  'red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink', 'brown',
  'black', 'white', 'gray', 'grey', 'gold', 'silver',
  'yes', 'no', 'maybe', 'perhaps', 'probably', 'certainly', 'definitely',
  'please', 'thank', 'thanks', 'sorry', 'excuse', 'hello', 'goodbye', 'hi', 'bye',
  'ok', 'okay', 'yeah', 'yep', 'nope', 'sure', 'fine', 'great', 'good', 'bad',
]);

// Calculate Levenshtein distance for suggestions
function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

// Generate suggestions based on edit distance
function generateSuggestions(word: string, maxSuggestions: number = 5): string[] {
  const lowerWord = word.toLowerCase();
  
  // First check common misspellings
  if (COMMON_MISSPELLINGS[lowerWord]) {
    return COMMON_MISSPELLINGS[lowerWord];
  }

  // Find similar words from dictionary
  const suggestions: { word: string; distance: number }[] = [];
  
  for (const validWord of VALID_WORDS) {
    // Only consider words within reasonable length difference
    if (Math.abs(validWord.length - lowerWord.length) > 2) continue;
    
    const distance = levenshteinDistance(lowerWord, validWord);
    if (distance <= 2) {
      suggestions.push({ word: validWord, distance });
    }
  }

  // Sort by distance and return top suggestions
  suggestions.sort((a, b) => a.distance - b.distance);
  
  // Preserve original case if word was capitalized
  const preserveCase = word[0] === word[0].toUpperCase();
  
  return suggestions
    .slice(0, maxSuggestions)
    .map(s => preserveCase ? s.word.charAt(0).toUpperCase() + s.word.slice(1) : s.word);
}

// Check if a word is misspelled
export function isWordMisspelled(word: string): boolean {
  // Clean the word
  const cleanWord = word.toLowerCase().replace(/[^a-z']/g, '');
  
  // Skip very short words or empty
  if (!cleanWord || cleanWord.length < 2) return false;
  
  // Skip words that are all caps (likely acronyms)
  if (word === word.toUpperCase() && word.length > 1) return false;
  
  // Check if it's a known misspelling
  if (COMMON_MISSPELLINGS[cleanWord]) return true;
  
  // Check if it's in the valid word list
  if (VALID_WORDS.has(cleanWord)) return false;
  
  // Check common word endings - try to find the base word
  const suffixes = ['ing', 'ed', 's', 'es', 'ly', 'er', 'est', 'ness', 'ment', 'tion', 'sion', 'able', 'ible', 'ful', 'less', 'ous', 'ive', 'al', 'ial'];
  
  for (const suffix of suffixes) {
    if (cleanWord.endsWith(suffix)) {
      const baseWord = cleanWord.slice(0, -suffix.length);
      if (VALID_WORDS.has(baseWord)) return false;
      // Try adding back common letters that get dropped
      if (VALID_WORDS.has(baseWord + 'e')) return false;
      if (baseWord.length > 2 && baseWord[baseWord.length - 1] === baseWord[baseWord.length - 2]) {
        // Double letter reduction (e.g., running -> run)
        if (VALID_WORDS.has(baseWord.slice(0, -1))) return false;
      }
    }
  }
  
  // Check for possessives
  if (cleanWord.endsWith("'s") || cleanWord.endsWith("s'")) {
    const baseWord = cleanWord.replace(/'s$/, '').replace(/s'$/, '');
    if (VALID_WORDS.has(baseWord)) return false;
  }
  
  // For longer words not in our dictionary, be conservative
  // Only flag if it's a known misspelling pattern or very short
  if (cleanWord.length > 5) return false;
  
  return true;
}

// Get spelling suggestions for a word
export function getSpellingSuggestions(word: string): string[] {
  const cleanWord = word.replace(/[^a-zA-Z']/g, '');
  if (!cleanWord) return [];
  
  return generateSuggestions(cleanWord);
}

export interface SpellCheckResult {
  word: string;
  start: number;
  end: number;
  suggestions: string[];
}

// Check text for spelling errors
export function checkTextSpelling(text: string): SpellCheckResult[] {
  const results: SpellCheckResult[] = [];
  const wordRegex = /\b[a-zA-Z']+\b/g;
  let match;

  while ((match = wordRegex.exec(text)) !== null) {
    const word = match[0];
    if (isWordMisspelled(word)) {
      results.push({
        word,
        start: match.index,
        end: match.index + word.length,
        suggestions: getSpellingSuggestions(word),
      });
    }
  }

  return results;
}

// Add a word to the valid word set (custom dictionary)
let customDictionary = new Set<string>();

export function addToCustomDictionary(word: string): void {
  customDictionary.add(word.toLowerCase());
}

export function removeFromCustomDictionary(word: string): void {
  customDictionary.delete(word.toLowerCase());
}

export function isInCustomDictionary(word: string): boolean {
  return customDictionary.has(word.toLowerCase());
}

export function loadCustomDictionary(): void {
  try {
    const stored = localStorage.getItem('slate-custom-dictionary');
    if (stored) {
      const words = JSON.parse(stored);
      customDictionary = new Set(words);
    }
  } catch (err) {
    console.error('Failed to load custom dictionary:', err);
  }
}

export function saveCustomDictionary(): void {
  try {
    localStorage.setItem('slate-custom-dictionary', JSON.stringify([...customDictionary]));
  } catch (err) {
    console.error('Failed to save custom dictionary:', err);
  }
}

// Enhanced check that includes custom dictionary
export function isWordMisspelledWithCustomDict(word: string): boolean {
  if (isInCustomDictionary(word)) return false;
  return isWordMisspelled(word);
}
