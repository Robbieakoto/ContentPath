import { ContentCategory, Template, Platform } from './types';

export const APP_NAME = 'ContentPath';

export const PLATFORMS = [Platform.LINKEDIN, Platform.TWITTER, Platform.INSTAGRAM];

export const CATEGORIES = Object.values(ContentCategory);

export const TEMPLATES: Template[] = [
  {
    id: 't1',
    title: 'The "Hero" Journey',
    description: 'Share a personal struggle and how you overcame it.',
    category: ContentCategory.PERSONAL_STORY,
    content: {
      [Platform.LINKEDIN]: `I almost gave up on...

The hardest moment was when [Describe the low point]. I felt completely [Emotion].

But then I realized [The turning point].

Here is what I learned from this experience:
1. [Lesson 1]
2. [Lesson 2]
3. [Lesson 3]

If you are going through this right now, remember: [Encouraging closing thought].

#PersonalGrowth #Resilience #CareerJourney`,
      
      [Platform.TWITTER]: `I almost gave up on [Topic]. 

The hardest part was [Struggle].

But here is what I learned:
1. [Lesson 1]
2. [Lesson 2]

Don't give up. 🚀
#[Topic] #Motivation`,

      [Platform.INSTAGRAM]: `[Photo of you looking reflective or working hard]

I almost gave up on... 🛑

The hardest moment was when [Describe struggle]. But I kept going.

Here is the biggest lesson I learned: [Lesson].

Double tap if you needed to hear this today! ❤️

.
.
.
#Motivation #Grind #SuccessMindset #NeverGiveUp #[YourNiche]`,
    },
  },
  {
    id: 't2',
    title: 'Educational Listicle',
    description: 'Quick tips to solve a specific problem.',
    category: ContentCategory.EDUCATIONAL,
    content: {
      [Platform.LINKEDIN]: `3 ways to improve your [Skill/Topic] 💡

Most people struggle with [Common Pain Point]. Here is how to fix it:

1️⃣ [Tip One]: Explain why it matters.
2️⃣ [Tip Two]: Explain how to do it.
3️⃣ [Tip Three]: The secret ingredient.

Which one will you try today? Let me know in the comments! 👇

#[Topic] #TipsAndTricks #Productivity`,

      [Platform.TWITTER]: `3 ways to improve your [Topic] 🧵:

1. [Tip One]
2. [Tip Two]
3. [Tip Three]

Which is your favorite? 👇
#[Topic] #Advice`,

      [Platform.INSTAGRAM]: `[Carousel Image 1: Title "3 Ways to Improve X"]

Stop struggling with [Pain Point]! 🛑

Here are 3 quick tips:
1️⃣ [Tip One]
2️⃣ [Tip Two]
3️⃣ [Tip Three]

Save this post for later! 📌

.
.
.
#Tips #Education #HowTo #[Topic]`,
    },
  },
  {
    id: 't3',
    title: 'Project Milestone',
    description: 'Update your network on what you are building.',
    category: ContentCategory.PROJECT,
    content: {
      [Platform.LINKEDIN]: `I'm thrilled to announce that... 🚀

We just launched [Project Name]!

This project is close to my heart because [Why it matters]. 

This means that users can now:
✅ [Benefit 1]
✅ [Benefit 2]
✅ [Benefit 3]

Big shoutout to the team for making this happen! 🙌

Check it out here: [Link]

#Launch #ProjectUpdate #TechNews`,

      [Platform.TWITTER]: `We just launched [Project Name]! 🚀

It helps you [Main Benefit].

Check it out here: [Link]

Big thanks to the team! 🙌
#Launch #Startup`,

      [Platform.INSTAGRAM]: `[Screenshot or Video of Project]

It's finally here! 🚀

We just launched [Project Name]. It has been a long journey, but we are so proud of the result.

Link in bio to check it out! 🔗

.
.
.
#LaunchDay #NewProject #BehindTheScenes`,
    },
  },
  {
    id: 't4',
    title: 'Industry Myth Buster',
    description: 'Challenge a common misconception in your field.',
    category: ContentCategory.THOUGHT_LEADERSHIP,
    content: {
      [Platform.LINKEDIN]: `Unpopular Opinion: [Common Belief] is wrong. 🚫

Here is why everyone thinks this:
[Explain the common status quo].

But actually, the truth is:
[Explain your unique insight or data].

By doing [Alternative Method], you actually get [Better Result].

Do you agree or disagree? Let's discuss in the comments. 🗣️

#ThoughtLeadership #IndustryTrends #Debate`,

      [Platform.TWITTER]: `Stop doing [Common Mistake]. 🚫

Instead, try [Alternative].

Why? Because [Reason].

Agree?
#[Industry] #HotTake`,

      [Platform.INSTAGRAM]: `[Graphic text: "Stop Believing This Myth!"]

Everyone thinks [Common Belief] is true... but it's not. 🙅‍♂️

Here is the truth: [The Reality].

Swipe left to see why ➡️

.
.
.
#MythBuster #IndustrySecrets #Facts`,
    },
  },
  {
    id: 't5',
    title: 'Behind the Scenes',
    description: 'Show the reality of your work process.',
    category: ContentCategory.PERSONAL_STORY,
    content: {
      [Platform.LINKEDIN]: `What my day actually looks like (vs what people think). 🕰️

People think I spend my day [Glamorous Activity].

Reality:
09:00 - [Task 1]
11:00 - [Firefighting a problem]
14:00 - [Deep Work]
17:00 - [Review]

It's not always pretty, but I love the process.

What does your typical day look like?

#WorkLife #BehindTheScenes #Reality`,

      [Platform.TWITTER]: `My schedule today:
☕️ Coffee
💻 [Task 1]
🔥 Fixing bugs
🥗 Lunch at desk
🚀 [Task 2]

What are you working on?
#BuildInPublic #WorkMode`,

      [Platform.INSTAGRAM]: `[Photo of messy desk or workspace]

Current setup. 💻☕️

It's not always glamorous, but we are getting things done!

What are you working on today? Let me know! 👇

.
.
.
#Workspace #DeskGoals #Hustle #DailyGrind`,
    },
  },
];