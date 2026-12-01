export type CurrencyCode = 'INR' | 'USD' | 'EUR';

export type ItemType = 'Painting' | 'Photograph' | 'Sculpture';

export interface AIAnalysis {
  styleClassification: string;
  dominantPalette: { hex: string; name: string }[];
  compositionScore: number;
  brushworkSignature: string;
  culturalMotifs: string[];
  lightingAndMood: string;
  aiValuationNote: string;
  confidence: number;
  analyzedAt: string;
}

export interface Artwork {
  id: string;
  slug: string;
  title: string;
  artist: string;
  itemType: ItemType;
  year: number;
  collectionSlug: string;
  collectionTitle: string;
  src: string;
  ratio: number; // width / height
  basePriceUSD: number;
  editionSize: number;
  editionsRemaining: number;
  medium: string;
  description: string;
  aiAnalysis: AIAnalysis;
  featured?: boolean;
}

export interface CollectionInfo {
  slug: string;
  title: string;
  eyebrow: string;
  year: number;
  description: string;
}

export type PaperOption =
  | 'Budget Art Paper'
  | 'Giclée Fine Art Paper'
  | 'Hahnemühle German Etching';

export type SizeOption = 'A3' | 'A2' | 'A1' | 'A0';

export type SignatureOption = 'Unsigned' | 'Signed and Numbered';

export type FrameOption = 'Unframed' | 'Classic frame' | 'Framed canvas';

export type FrameColorOption = 'Black' | 'White';

export interface CartItem {
  id: string; // unique key: artworkId + options
  artworkId: string;
  title: string;
  artist: string;
  itemType: ItemType;
  src: string;
  collectionTitle: string;
  paper?: PaperOption;
  size?: SizeOption;
  signature?: SignatureOption;
  frame?: FrameOption;
  frameColor?: FrameColorOption;
  unitPriceUSD: number;
  quantity: number;
}
