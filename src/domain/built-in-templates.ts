import type { ChapterTemplate } from './types';

export const BUILT_IN_TEMPLATES: ChapterTemplate[] = [
  // ===========================================================================
  // FICTION TEMPLATES
  // ===========================================================================

  // Fiction - Chapter Templates
  {
    id: 'fiction-chapter-standard',
    name: 'Standard Chapter',
    description: 'A basic chapter structure with opening, middle, and ending',
    category: 'chapter',
    format: 'fiction',
    content: `{{CHAPTER_TITLE}}

The scene opens with {{CHARACTER}} at {{LOCATION}}.

[Opening hook - draw the reader in]



[Rising action - build tension]



[Climax or turning point]



[Resolution or cliffhanger]

`,
    tags: ['structure', 'basic', 'novel'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'fiction-chapter-action',
    name: 'Action Chapter',
    description: 'Fast-paced action sequence template',
    category: 'chapter',
    format: 'fiction',
    content: `{{CHAPTER_TITLE}}

[Establish stakes - what's at risk?]

{{CHARACTER}} knew there was no turning back.

[The confrontation begins]



[Escalating tension - things get worse]



[The decisive moment]



[Aftermath - immediate consequences]

`,
    tags: ['action', 'tension', 'novel'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'fiction-chapter-flashback',
    name: 'Flashback Chapter',
    description: 'A chapter that takes the reader into the past',
    category: 'chapter',
    format: 'fiction',
    content: `{{CHAPTER_TITLE}}

{{CHARACTER}} remembered.

[Transition into the past - a sensory trigger]

---

[The memory unfolds - use past tense consistently]

[Key moment that shaped the character]

[Emotional core of the flashback]

---

[Return to present - what has this memory revealed?]

`,
    tags: ['flashback', 'memory', 'backstory'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // Fiction - Scene Templates
  {
    id: 'fiction-scene-dialogue',
    name: 'Dialogue Scene',
    description: 'A conversation between characters',
    category: 'dialogue',
    format: 'fiction',
    content: `{{LOCATION}} - {{TIME_OF_DAY}}

{{CHARACTER_1}} and {{CHARACTER_2}} faced each other.

"[Opening line]," {{CHARACTER_1}} said.

"[Response]," {{CHARACTER_2}} replied.

[Action beat - describe body language or movement]

"[Continue dialogue]"

[Internal thought or reaction]

"[Closing line that moves story forward]"

`,
    tags: ['dialogue', 'conversation', 'novel'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'fiction-scene-tension',
    name: 'Tension Scene',
    description: 'Build suspense and anticipation',
    category: 'scene',
    format: 'fiction',
    content: `[Set the atmosphere - lighting, sounds, mood]

{{CHARACTER}} sensed something was wrong.

[Physical sensations - heart racing, breath quickening]



[The threat reveals itself slowly]



[Moment of maximum tension]



[Release or escalation]

`,
    tags: ['tension', 'suspense', 'thriller'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'fiction-scene-romance',
    name: 'Romantic Scene',
    description: 'An intimate or romantic moment between characters',
    category: 'scene',
    format: 'fiction',
    content: `{{LOCATION}}

{{CHARACTER_1}} and {{CHARACTER_2}} were alone.

[The atmosphere - lighting, mood, setting details]

[Building tension - glances, proximity, unspoken words]

[The moment of connection - what shifts between them?]

[Dialogue that reveals vulnerability]

"[Meaningful line]," {{CHARACTER_1}} whispered.

[Physical and emotional response]

[Resolution - where does this leave them?]

`,
    tags: ['romance', 'intimate', 'relationship'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // Fiction - Opening Templates
  {
    id: 'fiction-opening-action',
    name: 'Action Opening',
    description: 'Start with immediate action',
    category: 'opening',
    format: 'fiction',
    content: `{{CHARACTER}} ran.

[Immediate physical action - no backstory yet]

[Sensory details - what do they see, hear, feel?]

[Stakes become clear in the moment]

`,
    tags: ['opening', 'action', 'hook'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'fiction-opening-atmosphere',
    name: 'Atmospheric Opening',
    description: 'Set the mood and tone',
    category: 'opening',
    format: 'fiction',
    content: `{{LOCATION}} had always been [adjective describing mood].

[Describe the setting with sensory details]

[Introduce a hint of what's to come]

{{CHARACTER}} [action that reveals character].

`,
    tags: ['opening', 'atmosphere', 'setting'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'fiction-opening-dialogue',
    name: 'Dialogue Opening',
    description: 'Start with compelling dialogue',
    category: 'opening',
    format: 'fiction',
    content: `"[Intriguing opening line that raises questions]," {{CHARACTER}} said.

[Brief context - just enough to orient the reader]

"[Response that deepens the mystery or conflict]"

`,
    tags: ['opening', 'dialogue', 'hook'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'fiction-opening-mystery',
    name: 'Mystery Opening',
    description: 'Begin with an intriguing question or discovery',
    category: 'opening',
    format: 'fiction',
    content: `The [body/object/letter] was found at {{LOCATION}} on a [day/time].

{{CHARACTER}} was the first to see it.

[What makes this discovery unusual or disturbing?]

[A detail that doesn't fit - the first clue]

[The question that will drive the story]

`,
    tags: ['opening', 'mystery', 'hook'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // Fiction - Ending Templates
  {
    id: 'fiction-ending-cliffhanger',
    name: 'Cliffhanger Ending',
    description: 'Leave readers wanting more',
    category: 'ending',
    format: 'fiction',
    content: `[Build to the moment]

{{CHARACTER}} reached for the [object/door/answer].

And then—

[Cut at the moment of maximum suspense]

`,
    tags: ['ending', 'cliffhanger', 'suspense'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'fiction-ending-emotional',
    name: 'Emotional Ending',
    description: 'End on an emotional note',
    category: 'ending',
    format: 'fiction',
    content: `[The moment of realization or change]

{{CHARACTER}} understood now.

[Internal reflection - what has changed?]

[Final image or thought that resonates]

`,
    tags: ['ending', 'emotional', 'character'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'fiction-ending-circular',
    name: 'Circular Ending',
    description: 'Echo the beginning to create resonance',
    category: 'ending',
    format: 'fiction',
    content: `{{CHARACTER}} returned to {{LOCATION}}.

[Echo an image or phrase from the opening]

[Show how things are the same - and different]

[The changed perspective or meaning]

[Final line that mirrors the opening with new significance]

`,
    tags: ['ending', 'circular', 'literary'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // Fiction - Description Templates
  {
    id: 'fiction-description-character',
    name: 'Character Introduction',
    description: 'Introduce a new character',
    category: 'description',
    format: 'fiction',
    content: `{{CHARACTER}} was [age descriptor] with [distinctive physical feature].

[What they're wearing or how they carry themselves]

[A detail that hints at their personality or history]

[How others react to them / first impression they give]

`,
    tags: ['description', 'character', 'introduction'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'fiction-description-location',
    name: 'Location Description',
    description: 'Describe a new location',
    category: 'description',
    format: 'fiction',
    content: `{{LOCATION}}

[Visual overview - what's the first thing noticed?]

[Sound and smell - what fills the air?]

[Texture and temperature - what's the feel of the space?]

[History or significance - why does this place matter?]

`,
    tags: ['description', 'setting', 'location'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // Fiction - Action Templates
  {
    id: 'fiction-action-fight',
    name: 'Fight Scene',
    description: 'Physical confrontation template',
    category: 'action',
    format: 'fiction',
    content: `[The trigger - what starts the fight?]

{{CHARACTER}} moved first.

[Quick, punchy sentences. Short paragraphs.]

[Focus on sensory details - impact, pain, adrenaline]

[The turning point]

[Resolution - who wins and at what cost?]

`,
    tags: ['action', 'fight', 'conflict'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'fiction-action-chase',
    name: 'Chase Scene',
    description: 'Pursuit sequence template',
    category: 'action',
    format: 'fiction',
    content: `{{CHARACTER}} ran.

[Establish the pursuer and the stakes]

[Obstacles and near-misses]

[A moment where escape seems impossible]

[The final push - desperation]

[Outcome - caught or escaped?]

`,
    tags: ['action', 'chase', 'tension'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // Fiction - Additional Scene Templates
  {
    id: 'fiction-scene-internal',
    name: 'Internal Monologue',
    description: 'Deep dive into a character\'s thoughts',
    category: 'scene',
    format: 'fiction',
    content: `{{CHARACTER}} sat alone.

[The triggering thought or memory]

[Stream of consciousness - let thoughts flow naturally]

[A question they're wrestling with]

[Conflicting emotions or desires]

[A realization or decision - or deeper confusion]

[Return to the external world]

`,
    tags: ['internal', 'thoughts', 'character'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'fiction-scene-revelation',
    name: 'Revelation Scene',
    description: 'A truth is revealed that changes everything',
    category: 'scene',
    format: 'fiction',
    content: `[Build up - {{CHARACTER}} is about to learn something]

[The moment of discovery - what do they see/hear/realize?]

[Physical reaction - the body responds before the mind]

[The implications sink in]

"[Dialogue if present - often minimal]"

[What this changes about everything they thought they knew]

[Immediate decision or action this revelation demands]

`,
    tags: ['revelation', 'twist', 'discovery'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'fiction-scene-quiet',
    name: 'Quiet Moment',
    description: 'A reflective pause between dramatic beats',
    category: 'scene',
    format: 'fiction',
    content: `{{LOCATION}} - [time that suggests stillness]

{{CHARACTER}} [simple, grounding action].

[Sensory details that slow the pace - textures, sounds, smells]

[A small, human moment - making tea, watching rain, etc.]

[Reflection without drama - what are they processing?]

[A subtle shift in understanding or acceptance]

[Gentle transition to what comes next]

`,
    tags: ['quiet', 'reflective', 'pacing'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'fiction-scene-confrontation',
    name: 'Confrontation Scene',
    description: 'Two characters face off in conflict',
    category: 'dialogue',
    format: 'fiction',
    content: `{{CHARACTER_1}} and {{CHARACTER_2}} finally faced each other.

[The tension before words - body language, positioning]

"[Opening accusation or challenge]," {{CHARACTER_1}} said.

[{{CHARACTER_2}}'s reaction - defensive, aggressive, or deflecting?]

"[Counter-argument or deflection]"

[Escalation - voices rise, truths emerge]

"[The line that cuts deepest]"

[The breaking point - what snaps?]

[Aftermath - what's been damaged or revealed?]

`,
    tags: ['confrontation', 'conflict', 'dialogue'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // Fiction - Chapter Templates
  {
    id: 'fiction-chapter-prologue',
    name: 'Prologue',
    description: 'Set up the story before Chapter 1',
    category: 'chapter',
    format: 'fiction',
    content: `PROLOGUE

[A scene from a different time/place/perspective than the main story]

[Establish tone and stakes without full context]

[A mystery, threat, or promise that will resonate later]

[End with something that makes the reader need to know more]

`,
    tags: ['prologue', 'opening', 'setup'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'fiction-chapter-epilogue',
    name: 'Epilogue',
    description: 'Wrap up after the main story concludes',
    category: 'chapter',
    format: 'fiction',
    content: `EPILOGUE

[Time jump - how much later is this?]

[Where are the characters now?]

[A scene that shows how things have changed]

[Resolution of a thread left hanging]

[Final image that captures the story's meaning]

`,
    tags: ['epilogue', 'ending', 'resolution'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // Fiction - Description Templates
  {
    id: 'fiction-description-worldbuilding',
    name: 'World-Building Description',
    description: 'Establish rules and details of your fictional world',
    category: 'description',
    format: 'fiction',
    content: `[The aspect of the world being revealed]

[How {{CHARACTER}} experiences or understands this]

[A specific detail that makes it feel real and lived-in]

[How ordinary people interact with this element]

[The implications - what does this mean for daily life?]

[A hint at the larger system or history behind it]

`,
    tags: ['worldbuilding', 'fantasy', 'scifi'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // ===========================================================================
  // NON-FICTION TEMPLATES
  // ===========================================================================

  // Non-Fiction - Chapter Templates
  {
    id: 'nonfiction-chapter-standard',
    name: 'Standard Chapter',
    description: 'A structured non-fiction chapter with clear sections',
    category: 'chapter',
    format: 'non-fiction',
    content: `{{CHAPTER_TITLE}}

[Opening hook - why should the reader care about this topic?]

[Thesis statement - what will this chapter prove or explore?]


## Background

[Context the reader needs to understand the topic]


## Main Content

[Key point 1 with supporting evidence]

[Key point 2 with examples]

[Key point 3 with analysis]


## Implications

[What does this mean for the reader?]


## Summary

[Recap of main points and transition to next chapter]

`,
    tags: ['structure', 'chapter', 'educational'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'nonfiction-chapter-howto',
    name: 'How-To Chapter',
    description: 'Step-by-step instructional chapter',
    category: 'chapter',
    format: 'non-fiction',
    content: `{{CHAPTER_TITLE}}

[Brief introduction - what will the reader learn to do?]

[Why this skill/process matters]


## What You'll Need

- [Requirement 1]
- [Requirement 2]
- [Requirement 3]


## Step 1: [First Action]

[Detailed explanation]

[Common mistakes to avoid]


## Step 2: [Second Action]

[Detailed explanation]

[Tips for success]


## Step 3: [Third Action]

[Detailed explanation]

[Variations or alternatives]


## Troubleshooting

[Common problems and solutions]


## Next Steps

[How to build on this skill]

`,
    tags: ['how-to', 'instructional', 'guide'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'nonfiction-chapter-case-study',
    name: 'Case Study Chapter',
    description: 'Deep dive into a specific example or story',
    category: 'chapter',
    format: 'non-fiction',
    content: `{{CHAPTER_TITLE}}

[Compelling introduction to the case]


## The Situation

[Background and context]

[The key players involved]

[The challenge or problem faced]


## The Approach

[What actions were taken?]

[The reasoning behind decisions]


## The Results

[What happened?]

[Measurable outcomes]


## Lessons Learned

[Key takeaway 1]

[Key takeaway 2]

[Key takeaway 3]


## How to Apply This

[Practical applications for the reader]

`,
    tags: ['case-study', 'example', 'analysis'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // Non-Fiction - Opening Templates
  {
    id: 'nonfiction-opening-anecdote',
    name: 'Anecdote Opening',
    description: 'Start with a compelling story',
    category: 'opening',
    format: 'non-fiction',
    content: `[Date/Time/Place of the anecdote]

[The scene - set it vividly]

[The key moment or turning point]

[What this story illustrates about your topic]

[Transition to your main thesis]

`,
    tags: ['opening', 'anecdote', 'story'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'nonfiction-opening-question',
    name: 'Question Opening',
    description: 'Begin with a thought-provoking question',
    category: 'opening',
    format: 'non-fiction',
    content: `[Provocative question that challenges assumptions]

[Why this question matters]

[What most people believe - the conventional wisdom]

[The surprising truth or counterpoint]

[Preview of what you'll explore]

`,
    tags: ['opening', 'question', 'hook'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'nonfiction-opening-statistic',
    name: 'Statistic Opening',
    description: 'Lead with a surprising fact or data',
    category: 'opening',
    format: 'non-fiction',
    content: `[Striking statistic or fact]

[Why this is surprising or significant]

[What this means for the reader]

[The question this raises]

[What you'll explore in this chapter/book]

`,
    tags: ['opening', 'statistics', 'data'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // Non-Fiction - Scene Templates (Narrative Non-Fiction)
  {
    id: 'nonfiction-scene-interview',
    name: 'Interview Scene',
    description: 'Present an interview in narrative form',
    category: 'scene',
    format: 'non-fiction',
    content: `[Setting - where the interview takes place]

[Description of the interviewee - appearance, demeanor]

[Opening exchange]

"[Question]," I asked.

[Their response - paraphrased or quoted]

[Your observations - body language, tone, environment]

"[Key quote that captures their perspective]"

[Reflection on what this reveals]

`,
    tags: ['interview', 'narrative', 'journalism'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'nonfiction-scene-memoir',
    name: 'Memoir Scene',
    description: 'A personal memory rendered as narrative',
    category: 'scene',
    format: 'non-fiction',
    content: `[When this took place - age, year, context]

[The setting - described through memory's lens]

[The key people present]

[What happened - the sequence of events]

[Dialogue - as remembered]

[What you felt in the moment]

[What you understand now that you didn't then]

`,
    tags: ['memoir', 'personal', 'narrative'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // Non-Fiction - Ending Templates
  {
    id: 'nonfiction-ending-calltoaction',
    name: 'Call to Action Ending',
    description: 'End with clear next steps for the reader',
    category: 'ending',
    format: 'non-fiction',
    content: `[Recap the key insight or transformation]

[Why action is important now]


## Your Next Steps

1. [Immediate action the reader can take]

2. [Short-term goal to work toward]

3. [Long-term vision to pursue]


[Final motivating thought]

`,
    tags: ['ending', 'action', 'motivational'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'nonfiction-ending-synthesis',
    name: 'Synthesis Ending',
    description: 'Bring together all major themes',
    category: 'ending',
    format: 'non-fiction',
    content: `[Return to the opening image or question]

[How our understanding has changed]

[Synthesis of key themes - how they connect]

[The broader implications]

[Final thought that resonates]

`,
    tags: ['ending', 'synthesis', 'conclusion'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // Non-Fiction - Description Templates
  {
    id: 'nonfiction-description-concept',
    name: 'Concept Explanation',
    description: 'Introduce and explain a complex idea',
    category: 'description',
    format: 'non-fiction',
    content: `## {{CONCEPT_NAME}}

[Simple, one-sentence definition]

[Analogy or metaphor to make it relatable]

[Why this concept matters]


### How It Works

[Break down the mechanism or process]

[Example that illustrates it in action]


### Common Misconceptions

[What people get wrong about this]

[The correct understanding]

`,
    tags: ['concept', 'explanation', 'educational'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'nonfiction-description-person',
    name: 'Person Profile',
    description: 'Introduce a real person in your narrative',
    category: 'description',
    format: 'non-fiction',
    content: `{{PERSON_NAME}} [title/role/claim to relevance]

[Physical description - distinctive features]

[Background - key facts that matter to your story]

[Their perspective or philosophy in their own words]

[Why they matter to your narrative]

[A telling detail or anecdote that captures them]

`,
    tags: ['profile', 'person', 'biography'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // Non-Fiction - Additional Chapter Templates
  {
    id: 'nonfiction-chapter-argument',
    name: 'Argument Chapter',
    description: 'Make a persuasive case for your position',
    category: 'chapter',
    format: 'non-fiction',
    content: `{{CHAPTER_TITLE}}

[The claim you're making - state it clearly]

[Why this matters to the reader]


## The Current Situation

[What most people believe or do]

[Why this is problematic]


## The Evidence

[Supporting point 1 with data/research]

[Supporting point 2 with examples]

[Supporting point 3 with expert opinion]


## Addressing Counterarguments

[The strongest objection to your position]

[Why this objection doesn't hold]


## The Path Forward

[What should change based on your argument]

[Concrete steps or recommendations]

`,
    tags: ['argument', 'persuasive', 'essay'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'nonfiction-chapter-compare',
    name: 'Compare & Contrast',
    description: 'Analyze similarities and differences between subjects',
    category: 'chapter',
    format: 'non-fiction',
    content: `{{CHAPTER_TITLE}}

[Introduction - what are we comparing and why?]


## Subject A: [Name]

[Key characteristics]

[Strengths]

[Limitations]


## Subject B: [Name]

[Key characteristics]

[Strengths]

[Limitations]


## Key Similarities

[Shared trait 1]

[Shared trait 2]


## Key Differences

[Difference 1 - how they diverge]

[Difference 2 - what this means]


## Analysis

[What the comparison reveals]

[When to choose one over the other]

`,
    tags: ['compare', 'contrast', 'analysis'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'nonfiction-chapter-listicle',
    name: 'List Chapter',
    description: 'Organized list format for tips, rules, or principles',
    category: 'chapter',
    format: 'non-fiction',
    content: `{{CHAPTER_TITLE}}: [Number] [Things/Ways/Rules/Principles]

[Brief introduction - why this list matters]


### 1. [First Item]

[Explanation]

[Example or application]


### 2. [Second Item]

[Explanation]

[Example or application]


### 3. [Third Item]

[Explanation]

[Example or application]


### 4. [Fourth Item]

[Explanation]

[Example or application]


### 5. [Fifth Item]

[Explanation]

[Example or application]


## Putting It Together

[How these items work together]

[Final thought on implementation]

`,
    tags: ['list', 'tips', 'principles'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'nonfiction-chapter-history',
    name: 'Historical Narrative',
    description: 'Tell the story of how something came to be',
    category: 'chapter',
    format: 'non-fiction',
    content: `{{CHAPTER_TITLE}}

[Set the scene - when and where does this story begin?]


## The Beginning

[The origins - what started it all?]

[The key figures involved]

[The context of the time]


## The Turning Point

[What changed?]

[The pivotal moment or decision]

[The forces at play]


## The Aftermath

[Immediate consequences]

[How it evolved over time]


## The Legacy

[What remains today]

[Why this history matters now]

`,
    tags: ['history', 'narrative', 'chronological'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // Non-Fiction - Additional Description Templates
  {
    id: 'nonfiction-description-quote',
    name: 'Quote Integration',
    description: 'Introduce and analyze a quotation',
    category: 'description',
    format: 'non-fiction',
    content: `[Context - who said this and when]

"[The quotation]"

[What makes this quote significant]

[Your analysis - what does it really mean?]

[How it connects to your broader argument]

[The implications for the reader]

`,
    tags: ['quote', 'citation', 'analysis'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'nonfiction-description-data',
    name: 'Data Presentation',
    description: 'Present and interpret research or statistics',
    category: 'description',
    format: 'non-fiction',
    content: `## The Research

[Source and methodology - who studied this and how?]

[The key finding or statistic]

[What this data shows]


## What It Means

[Interpretation - why is this significant?]

[Limitations - what doesn't this data tell us?]

[How this connects to your argument]


## The Takeaway

[What the reader should understand from this data]

`,
    tags: ['data', 'research', 'statistics'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // Non-Fiction - Scene Templates
  {
    id: 'nonfiction-scene-historical',
    name: 'Historical Scene',
    description: 'Recreate a moment from history narratively',
    category: 'scene',
    format: 'non-fiction',
    content: `[Date and location - ground the reader in time and place]

[The setting - what did this place look like then?]

[The key figure(s) - what were they doing?]

[The moment unfolds - based on historical record]

[What was said - documented dialogue or reasonable reconstruction]

[What happened next]

[Why this moment mattered - the historical significance]

`,
    tags: ['historical', 'narrative', 'reconstruction'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // ===========================================================================
  // SCREENPLAY TEMPLATES
  // ===========================================================================

  // Screenplay - Scene Templates
  {
    id: 'screenplay-scene-standard',
    name: 'Standard Scene',
    description: 'Basic screenplay scene format',
    category: 'scene',
    format: 'screenplay',
    content: `{{SCENE_NUMBER}}. {{INT_EXT}}. {{LOCATION}} - {{TIME_OF_DAY}}

[Scene description - what we see and hear]

                    {{CHARACTER_1}}
          [Dialogue line]

                    {{CHARACTER_2}}
          [Response]

[Action description]

                    {{CHARACTER_1}}
          [Dialogue continues]

`,
    tags: ['scene', 'screenplay', 'format'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'screenplay-scene-action',
    name: 'Action Scene',
    description: 'High-energy action sequence',
    category: 'action',
    format: 'screenplay',
    content: `{{SCENE_NUMBER}}. {{INT_EXT}}. {{LOCATION}} - {{TIME_OF_DAY}}

[Establish the space and the threat]

{{CHARACTER}} [action verb] [specific action].

[Quick cuts - short, punchy descriptions]

[Sound design cue - what we hear]

[The stakes visible in action]

[Escalation - things get worse]

[Climactic moment]

[Resolution beat]

`,
    tags: ['action', 'screenplay', 'sequence'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'screenplay-scene-dialogue',
    name: 'Dialogue Scene',
    description: 'Conversation-focused scene',
    category: 'dialogue',
    format: 'screenplay',
    content: `{{SCENE_NUMBER}}. {{INT_EXT}}. {{LOCATION}} - {{TIME_OF_DAY}}

[Brief scene setting]

                    {{CHARACTER_1}}
          [Opening line]

                    {{CHARACTER_2}}
          [Response]

[Action beat - physical behavior]

                    {{CHARACTER_1}}
          [Reaction/continuation]

                    {{CHARACTER_2}}
              (parenthetical)
          [Emotional delivery]

[Scene button - final image or line]

`,
    tags: ['dialogue', 'screenplay', 'conversation'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'screenplay-scene-montage',
    name: 'Montage Sequence',
    description: 'Series of short scenes showing passage of time',
    category: 'scene',
    format: 'screenplay',
    content: `MONTAGE - {{DESCRIPTION}}

A) {{LOCATION_1}} - [Brief image/action]

B) {{LOCATION_2}} - [Brief image/action]

C) {{LOCATION_3}} - [Brief image/action]

D) {{LOCATION_4}} - [Brief image/action]

END MONTAGE

`,
    tags: ['montage', 'screenplay', 'sequence'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // Screenplay - Opening Templates
  {
    id: 'screenplay-opening-cold',
    name: 'Cold Open',
    description: 'Jump straight into action before titles',
    category: 'opening',
    format: 'screenplay',
    content: `FADE IN:

1. EXT. {{LOCATION}} - {{TIME_OF_DAY}}

[Arresting visual that hooks the audience]

[Immediate tension or mystery]

{{CHARACTER}} [compelling action].

[The hook - what question does this raise?]

                                        SMASH CUT TO:

TITLE CARD: [Title]

`,
    tags: ['opening', 'cold-open', 'hook'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'screenplay-opening-establishing',
    name: 'Establishing Opening',
    description: 'Set the world before introducing characters',
    category: 'opening',
    format: 'screenplay',
    content: `FADE IN:

1. EXT. {{LOCATION}} - ESTABLISHING - {{TIME_OF_DAY}}

[Wide shot - the world of the story]

[Atmospheric details - what defines this place?]

[Sound design - what do we hear?]

2. {{INT_EXT}}. {{SPECIFIC_LOCATION}} - CONTINUOUS

[Move into the story world]

[First glimpse of {{CHARACTER}}]

[Action that reveals character]

`,
    tags: ['opening', 'establishing', 'world-building'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // Screenplay - Ending Templates
  {
    id: 'screenplay-ending-button',
    name: 'Button Ending',
    description: 'End on a strong final image or line',
    category: 'ending',
    format: 'screenplay',
    content: `[Final exchange or action]

                    {{CHARACTER}}
          [Final line - resonant or ironic]

[Final image - what do we see?]

[The emotion this leaves us with]

                                        FADE TO BLACK.

                         THE END

`,
    tags: ['ending', 'button', 'final'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'screenplay-ending-cliffhanger',
    name: 'Cliffhanger Ending',
    description: 'End on unresolved tension',
    category: 'ending',
    format: 'screenplay',
    content: `[Build to the reveal]

{{CHARACTER}} [action toward the discovery].

[The reveal - what do they see/learn?]

ON {{CHARACTER}} - [their reaction]

                    {{CHARACTER}}
          [Final line - shock, recognition, dread]

HOLD on their face as--

                                        SMASH TO BLACK.

                         TO BE CONTINUED...

`,
    tags: ['ending', 'cliffhanger', 'sequel'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // Screenplay - Description Templates
  {
    id: 'screenplay-description-character',
    name: 'Character Introduction',
    description: 'Introduce a character for the first time',
    category: 'description',
    format: 'screenplay',
    content: `{{CHARACTER_NAME}} ({{AGE}}), [one-line essence of who they are]. [Distinctive physical detail]. [What they're doing that reveals character].

`,
    tags: ['character', 'introduction', 'screenplay'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'screenplay-description-location',
    name: 'Location Description',
    description: 'Establish a new location',
    category: 'description',
    format: 'screenplay',
    content: `{{SCENE_NUMBER}}. {{INT_EXT}}. {{LOCATION}} - {{TIME_OF_DAY}}

[First impression - the defining visual]

[Key details that matter to the scene - only what camera sees]

[Atmosphere - lighting, sound, mood]

[What activity or state we find here]

`,
    tags: ['location', 'setting', 'screenplay'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // Screenplay - Additional Scene Templates
  {
    id: 'screenplay-scene-flashback',
    name: 'Flashback Scene',
    description: 'Transition into a memory or past event',
    category: 'scene',
    format: 'screenplay',
    content: `{{SCENE_NUMBER}}. {{INT_EXT}}. {{LOCATION}} - {{TIME_OF_DAY}}

[Present moment - trigger for the memory]

CLOSE ON {{CHARACTER}}'s face as--

                                        MATCH CUT TO:

{{SCENE_NUMBER}}. {{INT_EXT}}. {{PAST_LOCATION}} - {{PAST_TIME}} (FLASHBACK)

[The past unfolds - slightly different visual quality]

[The key memory playing out]

                    {{CHARACTER}}
          [Dialogue from the past]

[The crucial moment]

                                        MATCH CUT TO:

{{SCENE_NUMBER}}. {{INT_EXT}}. {{LOCATION}} - {{TIME_OF_DAY}} (PRESENT)

[Return to present - the impact of the memory]

`,
    tags: ['flashback', 'memory', 'transition'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'screenplay-scene-phone',
    name: 'Phone/Video Call',
    description: 'Scene with characters in different locations',
    category: 'dialogue',
    format: 'screenplay',
    content: `{{SCENE_NUMBER}}. INT. {{LOCATION_A}} - {{TIME_OF_DAY}}

{{CHARACTER_1}} [action with phone].

                    {{CHARACTER_1}}
          [Opening line]

INTERCUT WITH:

{{SCENE_NUMBER}}. INT. {{LOCATION_B}} - SAME

{{CHARACTER_2}} [their environment/activity].

                    {{CHARACTER_2}}
          [Response]

[Continue intercutting as needed]

                    {{CHARACTER_1}}
          [Key dialogue]

                    {{CHARACTER_2}}
          [Reaction]

[End call - return to single location]

END INTERCUT.

`,
    tags: ['phone', 'intercut', 'dialogue'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'screenplay-scene-voiceover',
    name: 'Voice-Over Scene',
    description: 'Scene with narration over visuals',
    category: 'scene',
    format: 'screenplay',
    content: `{{SCENE_NUMBER}}. {{INT_EXT}}. {{LOCATION}} - {{TIME_OF_DAY}}

[Visual action unfolds]

                    {{CHARACTER}} (V.O.)
          [Narration that plays over the visuals]

[More visual action - what we see while hearing the voice]

                    {{CHARACTER}} (V.O.)
          [Continued narration - insight, reflection, or story]

[Final image that punctuates the voice-over]

`,
    tags: ['voiceover', 'narration', 'visual'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'screenplay-scene-dream',
    name: 'Dream Sequence',
    description: 'Surreal or subconscious scene',
    category: 'scene',
    format: 'screenplay',
    content: `{{SCENE_NUMBER}}. INT. {{LOCATION}} - NIGHT

{{CHARACTER}} sleeps.

                                        DISSOLVE TO:

{{SCENE_NUMBER}}. {{INT_EXT}}. {{DREAM_LOCATION}} - {{TIME}} (DREAM)

[Establish the dreamlike quality - lighting, sound, movement]

[Surreal or symbolic imagery]

[Dream logic - things shift unexpectedly]

{{CHARACTER}} [action in the dream].

                    {{DREAM_FIGURE}}
          [Cryptic or significant dialogue]

[The dream's climax or disruption]

                                        SMASH CUT TO:

{{SCENE_NUMBER}}. INT. {{LOCATION}} - NIGHT

{{CHARACTER}} wakes, [physical reaction - sitting up, gasping, etc.]

`,
    tags: ['dream', 'surreal', 'sequence'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'screenplay-scene-interrogation',
    name: 'Interrogation Scene',
    description: 'High-tension questioning scene',
    category: 'dialogue',
    format: 'screenplay',
    content: `{{SCENE_NUMBER}}. INT. {{LOCATION}} - {{TIME_OF_DAY}}

[The room - sparse, oppressive, controlled]

{{CHARACTER_1}} sits across from {{CHARACTER_2}}.

[Power dynamic established through blocking]

                    {{CHARACTER_1}}
          [Opening question or statement]

[{{CHARACTER_2}}'s reaction - silence, defiance, fear]

                    {{CHARACTER_2}}
          [Response - evasive or confrontational]

[Tension escalates through the exchange]

                    {{CHARACTER_1}}
          [The pressure point - what do they really want?]

[The break - confession, revelation, or stalemate]

`,
    tags: ['interrogation', 'tension', 'dialogue'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },

  // ===========================================================================
  // GENERAL TEMPLATES (work across formats)
  // ===========================================================================

  {
    id: 'general-brainstorm',
    name: 'Brainstorm Notes',
    description: 'Free-form brainstorming template',
    category: 'chapter',
    format: 'general',
    content: `# Brainstorm: {{TOPIC}}

## What I Know
- 
- 
- 

## Questions to Explore
- 
- 
- 

## Possible Directions
1. 
2. 
3. 

## Research Needed
- 
- 

## Random Ideas
[Let it flow - no judgment here]

`,
    tags: ['brainstorm', 'planning', 'notes'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'general-outline',
    name: 'Chapter Outline',
    description: 'Plan your chapter before writing',
    category: 'chapter',
    format: 'general',
    content: `# {{CHAPTER_TITLE}} - Outline

## Purpose
[What does this chapter accomplish?]

## Key Points
1. 
2. 
3. 

## Scenes/Sections
- [ ] 
- [ ] 
- [ ] 

## Notes
[Anything to remember while writing]

## Connects To
- Previous chapter: 
- Next chapter: 

`,
    tags: ['outline', 'planning', 'structure'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'general-scene-beats',
    name: 'Scene Beat Sheet',
    description: 'Plan the beats of a scene before writing',
    category: 'scene',
    format: 'general',
    content: `# Scene: {{SCENE_NAME}}

## Setup
- **Location**: 
- **Time**: 
- **Characters present**: 
- **POV**: 

## Goal
[What does the POV character want in this scene?]

## Conflict
[What's stopping them?]

## Beats
1. [Opening image/action]
2. [First complication]
3. [Escalation]
4. [Turning point]
5. [Resolution or new complication]

## Outcome
- **Scene ends with**: [success/failure/complication]
- **Emotional shift**: [how does the character feel at end vs beginning?]
- **Story impact**: [what changes because of this scene?]

`,
    tags: ['beats', 'planning', 'scene'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'general-character-arc',
    name: 'Character Arc Planner',
    description: 'Map a character\'s transformation through your story',
    category: 'chapter',
    format: 'general',
    content: `# Character Arc: {{CHARACTER}}

## Starting Point
- **Belief/Flaw**: [What do they believe that limits them?]
- **Want**: [What do they think they want?]
- **Need**: [What do they actually need?]
- **Ghost**: [What past event shaped this flaw?]

## The Journey

### Act 1 - Setup
[How do we see their flaw in action?]

### Act 2A - Testing
[What challenges their belief?]

### Midpoint
[What truth do they glimpse?]

### Act 2B - Struggle
[How do they resist change?]

### Crisis
[What forces them to choose?]

### Act 3 - Resolution
[How have they changed - or failed to?]

## Key Scenes
1. [Scene that establishes the flaw]
2. [Scene that challenges the belief]
3. [Scene of transformation or fall]

`,
    tags: ['character', 'arc', 'planning'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'general-revision',
    name: 'Revision Checklist',
    description: 'Systematic approach to revising your draft',
    category: 'chapter',
    format: 'general',
    content: `# Revision Pass: {{CHAPTER_TITLE}}

## Big Picture
- [ ] Does this chapter serve the story?
- [ ] Is the goal/conflict/outcome clear?
- [ ] Does it start in the right place?
- [ ] Does it end with momentum?

## Character
- [ ] Is the POV consistent?
- [ ] Are character voices distinct?
- [ ] Are motivations clear?
- [ ] Do reactions feel authentic?

## Pacing
- [ ] Are there slow spots to cut?
- [ ] Is there enough breathing room?
- [ ] Does tension build appropriately?

## Prose
- [ ] Cut unnecessary words
- [ ] Vary sentence length
- [ ] Check for repeated words/phrases
- [ ] Strengthen verbs

## Specifics to Address
1. 
2. 
3. 

## Notes for Next Draft


`,
    tags: ['revision', 'editing', 'checklist'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'general-research',
    name: 'Research Notes',
    description: 'Organize research for your writing',
    category: 'chapter',
    format: 'general',
    content: `# Research: {{TOPIC}}

## Key Facts
- 
- 
- 

## Sources
1. [Source name] - [link/citation]
2. [Source name] - [link/citation]
3. [Source name] - [link/citation]

## Quotes to Use
> "[Quote]"
> — [Attribution]

## Details for Authenticity
- [Sensory detail]
- [Period/place-specific language]
- [Technical accuracy note]

## Questions to Resolve
- [ ] 
- [ ] 

## How This Applies to My Story
[How will you use this research?]

`,
    tags: ['research', 'notes', 'reference'],
    isBuiltIn: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
];
