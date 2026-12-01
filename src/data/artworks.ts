import type { Artwork, CollectionInfo } from '../types/artwork';

export const INITIAL_COLLECTIONS: CollectionInfo[] = [
  {
    slug: 'its-2027-and-youre-in-the-studio',
    title: "It's 2027 and you're in the Studio",
    eyebrow: 'YOU ARE WALKING PAST',
    year: 2027,
    description:
      "It’s 2027 and You’re in the Studio is Manasi Bhaumik’s flagship collection where hand-painted Indian miniature, folk, and nocturnal studies meet neural visual analysis. Drawing on timeless pigment traditions and 2027 AI curatorial telemetry, each piece bridges ancestral craft with contemporary collector editions.",
  },
  {
    slug: 'sacred-and-folk-lineages',
    title: 'Sacred & Folk Lineages',
    eyebrow: 'YOU ARE WALKING PAST',
    year: 2027,
    description:
      'Rooted in Kalighat patachitra and Jamini Roy’s bold tempera geometry, Sacred & Folk Lineages celebrates divine iconography and maternal warmth through sweeping charcoal contours, vermilion sindoor, and deep indigo washes.',
  },
  {
    slug: 'mithila-bestiary',
    title: 'Mithila Bestiary',
    eyebrow: 'YOU ARE WALKING PAST',
    year: 2027,
    description:
      'An intimate series of Madhubani-inspired fine-line ink and mineral pigment works, mapping auspicious twin fish, lotus ponds, and nocturnal owls within rhythmic geometric borders.',
  },
];

