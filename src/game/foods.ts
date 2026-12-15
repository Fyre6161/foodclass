export type Biome = "meadow" | "forest" | "desert" | "tundra" | "swamp" | "ocean" | "volcanic";

export interface FoodDef {
  id: string;
  name: string;
  emoji: string;
  biome: Biome;
  blurb: string;
  rarity: "common" | "uncommon" | "rare" | "legendary";
}

export const FOODS: FoodDef[] = [
  // Meadow
  { id: "apple", name: "Apple", emoji: "🍎", biome: "meadow", blurb: "Crisp and sweet, straight off the branch.", rarity: "common" },
  { id: "strawberry", name: "Strawberry", emoji: "🍓", biome: "meadow", blurb: "A sun-ripened jewel of the grasslands.", rarity: "common" },
  { id: "honey", name: "Honeycomb", emoji: "🍯", biome: "meadow", blurb: "Stolen fair and square from the bees.", rarity: "uncommon" },
  { id: "egg", name: "Egg", emoji: "🥚", biome: "meadow", blurb: "Found nesting in the tall grass.", rarity: "common" },
  { id: "cheese", name: "Cheese Wheel", emoji: "🧀", biome: "meadow", blurb: "Left to age in a hillside cellar.", rarity: "uncommon" },
  { id: "corn", name: "Corn", emoji: "🌽", biome: "meadow", blurb: "Golden kernels swaying in the breeze.", rarity: "common" },

  // Forest
  { id: "mushroom", name: "Mushroom", emoji: "🍄", biome: "forest", blurb: "Sprouting from the mossy floor.", rarity: "common" },
  { id: "berries", name: "Wild Berries", emoji: "🫐", biome: "forest", blurb: "A thicket of tart, dusky blue.", rarity: "common" },
  { id: "chestnut", name: "Chestnut", emoji: "🌰", biome: "forest", blurb: "Wear gloves. The burrs bite.", rarity: "uncommon" },
  { id: "walnut", name: "Walnut", emoji: "🥜", biome: "forest", blurb: "Crack it open for the treasure inside.", rarity: "common" },
  { id: "pear", name: "Pear", emoji: "🍐", biome: "forest", blurb: "Buttery soft at the perfect moment.", rarity: "common" },
  { id: "syrup", name: "Maple Syrup", emoji: "🍁", biome: "forest", blurb: "Tapped from the old trees.", rarity: "rare" },

  // Desert
  { id: "cactus", name: "Cactus Fruit", emoji: "🌵", biome: "desert", blurb: "Worth every spike in your paw.", rarity: "uncommon" },
  { id: "date", name: "Dates", emoji: "🌴", biome: "desert", blurb: "Caramel sweetness from the oasis palms.", rarity: "uncommon" },
  { id: "melon", name: "Melon", emoji: "🍈", biome: "desert", blurb: "Cool and green, hiding from the sun.", rarity: "common" },
  { id: "pepper", name: "Chili Pepper", emoji: "🌶️", biome: "desert", blurb: "The dunes grow the hottest ones.", rarity: "rare" },
  { id: "insect", name: "Roasted Grub", emoji: "🐛", biome: "desert", blurb: "Crunchy. Surprisingly nutty.", rarity: "rare" },

  // Tundra
  { id: "fish", name: "Fish", emoji: "🐟", biome: "tundra", blurb: "Snagged through a hole in the ice.", rarity: "common" },
  { id: "cloudberry", name: "Cloudberry", emoji: "🧺", biome: "tundra", blurb: "Golden arctic gold, glowing under snow.", rarity: "rare" },
  { id: "seal", name: "Smoked Seal Meat", emoji: "🥓", biome: "tundra", blurb: "A hardy staple of the far north.", rarity: "uncommon" },

  // Swamp
  { id: "frog", name: "Frog Legs", emoji: "🐸", biome: "swamp", blurb: "Tender, delicate, mildly brave of you.", rarity: "uncommon" },
  { id: "lotus", name: "Lotus Root", emoji: "🪷", biome: "swamp", blurb: "Crunchy rings from the muck below.", rarity: "rare" },
  { id: "rice", name: "Wild Rice", emoji: "🍚", biome: "swamp", blurb: "Harvested grain by grain.", rarity: "common" },

  // Volcanic
  { id: "salt", name: "Salt Crystal", emoji: "🧂", biome: "volcanic", blurb: "Crystallized on the ash flats.", rarity: "common" },
  { id: "obsidian", name: "Ember Truffle", emoji: "🖤", biome: "volcanic", blurb: "Roasted alive by the mountain's breath.", rarity: "rare" },
  { id: "dragonegg", name: "Dragon Fruit", emoji: "🐲", biome: "volcanic", blurb: "Legend says the mountain grew it. Legend may be right.", rarity: "legendary" },

  // Ocean
  { id: "seaweed", name: "Seaweed", emoji: "🌿", biome: "ocean", blurb: "Washed up, still glistening.", rarity: "common" },
  { id: "crab", name: "Crab", emoji: "🦀", biome: "ocean", blurb: "Pinched a few times to get it.", rarity: "uncommon" },
  { id: "shell", name: "Abalone", emoji: "🐚", biome: "ocean", blurb: "A pearl of the shoreline.", rarity: "rare" },
  { id: "squid", name: "Squid", emoji: "🦑", biome: "ocean", blurb: "Inked you on the way into the net.", rarity: "rare" },
  { id: "shrimp", name: "Shrimp", emoji: "🦐", biome: "ocean", blurb: "Snacked on in the shallows.", rarity: "common" },
  { id: "tropical", name: "Tropical Fruit", emoji: "🥭", biome: "ocean", blurb: "Sun-warmed on the beach at dawn.", rarity: "common" },
];

export const RARITY_COLOR: Record<FoodDef["rarity"], string> = {
  common: "text-stone-300",
  uncommon: "text-emerald-300",
  rare: "text-sky-300",
  legendary: "text-amber-300",
};

export const RARITY_BORDER: Record<FoodDef["rarity"], string> = {
  common: "border-stone-600",
  uncommon: "border-emerald-600",
  rare: "border-sky-600",
  legendary: "border-amber-500",
};

export const BIOME_LABEL: Record<Biome, string> = {
  meadow: "Sunmeadow",
  forest: "Eldergrove",
  desert: "The Scorchlands",
  tundra: "Frostspire Reach",
  swamp: "Murkfen",
  ocean: "The Endless Blue",
  volcanic: "Mount Cinder",
};
