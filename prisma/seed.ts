import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const SEED_SELLERS = [
  { clerkId: 'seed_seller_1', email: 'roastmaster@iwillfun.seed', name: 'The Roastmaster' },
  { clerkId: 'seed_seller_2', email: 'artgremlin@iwillfun.seed', name: 'Art Gremlin' },
  { clerkId: 'seed_seller_3', email: 'codewhisperer@iwillfun.seed', name: 'Code Whisperer' },
  { clerkId: 'seed_seller_4', email: 'namegenie@iwillfun.seed', name: 'Name Genie' },
  { clerkId: 'seed_seller_5', email: 'chaoscoach@iwillfun.seed', name: 'Chaos Coach' },
]

const SEED_OFFERS = [
  // ── $1 ──────────────────────────────────────────────────────────────────
  {
    title: 'I will write a haiku about your biggest regret',
    description: "Tell me your biggest life regret and I'll immortalize it in a 5-7-5 haiku. Perfect for framing, tattooing, or sending to your therapist.",
    price: 100,
    tags: ['writing', 'comedy'],
    contactInfo: 'Email chaoscoach@proton.me with your regret (be specific)',
    sellerIndex: 4,
  },
  {
    title: 'I will narrate your grocery list in a pirate accent',
    description: "Send me your grocery list and I'll record a 60-second voice memo narrating it as if Captain Blackbeard himself wrote it. Arr, milk and eggs have never sounded so dramatic.",
    price: 100,
    tags: ['comedy', 'other'],
    contactInfo: 'Email chaoscoach@proton.me with your grocery list',
    sellerIndex: 4,
  },
  {
    title: 'I will write a one-star Yelp review for something you love',
    description: "Tell me something you adore — a restaurant, a movie, a city, a person — and I'll write the most unfair, petty one-star Yelp review imaginable. Pure fiction, maximum drama.",
    price: 100,
    tags: ['comedy', 'writing'],
    contactInfo: 'Email chaoscoach@proton.me with what you want reviewed',
    sellerIndex: 4,
  },
  {
    title: 'I will guess your personality from your top 3 films',
    description: "Give me your three all-time favourite movies and I'll write a short personality profile of you — completely unhinged and probably accurate. No refunds for uncomfortable truths.",
    price: 100,
    tags: ['comedy', 'advice'],
    contactInfo: 'Email chaoscoach@proton.me with your 3 films',
    sellerIndex: 4,
  },
  {
    title: 'I will write a passive-aggressive sticky note for your coworker',
    description: "Describe the workplace crime committed against you and I'll draft the perfect passive-aggressive sticky note. Plausibly deniable. Devastatingly polite. Absolutely unhinged.",
    price: 100,
    tags: ['comedy', 'writing'],
    contactInfo: 'Email chaoscoach@proton.me with the crime and the criminal',
    sellerIndex: 4,
  },
  {
    title: 'I will write a motivational quote that is completely useless',
    description: "Tell me one thing you are struggling with right now and I'll write a motivational quote that sounds profound, means nothing, and helps even less. Perfect for LinkedIn. Perfect for mugs.",
    price: 100,
    tags: ['comedy', 'writing'],
    contactInfo: 'Email chaoscoach@proton.me with what you are struggling with',
    sellerIndex: 4,
  },
  {
    title: 'I will rank your life decisions from bad to catastrophic',
    description: "Give me 5 decisions you have made in your life — career, relationships, purchases, whatever. I'll rank them on a scale from \"mildly unwise\" to \"genuinely catastrophic\" with a one-line verdict on each.",
    price: 100,
    tags: ['comedy', 'savage'],
    contactInfo: 'DM @roastmaster on Twitter with your 5 decisions',
    sellerIndex: 0,
  },
  {
    title: 'I will write a horoscope for your pet',
    description: "Tell me your pet's species, name, and one dominant personality trait. I'll write a full horoscope for them — career outlook, love life, Mercury retrograde warning. They deserve to know their future.",
    price: 100,
    tags: ['comedy', 'pet'],
    contactInfo: 'Email chaoscoach@proton.me with your pet details',
    sellerIndex: 4,
  },
  {
    title: 'I will rename all your morning alarms',
    description: "Tell me 5 things you dread about your mornings and I'll write passive-aggressive, motivational, or completely unhinged alarm labels for each one. You will either wake up angry or laughing. Both work.",
    price: 100,
    tags: ['comedy', 'writing'],
    contactInfo: 'Email chaoscoach@proton.me with your 5 morning dreads',
    sellerIndex: 4,
  },
  // ── $3 ──────────────────────────────────────────────────────────────────
  {
    title: 'I will name your pet startup',
    description: "Give me 3 adjectives and what your startup does and I'll generate 10 name ideas that don't end in -ly, -ify, or -io. One of them might actually be good.",
    price: 300,
    tags: ['writing', 'advice'],
    contactInfo: 'Email namegenie@proton.me with your 3 adjectives',
    sellerIndex: 3,
  },
  {
    title: 'I will write 5 terrible pickup lines for your niche',
    description: "Tell me your profession, hobby, or obsession and I'll craft 5 pickup lines so bad they loop back around to being good. Tested on actual humans with mixed results.",
    price: 300,
    tags: ['writing', 'comedy'],
    contactInfo: 'Email chaoscoach@proton.me with your niche',
    sellerIndex: 4,
  },
  {
    title: 'I will write your Wikipedia-style biography',
    description: "Tell me 5 facts about yourself and I'll write your Wikipedia article as if you were a controversial public figure with a complicated legacy. Citations will be made up but sound credible.",
    price: 300,
    tags: ['writing', 'comedy'],
    contactInfo: 'Email namegenie@proton.me with your 5 facts',
    sellerIndex: 3,
  },
  {
    title: 'I will diagnose your code smell in one paragraph',
    description: "Paste up to 50 lines of your most suspicious code and I'll write a one-paragraph diagnosis of exactly what's wrong with it, spiritually and technically. No bedside manner included.",
    price: 300,
    tags: ['code', 'review'],
    contactInfo: 'Email codewhisperer@proton.me with your code snippet',
    sellerIndex: 2,
  },
  {
    title: 'I will write 3 fortune cookies for your specific problem',
    description: "Describe your current life situation in one sentence and I'll write 3 fortune-cookie prophecies that are vague enough to be true but specific enough to be eerie.",
    price: 300,
    tags: ['writing', 'comedy'],
    contactInfo: 'Email chaoscoach@proton.me with your situation',
    sellerIndex: 4,
  },
  {
    title: "I will turn your ex's name into a descriptive acronym",
    description: "Give me a name and the vibe of the situation and I'll craft a devastating acronym where every letter exposes a personality flaw. Cathartic. Petty. Perfectly worded.",
    price: 300,
    tags: ['comedy', 'savage'],
    contactInfo: 'DM @roastmaster on Twitter with the name and vibe',
    sellerIndex: 0,
  },
  {
    title: 'I will write a performance review for your pet',
    description: "Tell me your pet's name, species, and 3 behaviours (good or bad) and I'll write a formal annual performance review for them. Includes ratings, manager comments, and a professional development plan.",
    price: 300,
    tags: ['comedy', 'writing', 'pet'],
    contactInfo: 'Email namegenie@proton.me with your pet name, species, and 3 behaviours',
    sellerIndex: 3,
  },
  {
    title: 'I will invent a conspiracy theory about your neighbourhood',
    description: "Tell me your neighbourhood's name and one weird thing you have noticed. I'll write a 200-word conspiracy theory that explains everything — the strange van, the identical neighbours, all of it.",
    price: 300,
    tags: ['comedy', 'writing'],
    contactInfo: 'Email chaoscoach@proton.me with your neighbourhood + the weird thing',
    sellerIndex: 4,
  },
  {
    title: 'I will write your out-of-office reply as a medieval knight',
    description: "Give me your job title and how long you will be away. I'll write your out-of-office reply as if you were a medieval knight departing on a noble quest. Professional enough to send. Ridiculous enough to matter.",
    price: 300,
    tags: ['comedy', 'writing'],
    contactInfo: 'Email namegenie@proton.me with your job title and absence duration',
    sellerIndex: 3,
  },
  {
    title: 'I will name 5 fictional diseases caused by your personality',
    description: "Describe yourself in 3 words — the real ones, not the LinkedIn ones. I'll diagnose you with 5 made-up personality disorders, complete with Latin-sounding names, symptoms, and prognosis.",
    price: 300,
    tags: ['comedy', 'savage'],
    contactInfo: 'DM @roastmaster on Twitter with your 3 honest self-descriptors',
    sellerIndex: 0,
  },
  // ── $5 ──────────────────────────────────────────────────────────────────
  {
    title: 'I will roast your LinkedIn bio',
    description: 'Send me your LinkedIn URL and I will write a savage, yet constructive roast of your professional self-presentation. No feelings will be spared. Résumé buzzwords will be obliterated.',
    price: 500,
    tags: ['roast', 'writing', 'savage'],
    contactInfo: 'DM @roastmaster on Twitter with your LinkedIn URL',
    sellerIndex: 0,
  },
  {
    title: 'I will turn your startup name into a sea shanty',
    description: "Give me your startup name and a one-line description and I'll write and record a 30-second sea shanty about it. Great for investor pitches, terrible for your dignity.",
    price: 500,
    tags: ['music', 'comedy'],
    contactInfo: 'Email namegenie@proton.me with your startup name + description',
    sellerIndex: 3,
  },
  {
    title: "I will translate your career choices into honest code comments",
    description: "Tell me your career trajectory and I'll rewrite it as a series of brutally honest code comments — the kind a senior engineer leaves at 2am on a deadline. // TODO: fix this later (never fixed)",
    price: 500,
    tags: ['code', 'comedy', 'nerdy'],
    contactInfo: 'Email codewhisperer@proton.me with your career story',
    sellerIndex: 2,
  },
  {
    title: "I will write your pet's LinkedIn profile",
    description: "Send me a photo and personality description of your pet and I'll craft a full LinkedIn profile for them — complete with Skills, Endorsements, and a cringe-worthy About section.",
    price: 500,
    tags: ['writing', 'pet', 'comedy'],
    contactInfo: 'Email namegenie@proton.me with a pet photo and their personality',
    sellerIndex: 3,
  },
  {
    title: 'I will draw your spirit animal based on your job title',
    description: "Tell me your job title and one sentence about your day-to-day and I'll sketch the animal that most accurately represents your professional soul. It will be accurate. It may not be flattering.",
    price: 500,
    tags: ['art', 'comedy'],
    contactInfo: 'Email artgremlin@proton.me with your job title and a sentence about your day',
    sellerIndex: 1,
  },
  {
    title: 'I will name your imaginary band (10 options)',
    description: "Describe the genre and vibe of your imaginary band in 2 sentences — or just describe yourself — and I'll generate 10 band names ranging from genius to deeply embarrassing.",
    price: 500,
    tags: ['writing', 'music'],
    contactInfo: 'Email namegenie@proton.me with your band vibe',
    sellerIndex: 3,
  },
  {
    title: 'I will write your resignation letter in Shakespearean verse',
    description: "Give me your job title, your boss's vibe, and one specific grievance and I'll write your resignation letter as a Shakespearean monologue. Dignified. Iambic. Unforgettable.",
    price: 500,
    tags: ['writing', 'comedy'],
    contactInfo: 'Email chaoscoach@proton.me with your job details + grievance',
    sellerIndex: 4,
  },
  // ── $8 ──────────────────────────────────────────────────────────────────
  {
    title: 'I will review your code and be brutally honest',
    description: "Share a GitHub repo link or paste up to 200 lines of code. I'll tell you what's actually wrong — not just style guide violations, but real architectural sins. No sugarcoating.",
    price: 800,
    tags: ['code', 'review', 'nerdy'],
    contactInfo: 'Email codewhisperer@proton.me with your repo link or code paste',
    sellerIndex: 2,
  },
  {
    title: 'I will write your villain origin story',
    description: "Give me 5 facts about yourself and a grievance you hold against the world. I'll write a 600-word villain origin story for you in the style of a Marvel movie. Become the antagonist you were always meant to be.",
    price: 800,
    tags: ['writing', 'comedy'],
    contactInfo: 'Email chaoscoach@proton.me with your 5 facts + grievance',
    sellerIndex: 4,
  },
  {
    title: 'I will brutally review your dating profile',
    description: "Share screenshots of your dating app profile and I'll write a 300-word honest review: what's working, what's scaring people off, and what photo needs to be deleted immediately. You asked for it.",
    price: 800,
    tags: ['review', 'roast', 'advice'],
    contactInfo: 'DM @roastmaster on Twitter with your profile screenshots',
    sellerIndex: 0,
  },
  {
    title: 'I will write an academic abstract for a dumb decision you made',
    description: "Describe a questionable life choice you made and I'll write a peer-review-ready academic abstract for it — complete with methodology, findings, and future research directions.",
    price: 800,
    tags: ['writing', 'comedy', 'nerdy'],
    contactInfo: 'Email chaoscoach@proton.me with your questionable decision',
    sellerIndex: 4,
  },
  {
    title: 'I will debug your life choices like a senior engineer',
    description: "Describe a recurring problem in your life and I'll apply a proper debugging methodology to it: stack trace, root cause analysis, proposed fix, and estimated time to production. Life is just a system.",
    price: 800,
    tags: ['advice', 'nerdy', 'comedy'],
    contactInfo: 'Email codewhisperer@proton.me with your life bug description',
    sellerIndex: 2,
  },
  {
    title: 'I will draw your family crest based on your worst habits',
    description: "Tell me 3 of your worst habits and I'll design a heraldic family crest that proudly commemorates them. Latin motto included. Dignity not included.",
    price: 800,
    tags: ['art', 'design', 'comedy'],
    contactInfo: 'Email artgremlin@proton.me with your 3 worst habits',
    sellerIndex: 1,
  },
  {
    title: 'I will write a strongly-worded letter from your past self',
    description: "Tell me one decision you made in the past that turned out badly. I'll write the letter your past self would send back to warn you — in the most dramatic possible way.",
    price: 800,
    tags: ['writing', 'comedy'],
    contactInfo: 'Email namegenie@proton.me with your bad decision + context',
    sellerIndex: 3,
  },
  // ── $10 ─────────────────────────────────────────────────────────────────
  {
    title: 'I will roast your entire GitHub profile',
    description: "I'll go through your pinned repos, your commit messages, your README files, and your contribution graph and write a 300-word roast. Your open source sins will be exposed.",
    price: 1000,
    tags: ['roast', 'code', 'savage'],
    contactInfo: 'DM @roastmaster on Twitter with your GitHub username',
    sellerIndex: 0,
  },
  {
    title: 'I will audit your entire Twitter/X presence',
    description: "I'll read your last 100 tweets and write a 500-word personality assessment + roast combo. You'll learn things about yourself you can't unlearn. Includes actionable advice you'll ignore.",
    price: 1000,
    tags: ['roast', 'advice', 'savage'],
    contactInfo: 'DM @roastmaster on Twitter with your handle',
    sellerIndex: 0,
  },
  {
    title: 'I will draw your pet as a medieval knight',
    description: 'Send me a photo of your pet and receive a charming digital illustration of them clad in shining armor, ready for battle. Cats, dogs, hamsters, all welcome. Your pet deserves glory.',
    price: 1000,
    tags: ['art', 'pet', 'design'],
    contactInfo: 'Email artgremlin@proton.me with a clear photo of your pet',
    sellerIndex: 1,
  },
  {
    title: 'I will roast your resume like a cynical hiring manager',
    description: "Send your resume and I'll write a 400-word savage review from the perspective of a hiring manager who has seen everything and is tired of everything. Includes 3 actionable fixes buried in the carnage.",
    price: 1000,
    tags: ['roast', 'savage', 'advice'],
    contactInfo: 'DM @roastmaster on Twitter with your resume (PDF or text)',
    sellerIndex: 0,
  },
  {
    title: 'I will paint your pet as an Impressionist masterpiece',
    description: "Send me a photo of your pet and I'll create a digital painting in the style of Monet or Renoir. Your cat will look like it belongs in the Musée d'Orsay. Your dog will be eternal.",
    price: 1000,
    tags: ['art', 'pet', 'design'],
    contactInfo: 'Email artgremlin@proton.me with a clear photo of your pet',
    sellerIndex: 1,
  },
  {
    title: 'I will write your startup pitch as a children\'s book',
    description: "Give me your startup's name, what it does, and your target market. I'll rewrite your pitch deck as a 300-word illustrated children's book summary. Investors love it. Maybe.",
    price: 1000,
    tags: ['writing', 'comedy'],
    contactInfo: 'Email chaoscoach@proton.me with your startup details',
    sellerIndex: 4,
  },
  {
    title: 'I will do a full architectural review of your side project',
    description: "Share your GitHub repo and I'll write a 500-word architectural review: what's good, what's a ticking time bomb, and what decisions will haunt you in 6 months. Detailed and honest.",
    price: 1000,
    tags: ['code', 'review', 'nerdy'],
    contactInfo: 'Email codewhisperer@proton.me with your repo link',
    sellerIndex: 2,
  },
  {
    title: "I will write 300 words from your houseplant's point of view",
    description: "Tell me your plant's species, how long you've had it, and your watering habits (be honest). I'll write a short monologue from its perspective. It has opinions about you.",
    price: 1000,
    tags: ['writing', 'comedy'],
    contactInfo: 'Email namegenie@proton.me with your plant details',
    sellerIndex: 3,
  },
  {
    title: 'I will compose a 30-second theme song for your group chat',
    description: "Tell me your group chat name and 3 defining characteristics of the group. I'll compose and record a 30-second original theme song. It will absolutely be used as the notification sound.",
    price: 1000,
    tags: ['music', 'comedy'],
    contactInfo: 'Email namegenie@proton.me with your chat name + group vibes',
    sellerIndex: 3,
  },
  // ── $15 ─────────────────────────────────────────────────────────────────
  {
    title: 'I will draw you as a Renaissance painting',
    description: "Send a selfie and I'll digitally paint you in the style of a 16th-century Flemish master. Complete with dramatic lighting, a mysterious background, and questionable fashion choices.",
    price: 1500,
    tags: ['art', 'design'],
    contactInfo: 'Email artgremlin@proton.me with a clear front-facing selfie',
    sellerIndex: 1,
  },
  {
    title: 'I will illustrate your most chaotic life story',
    description: "Tell me your most chaotic real-life story in 200 words or less. I'll create a 4-panel comic strip illustration of it, complete with dramatic facial expressions and sound effects.",
    price: 1500,
    tags: ['art', 'comedy', 'design'],
    contactInfo: 'Email artgremlin@proton.me with your chaotic story',
    sellerIndex: 1,
  },
  {
    title: 'I will illustrate you as a fantasy RPG character sheet',
    description: "Tell me your job, your personality in 3 words, and your greatest weakness. I'll design your full RPG character sheet — class, stats, special abilities, and a portrait. You belong in a dungeon.",
    price: 1500,
    tags: ['art', 'design', 'nerdy'],
    contactInfo: 'Email artgremlin@proton.me with your job, 3 personality words, and greatest weakness',
    sellerIndex: 1,
  },
  {
    title: 'I will roast every slide in your pitch deck',
    description: "Share your pitch deck (PDF) and I'll write a brutal slide-by-slide roast. Every weak claim, every vague TAM, every stock photo of a handshake will be called out. Founders only. You asked.",
    price: 1500,
    tags: ['roast', 'savage'],
    contactInfo: 'DM @roastmaster on Twitter with your pitch deck (PDF)',
    sellerIndex: 0,
  },
  {
    title: 'I will write a short story with you as the villain',
    description: "Tell me 5 facts about yourself and your greatest personal flaw. I'll write a 800-word short story where you are the unambiguous villain. Fully fictionalized. Suspiciously accurate.",
    price: 1500,
    tags: ['writing', 'comedy', 'savage'],
    contactInfo: 'Email chaoscoach@proton.me with your 5 facts + greatest flaw',
    sellerIndex: 4,
  },
  {
    title: 'I will draw your pet as a Fortune 500 CEO',
    description: "Send a photo of your pet. I'll illustrate them in full executive attire — power suit, corner office backdrop, serious expression. Your pet is ready for the board meeting. Your pet is ready for the hostile takeover.",
    price: 1500,
    tags: ['art', 'pet', 'design'],
    contactInfo: 'Email artgremlin@proton.me with a clear photo of your pet',
    sellerIndex: 1,
  },
  {
    title: 'I will conduct a deep code quality audit of your project',
    description: "Share your GitHub repo and I'll deliver a detailed report: code smells, anti-patterns, security red flags, test coverage gaps, and the one function that gives me nightmares. Minimum 600 words.",
    price: 1500,
    tags: ['code', 'review', 'nerdy'],
    contactInfo: 'Email codewhisperer@proton.me with your repo link',
    sellerIndex: 2,
  },
  {
    title: 'I will write original lyrics for a song about your biggest fail',
    description: "Tell me your most spectacular failure — professional, personal, whatever — and I'll write original song lyrics for it. Genre of your choice. Chorus will be devastatingly catchy.",
    price: 1500,
    tags: ['music', 'writing', 'comedy'],
    contactInfo: 'Email namegenie@proton.me with your fail story and preferred genre',
    sellerIndex: 3,
  },
  {
    title: 'I will create a 6-panel comic strip of your worst week',
    description: "Describe the worst week you've had recently — work disasters, relationship fails, cosmic injustices — and I'll turn it into a 6-panel comic strip. Drawn with love. Painfully relatable.",
    price: 1500,
    tags: ['art', 'comedy', 'design'],
    contactInfo: 'Email artgremlin@proton.me with your worst week story',
    sellerIndex: 1,
  },
]

async function main() {
  console.log('Seeding sellers...')
  const sellers = await Promise.all(
    SEED_SELLERS.map((s) =>
      prisma.user.upsert({
        where: { clerkId: s.clerkId },
        update: { name: s.name },
        create: s,
      })
    )
  )
  console.log(`  ${sellers.length} sellers upserted`)

  console.log('Seeding offers...')
  let created = 0
  for (const offer of SEED_OFFERS) {
    const seller = sellers[offer.sellerIndex]
    await prisma.offer.upsert({
      where: {
        // Use a stable unique key: seller + title combo via a raw check
        id: `seed_${offer.sellerIndex}_${offer.title.slice(0, 20).replace(/\s/g, '_')}`,
      },
      update: { isActive: true, price: offer.price },
      create: {
        id: `seed_${offer.sellerIndex}_${offer.title.slice(0, 20).replace(/\s/g, '_')}`,
        title: offer.title,
        description: offer.description,
        price: offer.price,
        tags: offer.tags,
        contactInfo: offer.contactInfo,
        sellerId: seller.id,
        isActive: true,
      },
    })
    created++
  }
  console.log(`  ${created} offers upserted`)
  console.log('Done!')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
