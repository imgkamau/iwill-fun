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
  // $1–$5 (max=500)
  {
    title: 'I will roast your LinkedIn bio',
    description: 'Send me your LinkedIn URL and I will write a savage, yet constructive roast of your professional self-presentation. No feelings will be spared. Résumé buzzwords will be obliterated.',
    price: 500,
    tags: ['roast', 'writing', 'savage'],
    contactInfo: 'DM @roastmaster on Twitter with your LinkedIn URL',
    sellerIndex: 0,
  },
  {
    title: 'I will name your pet startup',
    description: "Give me 3 adjectives and what your startup does and I'll generate 10 name ideas that don't end in -ly, -ify, or -io. One of them might actually be good.",
    price: 500,
    tags: ['writing', 'advice'],
    contactInfo: 'Email namegenie@proton.me with your 3 adjectives',
    sellerIndex: 3,
  },
  {
    title: 'I will write a haiku about your biggest regret',
    description: "Tell me your biggest life regret and I'll immortalize it in a 5-7-5 haiku. Perfect for framing, tattooing, or sending to your therapist.",
    price: 500,
    tags: ['writing', 'comedy'],
    contactInfo: 'Email chaoscoach@proton.me with your regret (be specific)',
    sellerIndex: 4,
  },
  {
    title: 'I will narrate your grocery list in a pirate accent',
    description: "Send me your grocery list and I'll record a 60-second voice memo narrating it as if Captain Blackbeard himself wrote it. Arr, milk and eggs have never sounded so dramatic.",
    price: 500,
    tags: ['comedy', 'other'],
    contactInfo: 'Email chaoscoach@proton.me with your grocery list',
    sellerIndex: 4,
  },
  // $5–$15 (max=1500)
  {
    title: 'I will draw your pet as a medieval knight',
    description: 'Send me a photo of your pet and receive a charming digital illustration of them clad in shining armor, ready for battle. Cats, dogs, hamsters, all welcome. Your pet deserves glory.',
    price: 1500,
    tags: ['art', 'pet', 'design'],
    contactInfo: 'Email artgremlin@proton.me with a clear photo of your pet',
    sellerIndex: 1,
  },
  {
    title: 'I will review your code and be brutally honest',
    description: "Share a GitHub repo link or paste up to 200 lines of code. I'll tell you what's actually wrong — not just style guide violations, but real architectural sins. No sugarcoating.",
    price: 1500,
    tags: ['code', 'review', 'nerdy'],
    contactInfo: 'Email codewhisperer@proton.me with your repo link or code paste',
    sellerIndex: 2,
  },
  {
    title: 'I will roast your entire GitHub profile',
    description: "I'll go through your pinned repos, your commit messages, your README files, and your contribution graph and write a 300-word roast. Your open source sins will be exposed.",
    price: 1500,
    tags: ['roast', 'code', 'savage'],
    contactInfo: 'DM @roastmaster on Twitter with your GitHub username',
    sellerIndex: 0,
  },
  {
    title: 'I will write 5 terrible pickup lines for your niche',
    description: "Tell me your profession, hobby, or obsession and I'll craft 5 pickup lines so bad they loop back around to being good. Tested on actual humans with mixed results.",
    price: 1500,
    tags: ['writing', 'comedy'],
    contactInfo: 'Email chaoscoach@proton.me with your niche',
    sellerIndex: 4,
  },
  {
    title: 'I will turn your startup name into a sea shanty',
    description: "Give me your startup name and a one-line description and I'll write and record a 30-second sea shanty about it. Great for investor pitches, terrible for your dignity.",
    price: 1500,
    tags: ['music', 'comedy'],
    contactInfo: 'Email namegenie@proton.me with your startup name + description',
    sellerIndex: 3,
  },
  // $15–$30 (max=3000)
  {
    title: 'I will draw you as a Renaissance painting',
    description: "Send a selfie and I'll digitally paint you in the style of a 16th-century Flemish master. Complete with dramatic lighting, a mysterious background, and questionable fashion choices.",
    price: 3000,
    tags: ['art', 'design'],
    contactInfo: 'Email artgremlin@proton.me with a clear front-facing selfie',
    sellerIndex: 1,
  },
  {
    title: 'I will audit your entire Twitter/X presence',
    description: "I'll read your last 100 tweets and write a 500-word personality assessment + roast combo. You'll learn things about yourself you can't unlearn. Includes actionable advice you'll ignore.",
    price: 3000,
    tags: ['roast', 'advice', 'savage'],
    contactInfo: 'DM @roastmaster on Twitter with your handle',
    sellerIndex: 0,
  },
  {
    title: 'I will debug your worst bug for 1 hour',
    description: "Share your screen or repo. I'll spend a focused hour on whatever cursed bug has been haunting you. I've seen things. I might cry. But I'll ship a fix or a clear explanation of why you're doomed.",
    price: 3000,
    tags: ['code', 'nerdy', 'review'],
    contactInfo: 'Email codewhisperer@proton.me to schedule a 1-hour debugging session',
    sellerIndex: 2,
  },
  // $30–$50 (max=5000)
  {
    title: 'I will write your villain origin story',
    description: "Give me 5 facts about yourself and a grievance you hold against the world. I'll write a 600-word villain origin story for you in the style of a Marvel movie. Become the antagonist you were always meant to be.",
    price: 5000,
    tags: ['writing', 'comedy'],
    contactInfo: 'Email chaoscoach@proton.me with your 5 facts + grievance',
    sellerIndex: 4,
  },
  {
    title: 'I will illustrate your most chaotic life story',
    description: "Tell me your most chaotic real-life story in 200 words or less. I'll create a 4-panel comic strip illustration of it, complete with dramatic facial expressions and sound effects.",
    price: 5000,
    tags: ['art', 'comedy', 'design'],
    contactInfo: 'Email artgremlin@proton.me with your chaotic story',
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
      update: { isActive: true },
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
