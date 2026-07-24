import { ListeningSection } from '../types';

export const OFFICIAL_SECTION_A: ListeningSection = {
  id: 'section-a-official',
  sectionTitle: 'SECTION A (Questions 11–15)',
  instructions: 'This is the Listening test, Section A. You will hear five short conversations. Listen carefully and write a word or a number for each answer.',
  audioPrompt: `Speaker 1: Section A (Questions 11 to 15). This is the Listening test, Section A. You will hear five short conversations. Listen carefully and write a word or a number for each answer.

Speaker 1: Question 11. How many pets does Mrs Brown have now?
Speaker 2: She used to have four dogs, but she gave two of them to her sister last year. Now she also has a new cat.

Speaker 1: Question 12. How many students are going on the school trip?
Speaker 2: Well, thirty students signed up at first, but five of them couldn't come because they were sick. So only twenty-five will go in the end.

Speaker 1: Question 13. I thought your birthday was in June.
Speaker 2: A lot of people think that, but it's actually in August. My sister's birthday is the one in June, not mine.

Speaker 1: Question 14. Where's the cat now?
Speaker 2: She was sleeping on the sofa a minute ago, but she just jumped down and ran under the table because she saw a mouse.

Speaker 1: Question 15. What time does she usually get up?
Speaker 2: She used to get up at seven, but now she gets up earlier, at six thirty, because she has swimming practice before school.

Speaker 1: This is the end of Section A.`,
  questions: [
    {
      id: 11,
      questionNumber: 11,
      questionText: 'How many pets does Mrs Brown have now?',
      contextHint: 'Count dogs and cats currently owned',
      speakerA: 'How many pets does Mrs Brown have now?',
      speakerB: 'She used to have four dogs, but she gave two of them to her sister last year. Now she also has a new cat.',
      fullDialogue: 'Speaker 1: How many pets does Mrs Brown have now?\nSpeaker 2: She used to have four dogs, but she gave two of them to her sister last year. Now she also has a new cat.',
      acceptedAnswers: ['3', 'three', '3 pets', 'three pets'],
      displayAnswer: '3 (or three)',
      explanation: 'Mrs Brown started with 4 dogs. She gave 2 dogs away (4 - 2 = 2 dogs remaining). Then she adopted 1 new cat (2 + 1 = 3 pets).',
      distractorsExplanation: '4 (initial number of dogs - past) and 2 (number of dogs given away to sister).'
    },
    {
      id: 12,
      questionNumber: 12,
      questionText: 'How many students are going on the school trip?',
      contextHint: 'Calculate total attending after illness',
      speakerA: 'How many students are going on the school trip?',
      speakerB: "Well, thirty students signed up at first, but five of them couldn't come because they were sick. So only twenty-five will go in the end.",
      fullDialogue: "Speaker 1: How many students are going on the school trip?\nSpeaker 2: Well, thirty students signed up at first, but five of them couldn't come because they were sick. So only twenty-five will go in the end.",
      acceptedAnswers: ['25', 'twenty-five', 'twenty five', '25 students'],
      displayAnswer: '25 (or twenty-five)',
      explanation: 'Thirty (30) students originally registered, but five (5) fell ill and canceled. Therefore, 30 - 5 = 25 students attend.',
      distractorsExplanation: '30 (initial number signed up) and 5 (students who fell sick).'
    },
    {
      id: 13,
      questionNumber: 13,
      questionText: "When is the speaker's birthday?",
      contextHint: 'Identify speaker’s birthday month, not her sister’s',
      speakerA: 'I thought your birthday was in June.',
      speakerB: "A lot of people think that, but it's actually in August. My sister's birthday is the one in June, not mine.",
      fullDialogue: "Speaker 1: I thought your birthday was in June.\nSpeaker 2: A lot of people think that, but it's actually in August. My sister's birthday is the one in June, not mine.",
      acceptedAnswers: ['August', 'august', 'Aug'],
      displayAnswer: 'August',
      explanation: 'Speaker B clarifies that although many confuse it, June is her sister’s birthday, whereas her own birthday is in August.',
      distractorsExplanation: 'June (the sister’s birthday).'
    },
    {
      id: 14,
      questionNumber: 14,
      questionText: "Where's the cat now?",
      contextHint: 'Target current location after chasing the mouse',
      speakerA: "Where's the cat now?",
      speakerB: 'She was sleeping on the sofa a minute ago, but she just jumped down and ran under the table because she saw a mouse.',
      fullDialogue: "Speaker 1: Where's the cat now?\nSpeaker 2: She was sleeping on the sofa a minute ago, but she just jumped down and ran under the table because she saw a mouse.",
      acceptedAnswers: ['under the table', 'under table', 'under table', 'under desk', 'table'],
      displayAnswer: 'under the table',
      explanation: 'The cat was previously sleeping on the sofa, but ran under the table after spotting a mouse.',
      distractorsExplanation: 'on the sofa (previous location a minute ago).'
    },
    {
      id: 15,
      questionNumber: 15,
      questionText: 'What time does she usually get up now?',
      contextHint: 'Note current wake-up time for swimming practice',
      speakerA: 'What time does she usually get up?',
      speakerB: 'She used to get up at seven, but now she gets up earlier, at six thirty, because she has swimming practice before school.',
      fullDialogue: 'Speaker 1: What time does she usually get up?\nSpeaker 2: She used to get up at seven, but now she gets up earlier, at six thirty, because she has swimming practice before school.',
      acceptedAnswers: ['6:30', '6.30', 'six thirty', 'six-thirty', '06:30', '6:30 am', '6:30am', 'half past six'],
      displayAnswer: '6:30 (or six thirty)',
      explanation: 'She used to get up at 7:00, but changed her routine to 6:30 to fit in swimming practice before school.',
      distractorsExplanation: '7:00 / seven o’clock (her old schedule).'
    }
  ]
};

