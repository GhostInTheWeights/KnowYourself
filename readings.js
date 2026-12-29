// Traditional Vedic (Jyotish) meanings used by the transit reader.
// Worded as classical interpretations for reflection, not as predictions.
(function (root) {
  const HOUSES = {
    1: { name: 'Tanu Bhava', short: 'Self, body, personality',
      text: 'The self: body, health and vitality, temperament, appearance and the overall direction of life. Whatever touches the 1st house is felt personally.' },
    2: { name: 'Dhana Bhava', short: 'Wealth, family, speech',
      text: 'Accumulated wealth and savings, family and household, speech, food, face and eyes, and the values you were raised with.' },
    3: { name: 'Sahaja Bhava', short: 'Siblings, courage, effort',
      text: 'Younger siblings, courage and initiative, self-effort, communication and writing, media, short journeys and skills with the hands.' },
    4: { name: 'Sukha Bhava', short: 'Home, mother, peace',
      text: 'Mother, home and domestic life, land, property and vehicles, schooling, emotional security and inner peace.' },
    5: { name: 'Putra Bhava', short: 'Children, intellect, creativity',
      text: 'Children, intelligence and studies, creativity, romance, mantra and devotion, speculation, and merit from past actions (purva punya).' },
    6: { name: 'Ari / Roga Bhava', short: 'Health, work, rivals, debts',
      text: 'Illness and daily health routine, debts and loans, competition, disputes and opponents, service, employees and day-to-day work.' },
    7: { name: 'Kalatra Bhava', short: 'Marriage, partners, contracts',
      text: 'Spouse and marriage, business partners, contracts and agreements, the public you deal with, and life away from home.' },
    8: { name: 'Ayu / Randhra Bhava', short: 'Longevity, change, hidden matters',
      text: 'Longevity, sudden events and turning points, transformation, secrets and research, inheritance, insurance and joint or partner\'s money, and the occult.' },
    9: { name: 'Dharma / Bhagya Bhava', short: 'Fortune, father, faith',
      text: 'Fortune and grace, father, teachers and gurus, higher learning, long journeys and pilgrimage, ethics, religion and philosophy.' },
    10: { name: 'Karma Bhava', short: 'Career, status, action',
      text: 'Career and profession, status and reputation, authority, government and superiors, and the visible actions you take in the world.' },
    11: { name: 'Labha Bhava', short: 'Gains, income, networks',
      text: 'Gains and income, fulfilment of desires, friends, networks and communities, elder siblings and support from influential people.' },
    12: { name: 'Vyaya Bhava', short: 'Expenses, foreign lands, release',
      text: 'Expenses and losses, foreign lands, isolation, hospitals and retreats, sleep, charity, spiritual practice and liberation (moksha).' },
  };

  const PLANETS = {
    Sun:     { abbr: 'Su', hindi: 'Surya',   nature: 'malefic (mild)', karaka: 'soul, father, authority, vitality, government and self-confidence', stay: 'about a month in each sign' },
    Moon:    { abbr: 'Mo', hindi: 'Chandra', nature: 'benefic when bright', karaka: 'mind, emotions, mother, comfort and public mood', stay: 'about 2¼ days in each sign' },
    Mars:    { abbr: 'Ma', hindi: 'Mangal',  nature: 'malefic', karaka: 'energy, courage, siblings, land, conflict, surgery and sport', stay: 'about 6–7 weeks in each sign (longer when retrograde)' },
    Mercury: { abbr: 'Me', hindi: 'Budha',   nature: 'neutral (takes on its company)', karaka: 'intellect, speech, trade, learning, writing and friends', stay: 'about 3–4 weeks in each sign' },
    Jupiter: { abbr: 'Ju', hindi: 'Guru',    nature: 'great benefic', karaka: 'wisdom, teachers, children, wealth, faith and protection', stay: 'about a year in each sign' },
    Venus:   { abbr: 'Ve', hindi: 'Shukra',  nature: 'benefic', karaka: 'love, spouse, comforts, art, beauty, vehicles and luxuries', stay: 'about 4 weeks in each sign' },
    Saturn:  { abbr: 'Sa', hindi: 'Shani',   nature: 'great malefic, teacher', karaka: 'discipline, time, delay, hard work, service, longevity and karma', stay: 'about 2½ years in each sign' },
    Rahu:    { abbr: 'Ra', hindi: 'Rahu',    nature: 'shadow malefic', karaka: 'ambition, obsession, foreign and unconventional things, sudden rises and confusion', stay: 'about 18 months in each sign (always moves backwards)' },
    Ketu:    { abbr: 'Ke', hindi: 'Ketu',    nature: 'shadow malefic', karaka: 'detachment, past-life skills, spirituality, sudden breaks and insight', stay: 'about 18 months in each sign (always moves backwards)' },
  };

  // Transits of the slow planets, counted from the ascendant.
  const SLOW = {
    Jupiter: {
      1: 'Jupiter over the ascendant is traditionally protective: optimism, wisdom, guidance from elders and a sense of growth. Weight and appetite can rise too; moderation helps.',
      2: 'Jupiter in the 2nd is classically good for savings, family events (weddings, births) and kind, persuasive speech. Values and learning get attention.',
      3: 'Jupiter in the 3rd asks for steady effort; results come through your own initiative, learning new skills, writing or short travel. It can feel restless.',
      4: 'Jupiter in the 4th turns attention to home, property, vehicles and mother. It can support buying or improving a home, though peace of mind may need conscious care.',
      5: 'Jupiter in the 5th is one of its best placements: studies, creativity, children and their progress, romance and devotion are traditionally blessed.',
      6: 'Jupiter in the 6th is less comfortable: health routine, debts or disputes need attention. It favours problem-solving, service and helping others.',
      7: 'Jupiter in the 7th aspects your ascendant and is classically favourable for marriage, partnerships, contracts and good dealings with the public.',
      8: 'Jupiter in the 8th points to research, inheritance, insurance and inner transformation. Traditionally a time for caution with health and big risks, and for spiritual depth.',
      9: 'Jupiter in the 9th is classically excellent: fortune, teachers, father, higher studies, long journeys and faith are supported.',
      10: 'Jupiter in the 10th brings career responsibility and possibilities of recognition or a role change; mentors may guide you. Ethics at work matter.',
      11: 'Jupiter in the 11th is one of the most favourable transits: gains, income, fulfilled wishes and a growing, supportive network.',
      12: 'Jupiter in the 12th favours spending on good causes, travel abroad, pilgrimage and spiritual practice. Watch expenses and rest well.',
    },
    Saturn: {
      1: 'Saturn over the ascendant brings heavier responsibility, fatigue and a restructuring of identity. Discipline, health routines and patience are traditionally rewarded.',
      2: 'Saturn in the 2nd asks for financial discipline and careful speech; family duties grow and savings build slowly.',
      3: 'Saturn in the 3rd is classically favourable: persistence pays, courage grows and long efforts start to succeed.',
      4: 'Saturn in the 4th brings domestic responsibility, property repairs or moves and attention to mother\'s needs. Emotional heaviness is common; slow down.',
      5: 'Saturn in the 5th makes studies, creative work and matters of children serious and slow. Romance may feel tested; structured learning works.',
      6: 'Saturn in the 6th is classically favourable: you outwork competition, clear debts and benefit from strict health routines.',
      7: 'Saturn in the 7th tests partnerships and contracts: commitment, delays and realism in marriage and business. Patience strengthens bonds.',
      8: 'Saturn in the 8th is traditionally demanding: delays, chronic issues and slow transformation. Good for research and settling joint finances; avoid big risks.',
      9: 'Saturn in the 9th questions beliefs and slows luck; father or teachers may need support. Dharma matures through effort.',
      10: 'Saturn in the 10th brings career pressure, authority and accountability. Hard work now builds lasting status; changes of role are common.',
      11: 'Saturn in the 11th is classically favourable: steady gains, older or senior contacts and long-term goals reached.',
      12: 'Saturn in the 12th raises expenses, foreign links, isolation or sleep issues. Spiritual practice and letting go of the old are supported.',
    },
    Rahu: {
      1: 'Rahu over the ascendant stirs ambition, image changes and restlessness; unconventional choices attract you. Keep clarity about what you really want.',
      2: 'Rahu in the 2nd can bring unusual sources of income, changes in diet and blunt or exaggerated speech; family friction is possible.',
      3: 'Rahu in the 3rd is classically favourable: boldness, media, technology and initiative succeed.',
      4: 'Rahu in the 4th unsettles home life: moves, property dealings, a home abroad or a restless mind.',
      5: 'Rahu in the 5th draws you to speculation, unusual ideas and romance; worries about children or studies need grounding.',
      6: 'Rahu in the 6th is classically favourable: you overcome rivals and illness, sometimes through unusual methods.',
      7: 'Rahu in the 7th intensifies partnerships: foreign or unconventional partners, strong attraction, and confusion in contracts if not careful.',
      8: 'Rahu in the 8th brings sudden events, interest in research and the occult, and hidden financial matters. Traditionally a time for caution.',
      9: 'Rahu in the 9th brings unorthodox beliefs, foreign travel and possible friction with father, gurus or tradition.',
      10: 'Rahu in the 10th fuels career ambition and sudden rises, often in technology or foreign settings; office politics need care.',
      11: 'Rahu in the 11th is classically favourable: large gains, an expanding network and desires fulfilled.',
      12: 'Rahu in the 12th points to foreign travel, rising expenses, disturbed sleep and escapism; spiritual retreat helps.',
    },
    Ketu: {
      1: 'Ketu over the ascendant brings detachment from self-image, introspection and health sensitivity. A good time for inner work.',
      2: 'Ketu in the 2nd brings indifference to money or family matters and blunt speech; review what you truly value.',
      3: 'Ketu in the 3rd gives courage in unusual ways and supports spiritual effort; communication may be terse.',
      4: 'Ketu in the 4th brings detachment or restlessness at home and changes around property or mother.',
      5: 'Ketu in the 5th favours spiritual study and intuitive talents; matters of children or romance may feel distant.',
      6: 'Ketu in the 6th is classically favourable: overcoming illness, enemies and obstacles.',
      7: 'Ketu in the 7th can create distance or dissatisfaction in partnerships; honest communication is key.',
      8: 'Ketu in the 8th favours research, mysticism and sudden insight; unexpected events are possible.',
      9: 'Ketu in the 9th brings spiritual seeking and questioning of religion, teachers or the father\'s views.',
      10: 'Ketu in the 10th brings detachment from career goals or sudden changes in work direction.',
      11: 'Ketu in the 11th can bring gains through spiritual or unusual channels and less interest in social networks.',
      12: 'Ketu in the 12th favours meditation, retreat and liberation (moksha); expenses can be sudden.',
    },
  };

  // How fast planets colour a house they pass through.
  const FAST = {
    Sun: 'The Sun spotlights these matters for about a month: attention, authority and ego issues arise here, and energy flows into them.',
    Moon: 'The Moon gives a brief (about 2-day) emotional focus on these matters; moods and day-to-day events lean this way.',
    Mars: 'Mars energises and can heat up these matters: action, push and initiative, but also haste, arguments or minor injuries if careless.',
    Mercury: 'Mercury brings talk, paperwork, learning, trade and short trips around these matters; good for planning and negotiation.',
    Venus: 'Venus brings ease, pleasure, beauty, social harmony and comforts to these matters.',
  };

  // Classical gochara: houses counted from the natal Moon where each planet's transit is favourable.
  const GOOD_FROM_MOON = {
    Sun: [3, 6, 10, 11], Moon: [1, 3, 6, 7, 10, 11], Mars: [3, 6, 11], Mercury: [2, 4, 6, 8, 10, 11],
    Jupiter: [2, 5, 7, 9, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], Saturn: [3, 6, 11], Rahu: [3, 6, 11], Ketu: [3, 6, 11],
  };

  // What a transiting planet does when it passes over a natal planet (same sign).
  const CONTACT = {
    Sun: 'shines a spotlight on',
    Moon: 'briefly stirs emotions around',
    Mars: 'energises, and can inflame,',
    Mercury: 'activates thinking and communication around',
    Jupiter: 'expands, protects and blesses',
    Venus: 'sweetens and brings pleasure to',
    Saturn: 'slows, tests and matures',
    Rahu: 'amplifies, and can unsettle or obsess,',
    Ketu: 'detaches from, and can spiritualise,',
  };

  const AXIS = {
    '1-7': 'Rahu–Ketu across the 1st/7th axis: the balance between self and partner, independence and relationship, is the theme.',
    '2-8': 'Rahu–Ketu across the 2nd/8th axis: money, family resources and joint finances, and sudden changes to security.',
    '3-9': 'Rahu–Ketu across the 3rd/9th axis: own effort and communication versus beliefs, teachers and long journeys.',
    '4-10': 'Rahu–Ketu across the 4th/10th axis: home and inner peace versus career and public life.',
    '5-11': 'Rahu–Ketu across the 5th/11th axis: personal creativity, children and studies versus gains, friends and networks.',
    '6-12': 'Rahu–Ketu across the 6th/12th axis: work, health and daily duties versus rest, expenses, foreign links and spiritual release.',
  };

  root.Readings = { HOUSES, PLANETS, SLOW, FAST, GOOD_FROM_MOON, CONTACT, AXIS };
})(typeof window !== 'undefined' ? window : globalThis);