export const INITIAL_ARTWORKS: Artwork[] = [
  {
    id: 'art-01',
    slug: 'bani-thani-and-the-lotus',
    title: 'Bani Thani & The Lotus',
    artist: 'Manasi Bhaumik',
    itemType: 'Painting',
    year: 2027,
    collectionSlug: 'its-2027-and-youre-in-the-studio',
    collectionTitle: "It's 2027 and you're in the Studio",
    src: '/artworks/01-bani-thani-lotus.jpg',
    ratio: 0.74,
    basePriceUSD: 85,
    editionSize: 1,
    editionsRemaining: 1,
    medium: 'Gouache & Mineral Pigment on Archival Paper',
    description:
      'A Kishangarh-inspired profile portrait framed inside a deep charcoal oval medallion and saffron-yellow lotus border. The subject holds a freshly bloomed pink padma, adorned with delicate pearl strands and gold-ochre odhani.',
    aiAnalysis: {
      styleClassification: 'Kishangarh Bani Thani Miniature Revival',
      dominantPalette: [
        { hex: '#1F2629', name: 'Charcoal Medallion' },
        { hex: '#E3D53B', name: 'Haldi Yellow' },
        { hex: '#E58093', name: 'Padma Rose' },
        { hex: '#63B85A', name: 'Parrot Emerald' },
      ],
      compositionScore: 97,
      brushworkSignature:
        'Precision mineral-matte flat washes paired with micro-stippled gold veil patterns and elongated lotus-petal eye contours.',
      culturalMotifs: [
        'Kishangarh Elongated Eye & Arch',
        'Pink Lotus (Padma) Offering',
        'Floral Vine Border',
      ],
      lightingAndMood:
        'High-contrast obsidian oval halo isolates luminous celadon skin tones in serene devotional poise.',
      aiValuationNote:
        '2027 Neural Curatorial Index: 97/100 compositional symmetry; top-tier collector demand for heritage miniature portraiture.',
      confidence: 98.7,
      analyzedAt: '2027-01-14',
    },
    featured: true,
  },
  {
    id: 'art-02',
    slug: 'orchard-triptych-cherries-lemons-melon',
    title: 'Orchard Triptych: Cherries, Lemons & Melon',
    artist: 'Manasi Bhaumik',
    itemType: 'Painting',
    year: 2027,
    collectionSlug: 'its-2027-and-youre-in-the-studio',
    collectionTitle: "It's 2027 and you're in the Studio",
    src: '/artworks/02-orchard-triptych.jpg',
    ratio: 0.46,
    basePriceUSD: 110,
    editionSize: 1,
    editionsRemaining: 1,
    medium: 'Acrylic & Oil Pastel on Framed Panels (Triptych)',
    description:
      'Three vertically stacked botanical fruit studies—crimson cherries against cobalt sky, sun-drenched lemon slices amid deep emerald leaves, and ruby watermelon wedges—capturing tactile brushwork and vivid summer chroma.',
    aiAnalysis: {
      styleClassification: 'Contemporary Expressive Still-Life Triptych',
      dominantPalette: [
        { hex: '#C9302C', name: 'Cherry Crimson' },
        { hex: '#F0DA43', name: 'Citron Yellow' },
        { hex: '#287D4E', name: 'Foliage Viridian' },
        { hex: '#2C75B8', name: 'Cerulean Sky' },
      ],
      compositionScore: 94,
      brushworkSignature:
        'Expressive impasto-like directional strokes with layered complementary underpainting around each fruit form.',
      culturalMotifs: [
        'Three-Tier Vertical Triptych',
        'Botanical Chromatic Triad',
        'Tactile Studio Framing',
      ],
      lightingAndMood:
        'Vibrant tropical daylight saturation balanced by matte black gallery frames.',
      aiValuationNote:
        '2027 Neural Curatorial Index: Multi-panel vertical cadence drives 1.4x interior-design collector interest.',
      confidence: 97.4,
      analyzedAt: '2027-01-16',
    },
    featured: true,
  },
  {
    id: 'art-03',
    slug: 'twilight-lantern-studio-study',
    title: 'Twilight Lantern (Studio Table)',
    artist: 'Manasi Bhaumik',
    itemType: 'Painting',
    year: 2027,
    collectionSlug: 'its-2027-and-youre-in-the-studio',
    collectionTitle: "It's 2027 and you're in the Studio",
    src: '/artworks/03-twilight-lantern.jpg',
    ratio: 0.46,
    basePriceUSD: 65,
    editionSize: 1,
    editionsRemaining: 1,
    medium: 'Acrylic on Canvas Board (with Studio Brushes)',
    description:
      'An intimate behind-the-scenes studio photograph of a miniature canvas depicting a glowing amber street lantern at dusk under autumn leaves, resting beside Manasi’s fine sable brushes and pigment jars.',
    aiAnalysis: {
      styleClassification: 'Nocturnal Atmospheric Miniature & Process Study',
      dominantPalette: [
        { hex: '#D94326', name: 'Lantern Ember' },
        { hex: '#5D6E7A', name: 'Dusk Slate' },
        { hex: '#D8D6CF', name: 'Studio Linen' },
        { hex: '#C48A3B', name: 'Autumn Ochre' },
      ],
      compositionScore: 92,
      brushworkSignature:
        'Soft dry-brush scumbling for mist diffusion contrasted against crisp ironwork silhouettes.',
      culturalMotifs: [
        'Colonial Iron Street Lamp',
        'Autumn Foliage Drift',
        'Artist Workbench Provenance',
      ],
      lightingAndMood:
        'Warm incandescent core radiating through cool evening mist; authentic studio-table intimacy.',
      aiValuationNote:
        '2027 Neural Curatorial Index: Process-documented originals carry verified studio provenance premium.',
      confidence: 96.8,
      analyzedAt: '2027-01-18',
    },
    featured: true,
  },
  {
    id: 'art-04',
    slug: 'maa-durga-the-third-eye',
    title: 'Maa Durga: The Third Eye',
    artist: 'Manasi Bhaumik',
    itemType: 'Painting',
    year: 2027,
    collectionSlug: 'sacred-and-folk-lineages',
    collectionTitle: 'Sacred & Folk Lineages',
    src: '/artworks/04-maa-durga-gaze.jpg',
    ratio: 0.7,
    basePriceUSD: 95,
    editionSize: 1,
    editionsRemaining: 1,
    medium: 'Tempera & Ink on Heavyweight Cartridge Paper',
    description:
      'A commanding close-up of Devi Durga rendered in the Bengal Kalighat tradition. Her turmeric-gold visage and sweeping kohl-lined eyes emerge from folds of crimson and ash-grey drapery.',
    aiAnalysis: {
      styleClassification: 'Bengal Kalighat & Modernist Sacred Portraiture',
      dominantPalette: [
        { hex: '#E5CE3A', name: 'Turmeric Gold' },
        { hex: '#9E212E', name: 'Alta Crimson' },
        { hex: '#1B1B1A', name: 'Kajal Black' },
        { hex: '#8A8984', name: 'Ash Drapery' },
      ],
      compositionScore: 98,
      brushworkSignature:
        'Fluid sweeping ink contours with graduated tonal shading across the temple brow and nose bridge.',
      culturalMotifs: [
        'Trinetra (Third Eye) & Chandra Bindu',
        'Kalighat Sweeping Eye Geometry',
        'Shakti Crimson Veil',
      ],
      lightingAndMood:
        'Fierce yet compassionate stillness; sculptural chiaroscuro inside flat folk-modern planes.',
      aiValuationNote:
        '2027 Neural Curatorial Index: Highest visual salience score (98/100) across all 2027 sacred works.',
      confidence: 99.1,
      analyzedAt: '2027-01-20',
    },
    featured: true,
  },
  {
    id: 'art-05',
    slug: 'dakshinakali-in-hibiscus',
    title: 'Dakshinakali in Hibiscus',
    artist: 'Manasi Bhaumik',
    itemType: 'Painting',
    year: 2027,
    collectionSlug: 'sacred-and-folk-lineages',
    collectionTitle: 'Sacred & Folk Lineages',
    src: '/artworks/05-dakshinakali-hibiscus.jpg',
    ratio: 0.68,
    basePriceUSD: 105,
    editionSize: 1,
    editionsRemaining: 1,
    medium: 'Acrylic on Stretched Canvas',
    description:
      'A radiant frontal icon of Maa Kali framed by a garland of crimson jaba (hibiscus) blossoms, gilded filigree crown, and a fiery burnt-sienna aura.',
    aiAnalysis: {
      styleClassification: 'Devotional Iconography & Folk-Baroque Acrylic',
      dominantPalette: [
        { hex: '#161616', name: 'Cosmic Obsidian' },
        { hex: '#B5242E', name: 'Jaba Hibiscus' },
        { hex: '#E8C547', name: 'Temple Gold' },
        { hex: '#1F3E8C', name: 'Midnight Indigo' },
      ],
      compositionScore: 96,
      brushworkSignature:
        'Symmetrical frontal iconography with fine gold-ochre filigree highlights and textured petal layering.',
      culturalMotifs: [
        'Rakta-Jaba (Red Hibiscus) Garland',
        'Crescent Moon & Third Eye',
        'Gilded Nose Ring (Nath)',
      ],
      lightingAndMood:
        'Luminous burnt-orange halo radiating outward from deep cosmic black.',
      aiValuationNote:
        '2027 Neural Curatorial Index: Strongest collector velocity in the Sacred & Folk Lineages series.',
      confidence: 98.9,
      analyzedAt: '2027-01-22',
    },
    featured: true,
  },
  {
    id: 'art-06',
    slug: 'mother-and-child-in-indigo',
    title: 'Mother & Child in Indigo',
    artist: 'Manasi Bhaumik',
    itemType: 'Painting',
    year: 2027,
    collectionSlug: 'sacred-and-folk-lineages',
    collectionTitle: 'Sacred & Folk Lineages',
    src: '/artworks/06-mother-and-child-indigo.jpg',
    ratio: 0.72,
    basePriceUSD: 80,
    editionSize: 1,
    editionsRemaining: 1,
    medium: 'Tempera & Gouache on Paper',
    description:
      'Inspired by Jamini Roy’s iconic Bengali folk modernism, a mother wrapped in a star-flecked ultramarine sari cradles her wide-eyed child against a warm terracotta sky.',
    aiAnalysis: {
      styleClassification: 'Jamini Roy Neo-Folk Tempera Tradition',
      dominantPalette: [
        { hex: '#12469E', name: 'Ultramarine Indigo' },
        { hex: '#E8D93B', name: 'Ochre Gold' },
        { hex: '#B86A4D', name: 'Baked Terracotta' },
        { hex: '#141413', name: 'Lampblack' },
      ],
      compositionScore: 95,
      brushworkSignature:
        'Unbroken rhythmic black outlines enclosing flat, saturated mineral color fields and geometric border ticks.',
      culturalMotifs: [
        'Pata-Chitra Oval Embrace',
        'Bengali Maternal Motif',
        'Terracotta & Indigo Contrast',
      ],
      lightingAndMood:
        'Tender, protective warmth anchored by bold folk geometry.',
      aiValuationNote:
        '2027 Neural Curatorial Index: High aesthetic harmony (95/100); ideal centerpiece for minimalist interiors.',
      confidence: 98.2,
      analyzedAt: '2027-01-24',
    },
  },
  {
    id: 'art-07',
    slug: 'makhan-chor-krishna-and-yashoda',
    title: 'Makhan Chor: Krishna & Yashoda',
    artist: 'Manasi Bhaumik',
    itemType: 'Painting',
    year: 2027,
    collectionSlug: 'sacred-and-folk-lineages',
    collectionTitle: 'Sacred & Folk Lineages',
    src: '/artworks/07-makhan-chor-krishna.jpg',
    ratio: 0.69,
    basePriceUSD: 90,
    editionSize: 1,
    editionsRemaining: 1,
    medium: 'Gouache & Ink on Archival Board',
    description:
      'Young blue-skinned Krishna reaches playfully for freshly churned butter as Mother Yashoda, draped in a striped forest-green sari, works the wooden churning staff beneath an arched village doorway.',
    aiAnalysis: {
      styleClassification: 'Narrative Bengali Folk-Modernist Gouache',
      dominantPalette: [
        { hex: '#164BB5', name: 'Krishna Cobalt' },
        { hex: '#D62B22', name: 'Vermilion Door' },
        { hex: '#1E6E3E', name: 'Sari Emerald' },
        { hex: '#EDE36B', name: 'Butter Cream' },
      ],
      compositionScore: 96,
      brushworkSignature:
        'Architectural framing with crisp white dot-ornamentation and bold primary color blocking.',
      culturalMotifs: [
        'Dadhi-Manthana (Butter Churning)',
        'Arched Courtyard Threshold',
        'Classical Patachitra Profile',
      ],
      lightingAndMood:
        'Joyful narrative energy anchored by a blazing vermilion backdrop.',
      aiValuationNote:
        '2027 Neural Curatorial Index: Exceptional storytelling density and primary-color balance.',
      confidence: 98.5,
      analyzedAt: '2027-01-25',
    },
  },
  {
    id: 'art-08',
    slug: 'twin-golden-fish-in-lotus-pond',
    title: 'Twin Golden Fish in Lotus Pond',
    artist: 'Manasi Bhaumik',
    itemType: 'Painting',
    year: 2027,
    collectionSlug: 'mithila-bestiary',
    collectionTitle: 'Mithila Bestiary',
    src: '/artworks/08-mithila-twin-fish.jpg',
    ratio: 0.77,
    basePriceUSD: 78,
    editionSize: 1,
    editionsRemaining: 1,
    medium: 'Fine-Line Ink & Gouache on Handmade Paper',
    description:
      'Two auspicious Mithila fish glide in opposite directions through a hatched sky-blue pond of blooming pink lotuses and swaying reeds, enclosed by a leafy yellow-and-cobalt border.',
    aiAnalysis: {
      styleClassification: 'Madhubani / Mithila Kachni & Bharni Synthesis',
      dominantPalette: [
        { hex: '#7DAEE0', name: 'Pond Cerulean' },
        { hex: '#E8DF38', name: 'Marigold Yellow' },
        { hex: '#E57A9E', name: 'Lotus Pink' },
        { hex: '#1A2B8C', name: 'Royal Border Blue' },
      ],
      compositionScore: 97,
      brushworkSignature:
        'Micro-hatched water stippling paired with scalloped fish-scale linework and parallel-ribbed lotus petals.',
      culturalMotifs: [
        'Matsya Yugma (Auspicious Twin Fish)',
        'Kachni Parallel Linework',
        'Botanical Creeper Border',
      ],
      lightingAndMood:
        'Rhythmic, meditative abundance; crisp daylight clarity.',
      aiValuationNote:
        '2027 Neural Curatorial Index: Intricate line density (97/100) makes this a standout in A1/A0 archival prints.',
      confidence: 99.0,
      analyzedAt: '2027-01-27',
    },
    featured: true,
  },
  {
    id: 'art-09',
    slug: 'three-owls-of-the-banyan',
    title: 'Three Owls of the Banyan',
    artist: 'Manasi Bhaumik',
    itemType: 'Painting',
    year: 2027,
    collectionSlug: 'mithila-bestiary',
    collectionTitle: 'Mithila Bestiary',
    src: '/artworks/09-mithila-three-owls.jpg',
    ratio: 0.78,
    basePriceUSD: 82,
    editionSize: 1,
    editionsRemaining: 1,
    medium: 'Archival Black & Vermilion Ink on Paper',
    description:
      'Three wide-eyed owls—guardians of wisdom and Lakshmi’s vahana—perch side by side on a patterned branch amid hundreds of hand-hatched leaves, framed by a crimson Madhubani border.',
    aiAnalysis: {
      styleClassification: 'Madhubani Monochrome & Crimson Kachni Ink',
      dominantPalette: [
        { hex: '#141414', name: 'Sumi Ink' },
        { hex: '#BD2B2B', name: 'Sindoor Red' },
        { hex: '#DCE8DF', name: 'Soft Mint Paper' },
        { hex: '#D99E8C', name: 'Blush Hatching' },
      ],
      compositionScore: 98,
      brushworkSignature:
        'Extraordinary hand-drawn kachni cross-hatching across every feather, leaf vein, and border arc.',
      culturalMotifs: [
        'Ulooka (Sacred Owl Trio)',
        'Tree of Life Canopy',
        'Geometric Scallop Border',
      ],
      lightingAndMood:
        'Quiet nocturnal vigilance balanced by warm terracotta-pink hatching.',
      aiValuationNote:
        '2027 Neural Curatorial Index: Peak linework complexity score (98/100); strong appeal for ink-print collectors.',
      confidence: 99.2,
      analyzedAt: '2027-01-29',
    },
  },
];
