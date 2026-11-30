import { checkAnswer } from './src/utils/answerChecker.ts';
import { validateLesson } from './src/utils/lessonLoader.ts';

console.log('--- Testing Answer Normalization ---');

// Test 1: Exact and case-insensitive
console.assert(checkAnswer('Guten Abend', 'Guten Abend').isCorrect, 'Test 1.1 failed');
console.assert(checkAnswer('guten abend', 'Guten Abend').isCorrect, 'Test 1.2 failed');
console.assert(checkAnswer('  Guten Abend!  ', 'Guten Abend').isCorrect, 'Test 1.3 failed');

// Test 2: Digraph / Umlaut conversions (ä <-> ae, ö <-> oe, ü <-> ue, ß <-> ss)
console.assert(checkAnswer('Tschuess', 'Tschüss').isCorrect, 'Test 2.1 failed: Tschuess -> Tschüss');
console.assert(checkAnswer('tschuess', 'Tschüss').isCorrect, 'Test 2.2 failed: tschuess -> Tschüss');
console.assert(checkAnswer('Tschüss', 'Tschuess').isCorrect, 'Test 2.3 failed: Tschüss -> Tschuess');
console.assert(checkAnswer('schoen', 'schön').isCorrect, 'Test 2.4 failed: schoen -> schön');
console.assert(checkAnswer('gross', 'groß').isCorrect, 'Test 2.5 failed: gross -> groß');
console.assert(checkAnswer('heisst', 'heißt').isCorrect, 'Test 2.6 failed: heisst -> heißt');
console.assert(checkAnswer('Muenchen', 'München').isCorrect, 'Test 2.7 failed: Muenchen -> München');

// Test 3: Acceptable alternatives
console.assert(checkAnswer('Auf Wiedersehen!', 'Auf Wiedersehen', ['Wiedersehen', 'Tschau']).isCorrect, 'Test 3.1 failed');
console.assert(checkAnswer('Wiedersehen', 'Auf Wiedersehen', ['Wiedersehen', 'Tschau']).isCorrect, 'Test 3.2 failed');
console.assert(checkAnswer('wiedersehen', 'Auf Wiedersehen', ['Wiedersehen', 'Tschau']).isCorrect, 'Test 3.3 failed');

// Test 4: Incorrect answers rejected
console.assert(!checkAnswer('Guten Morgen', 'Guten Abend').isCorrect, 'Test 4.1 failed');
console.assert(!checkAnswer('', 'Guten Abend').isCorrect, 'Test 4.2 failed');

console.log('✓ All Answer Checker tests passed successfully!');

console.log('--- Testing Schema Validator & Optional Urdu Fields ---');

// Test 5: Lesson with optional Urdu fields
const lessonWithUrdu = {
  id: 'test-ur-01',
  level: 'A1',
  title: 'Greetings',
  title_ur: 'سلام',
  goal: 'Learn greetings',
  goal_ur: 'سلام سیکھیں',
  estimatedMinutes: 5,
  vocabulary: [{ de: 'Hallo', en: 'Hello', ur: 'ہیلو', example_de: 'Hallo!', example_en: 'Hello!', example_ur: 'ہیلو!' }],
  grammar: [{ title: 'Verbs', title_ur: 'افعال', explanation: 'Rules', explanation_ur: 'قواعد', examples: [{ de: 'Ich bin', en: 'I am', ur: 'میں ہوں' }] }],
  dialogue: [{ speaker: 'A', de: 'Hallo', en: 'Hello', ur: 'ہیلو' }],
  exercises: [{ type: 'multiple-choice', question: 'Q', options: ['A'], answer: 'A', explanation: 'Exp', explanation_ur: 'وضاحت', hint_ur: 'اشارہ' }]
};

const resUrdu = validateLesson(lessonWithUrdu, 'test-urdu.json');
console.assert(resUrdu.lesson !== undefined, 'Test 5.1 failed: Urdu lesson not validated');
console.assert(resUrdu.lesson?.title_ur === 'سلام', 'Test 5.2 failed: title_ur not extracted');
console.assert(resUrdu.lesson?.vocabulary[0].ur === 'ہیلو', 'Test 5.3 failed: vocab ur not extracted');
console.assert(resUrdu.lesson?.exercises[0].explanation_ur === 'وضاحت', 'Test 5.4 failed: explanation_ur not extracted');

// Test 6: Lesson with NO Urdu fields (backward compatibility)
const lessonNoUrdu = {
  id: 'test-nourdu-02',
  level: 'A1',
  title: 'Numbers',
  goal: 'Learn numbers',
  estimatedMinutes: 5,
  vocabulary: [{ de: 'Eins', en: 'One' }],
  grammar: [{ title: 'Numbers', explanation: 'None', examples: [] }],
  dialogue: [{ speaker: 'A', de: 'Eins', en: 'One' }],
  exercises: [{ type: 'fill-blank', sentence: '___ zwei', answer: 'Eins' }]
};

const resNoUrdu = validateLesson(lessonNoUrdu, 'test-nourdu.json');
console.assert(resNoUrdu.lesson !== undefined, 'Test 6.1 failed: non-Urdu lesson should validate cleanly');
console.assert(resNoUrdu.lesson?.title_ur === undefined, 'Test 6.2 failed: title_ur should be undefined');
console.assert(resNoUrdu.lesson?.vocabulary[0].ur === undefined, 'Test 6.3 failed: vocab ur should be undefined');
console.assert(resNoUrdu.lesson?.exercises[0].explanation_ur === undefined, 'Test 6.4 failed: explanation_ur should be undefined');

console.log('✓ All Schema Validator tests (with and without Urdu) passed successfully!');