export const OFFICIAL_SECTION_B: ListeningSection = {
  id: 'section-b-official',
  sectionTitle: 'SECTION B (Questions 16–20)',
  instructions: 'Now, Section B. Listen and choose the correct answer A, B, C or D.',
  audioPrompt: `Speaker 1: Section B (Questions 16 to 20). Now, Section B. Listen and choose the correct answer A, B, C or D.

Speaker 1: Question 16. Does Lan like Math best?
Speaker 2: She used to, but not anymore. Now she prefers Music because she's learning to play the piano.

Speaker 1: Question 17. Did Peter's family go to the zoo last weekend?
Speaker 2: They wanted to, but it started raining heavily in the morning, so they decided to visit the museum instead.

Speaker 1: Question 18. Is it sunny today?
Speaker 2: It was sunny early this morning, but look outside now — it's raining and windy.

Speaker 1: Question 19. Does Mary want to be a nurse when she grows up?
Speaker 2: Not exactly. She wants to become a doctor because she wants to help sick people, just like her mother.

Speaker 1: Question 20. Does Nam still go to school by bus?
Speaker 2: He used to take the bus, but now he goes by bike every morning because it's good exercise and it's faster too.

Speaker 1: This is the end of Section B. This is the end of the Listening test.`,
  questions: [
    {
      id: 16,
      questionNumber: 16,
      questionText: 'What subject does Lan prefer now?',
      contextHint: 'Notice what subject Lan prefers now versus in the past ("used to")',
      speakerA: 'Does Lan like Math best?',
      speakerB: "She used to, but not anymore. Now she prefers Music because she's learning to play the piano.",
      fullDialogue: "Speaker 1: Does Lan like Math best?\nSpeaker 2: She used to, but not anymore. Now she prefers Music because she's learning to play the piano.",
      acceptedAnswers: ['B', 'b', 'Music', 'music', 'B. Music', 'b. music'],
      displayAnswer: 'B (Music)',
      explanation: 'Lan used to like Math, but now she prefers Music because she is learning to play the piano.',
      distractorsExplanation: 'Math (Option A) was her favorite subject in the past ("used to"), not currently.',
      options: [
        { key: 'A', text: 'Math' },
        { key: 'B', text: 'Music' },
        { key: 'C', text: 'Art' },
        { key: 'D', text: 'English' },
      ],
    },
    {
      id: 17,
      questionNumber: 17,
      questionText: "Where did Peter's family go last weekend?",
      contextHint: 'Listen for their actual destination after plans changed due to rain',
      speakerA: "Did Peter's family go to the zoo last weekend?",
      speakerB: 'They wanted to, but it started raining heavily in the morning, so they decided to visit the museum instead.',
      fullDialogue: "Speaker 1: Did Peter's family go to the zoo last weekend?\nSpeaker 2: They wanted to, but it started raining heavily in the morning, so they decided to visit the museum instead.",
      acceptedAnswers: ['C', 'c', 'The museum', 'museum', 'the museum', 'C. The museum', 'To the museum'],
      displayAnswer: 'C (The museum)',
      explanation: 'They originally wanted to visit the zoo, but because of heavy rain they visited the museum instead.',
      distractorsExplanation: 'The zoo (Option A) was where they wanted to go, but they changed plans due to rain.',
      options: [
        { key: 'A', text: 'The zoo' },
        { key: 'B', text: 'The park' },
        { key: 'C', text: 'The museum' },
        { key: 'D', text: 'The cinema' },
      ],
    },
    {
      id: 18,
      questionNumber: 18,
      questionText: 'What is the weather like now?',
      contextHint: 'Distinguish between early morning weather and current weather outside',
      speakerA: 'Is it sunny today?',
      speakerB: "It was sunny early this morning, but look outside now — it's raining and windy.",
      fullDialogue: "Speaker 1: Is it sunny today?\nSpeaker 2: It was sunny early this morning, but look outside now — it's raining and windy.",
      acceptedAnswers: ['B', 'b', 'Raining and windy', 'raining and windy', 'B. Raining and windy'],
      displayAnswer: 'B (Raining and windy)',
      explanation: 'It was sunny earlier in the morning, but looking outside now, it is raining and windy.',
      distractorsExplanation: 'Sunny (Option A) was the weather earlier this morning, not right now.',
      options: [
        { key: 'A', text: 'Sunny' },
        { key: 'B', text: 'Raining and windy' },
        { key: 'C', text: 'Snowy and cold' },
        { key: 'D', text: 'Hot and humid' },
      ],
    },
    {
      id: 19,
      questionNumber: 19,
      questionText: 'What does Mary want to be when she grows up?',
      contextHint: 'Listen to her actual career ambition, not the questioner’s guess',
      speakerA: 'Does Mary want to be a nurse when she grows up?',
      speakerB: 'Not exactly. She wants to become a doctor because she wants to help sick people, just like her mother.',
      fullDialogue: 'Speaker 1: Does Mary want to be a nurse when she grows up?\nSpeaker 2: Not exactly. She wants to become a doctor because she wants to help sick people, just like her mother.',
      acceptedAnswers: ['C', 'c', 'A doctor', 'doctor', 'a doctor', 'C. A doctor'],
      displayAnswer: 'C (A doctor)',
      explanation: 'Speaker 2 corrects Speaker 1: Mary wants to be a doctor to help sick people, like her mother.',
      distractorsExplanation: 'A nurse (Option A) was asked by Speaker 1, but rejected ("Not exactly").',
      options: [
        { key: 'A', text: 'A nurse' },
        { key: 'B', text: 'A teacher' },
        { key: 'C', text: 'A doctor' },
        { key: 'D', text: 'A pilot' },
      ],
    },
    {
      id: 20,
      questionNumber: 20,
      questionText: 'How does Nam go to school now?',
      contextHint: 'Note his current mode of transport versus his former habit ("used to")',
      speakerA: 'Does Nam still go to school by bus?',
      speakerB: "He used to take the bus, but now he goes by bike every morning because it's good exercise and it's faster too.",
      fullDialogue: "Speaker 1: Does Nam still go to school by bus?\nSpeaker 2: He used to take the bus, but now he goes by bike every morning because it's good exercise and it's faster too.",
      acceptedAnswers: ['B', 'b', 'By bike', 'bike', 'by bike', 'B. By bike'],
      displayAnswer: 'B (By bike)',
      explanation: 'Nam used to travel by bus, but now goes by bike every morning because it is good exercise and faster.',
      distractorsExplanation: 'By bus (Option A) was his past routine ("used to take the bus").',
      options: [
        { key: 'A', text: 'By bus' },
        { key: 'B', text: 'By bike' },
        { key: 'C', text: 'On foot' },
        { key: 'D', text: 'By car' },
      ],
    },
  ],
};
