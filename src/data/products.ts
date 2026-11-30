import { Product } from '../types';

/**
 * CENTRALIZED PRODUCT SYSTEM
 * 
 * You can easily edit:
 * - image URLs (replace placehold.co links with your own image paths or URLs)
 * - product names
 * - prices
 * - original prices & discounts
 * - descriptions
 * - categories
 * - product links (e.g. 'https://example.com/product' or empty string '')
 * - availability (e.g. 'In Stock', 'Pre-order', 'Out of Stock')
 * 
 * Each product has its own dedicated 4-image gallery array.
 */

export const CATEGORIES = [
  "Home Decor",
  "Teddy Bears",
  "Surprise Jewelry Gift Box",
  "valentine's, longdistance ,anniversary",
  "Keepsake Boxes",
  "Anniversary Gifts",
  "Wooden Gifts",
  "Personalized Gifts",
  "Romantic Tokens"
];

export const OCCASIONS = [
  "Valentine's Day",
  "Long Distance",
  "Anniversary",
  "Birthday",
  "Just Because"
];

export const MOCK_PRODUCTS: Product[] = [
  {
    "id": "product-1",
    "name": "Romantic Penguin Showpiece Acrylic Plaque with Wooden Base",
    "category": "valentine's, longdistance ,anniversary",
    "price": 119,
    "originalPrice": 142,
    "discount": 23,
    "description": "Valentine’s Day Acrylic Plaque with Wooden Base | Romantic Penguin Quote Desktop Showpiece | Cute Love Decor Gift for Boyfriend, Girlfriend, Birthday & Valentine",
    "image": "https://m.media-amazon.com/images/I/51c4Br02fJL._SL1500_.jpg",
    "images": [
      "https://m.media-amazon.com/images/I/51c4Br02fJL._SL1500_.jpg",
      "https://m.media-amazon.com/images/I/61L7S+9HMRL._SL1500_.jpg",
      "https://m.media-amazon.com/images/I/618jSi7uRIL._SL1500_.jpg",
      "https://m.media-amazon.com/images/I/71Fw228u6TL._SL1500_.jpg"
    ],
    "productLink": "",
    "rating": 4.8,
    "reviewsCount": 24,
    "availability": "In Stock",
    "occasion": "Valentine's Day",
    "bestSeller": true,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-001",
      "Material": "Premium Clear Acrylic Plaque with Solid Wooden Base",
      "Design": "Romantic Penguin Mate Quote & Cute Illustration",
      "Usage": "Desktop / Nightstand Love Showpiece Decor",
      "Occasion": "Valentine’s Day, Anniversary, Birthday, Boyfriend & Girlfriend Gift"
    }
  },
  {
    "id": "product-2",
    "name": "Love Pearl Kit",
    "category": "Surprise Jewelry Gift Box",
    "price": 119,
    "originalPrice": 155,
    "discount": 23,
    "description": "Love Pearl Wish Gift Kit with Pendant Necklace Earrings Ring for Women & Girls | Surprise Jewelry Gift Box | Romantic Gift for Birthday Anniversary Valentine | Unique Gift Set",
    "image": "https://m.media-amazon.com/images/I/51uYNs4dRDL._SY695_.jpg",
    "images": [
      "https://m.media-amazon.com/images/I/51uYNs4dRDL._SY695_.jpg",
      "https://m.media-amazon.com/images/I/61malfylS+L._SY695_.jpg",
      "https://m.media-amazon.com/images/I/61mFXDkRZlL._SY695_.jpg",
      "https://m.media-amazon.com/images/I/61Xxv4tYilL._SY695_.jpg"
    ],
    "productLink": "",
    "rating": 4.9,
    "reviewsCount": 28,
    "availability": "In Stock",
    "occasion": "Valentine's Day",
    "bestSeller": true,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-002",
      "Set Includes": "Sealed Oyster Can with Real Cultured Pearl, Cage Pendant Necklace, Matching Earrings, and Adjustable Ring",
      "Metal": "Silver Plated Alloy with Hypoallergenic Finish",
      "Theme": "Surprise Wish Pearl Harvesting Ceremony",
      "Occasion": "Birthday, Anniversary, Valentine's Day, Romantic Gift for Her"
    }
  },
  {
    "id": "product-3",
    "name": "Things I Love About You Wooden Keepsake Box",
    "category": "Anniversary Gifts",
    "price": 129,
    "originalPrice": 199,
    "discount": 23,
    "description": "eCraftIndia Brown Wooden Things I Love About You Puzzle Valentine Day Gift Box | Valentines Gift for Girlfriend Boyfriend Husband Wife Her Him | Decoration Items",
    "image": "https://m.media-amazon.com/images/I/71Cy2b4xZJL._SL1103_.jpg",
    "images": [
      "https://m.media-amazon.com/images/I/71Cy2b4xZJL._SL1103_.jpg",
      "https://m.media-amazon.com/images/I/71oRPeYxrlL._SL1500_.jpg",
      "https://m.media-amazon.com/images/I/71OdkhGILOL._SL1109_.jpg",
      "https://m.media-amazon.com/images/I/81+khgws8VL._SL1500_.jpg",
      "https://m.media-amazon.com/images/I/81qsRUdevLL._SL1500_.jpg"
    ],
    "productLink": "",
    "rating": 4.9,
    "reviewsCount": 42,
    "availability": "In Stock",
    "occasion": "Anniversary",
    "bestSeller": true,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-003",
      "Brand & Material": "eCraftIndia Premium Brown Handcrafted Wood",
      "Lid Inscription": "\"Things I Love About you...\"",
      "Contents": "Engraved Wooden Keepsake Box with Wooden Heart Puzzle Pieces",
      "Occasion": "Valentines Gift for Girlfriend, Boyfriend, Husband, Wife"
    }
  },
  {
    "id": "product-4",
    "name": "\"Things I Love About You\" Wooden Heart Puzzle Box",
    "category": "Wooden Gifts",
    "price": 139,
    "originalPrice": 181,
    "discount": 23,
    "description": "Handcrafted wooden keepsake box with 'Things I Love About you...' engraved on the lid. Features an interlocking laser-cut wooden jigsaw heart puzzle where every piece reveals a heartfelt expression of love.",
    "image": "https://rukminim2.flixcart.com/image/1272/1272/xif0q/stuffed-toy/e/o/r/disney-stitch-soft-stuffed-plush-animal-toy-for-kids-and-gift-resized-original-imahk4fgyrmbsmwd.jpeg?q=90",
    "images": [
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/stuffed-toy/e/o/r/disney-stitch-soft-stuffed-plush-animal-toy-for-kids-and-gift-resized-original-imahk4fgyrmbsmwd.jpeg?q=90",
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/stuffed-toy/n/o/4/disney-stitch-soft-stuffed-plush-animal-toy-for-kids-and-gift-original-imahk4fguh2te6dy.jpeg?q=90",
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/stuffed-toy/0/d/l/soft-stitch-toy-plush-teddy-cute-cartoon-kids-gift-toy-25-cuddle-original-imahn82kcknwzvam.jpeg?q=90",
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/stuffed-toy/b/b/e/soft-stitch-toy-plush-teddy-cute-cartoon-kids-gift-toy-25-cuddle-original-imahn83qugcpzdkh.jpeg?q=90"
    ],
    "productLink": "",
    "rating": 4.9,
    "reviewsCount": 36,
    "availability": "In Stock",
    "occasion": "Valentine's Day",
    "bestSeller": true,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-004",
      "Box Dimensions": "10.5 cm x 10.5 cm x 3 cm (4.13\" x 4.13\" x 1.18\")",
      "Material": "Natural Handcrafted Wood & Precision Laser Engraving",
      "Lid Inscription": "\"Things I Love About you...\"",
      "Contents": "Engraved Wooden Keepsake Box with Interlocking Heart Puzzle Pieces",
      "Puzzle Engravings": "\"You Make me Feel Special, You are my Lucky Charm, You are Always By My Side, You Make me Happy, You are My World, and more\""
    }
  },
  {
    "id": "product-5",
    "name": "ADORA Hoodie Teddy Bear Soft Toy (Blue) - 30 cm",
    "category": "Teddy Bears",
    "price": 949,
    "originalPrice": 1299,
    "discount": 27,
    "description": "ADORA Hoodie Teddy Bear Soft Toy | Cute Huggable Plushie for Kids & Girls | Blue Soft Toy Gift | Birthday Gift Teddy Bear with Hoodie | Soft Plush Toy for Girlfriend & Sister- 30 cm",
    "image": "https://m.media-amazon.com/images/I/61gX8fOKwwL._SY300_SX300_QL70_FMwebp_.jpg",
    "images": [
      "https://m.media-amazon.com/images/I/61gX8fOKwwL._SY300_SX300_QL70_FMwebp_.jpg",
      "https://m.media-amazon.com/images/I/61cODFNsMQL._SX679_.jpg",
      "https://m.media-amazon.com/images/I/61asu33My6L._SX679_.jpg",
      "https://m.media-amazon.com/images/I/61mjgwvqMdL._SX679_.jpg"
    ],
    "productLink": "",
    "rating": 4.9,
    "reviewsCount": 20,
    "availability": "In Stock",
    "occasion": "Birthday",
    "bestSeller": false,
    "newArrival": true,
    "specifications": {
      "Item Code": "SLOT-005",
      "Brand": "ADORA",
      "Size": "30 cm",
      "Outfit": "Removable Stylish Blue Hoodie",
      "Material": "Ultra-Soft Plush & Hypoallergenic PP Cotton",
      "Occasion": "Birthday Gift, Valentine's Day, Gift for Girlfriend & Sister"
    }
  },
  {
    "id": "product-6",
    "name": "TAS Decorative Pink & Yellow Sunflower Plush Pillow",
    "category": "Home Decor",
    "price": 349,
    "originalPrice": 499,
    "discount": 30,
    "description": "TAS Decorative Pink & Yellow Sunflower Pillow | Cute Stuffed Plush Flower Cushion for Couch, Bed, Chair & Floor Decor | Soft Aesthetic Gift for Kids & Loved Ones",
    "image": "https://rukminim2.flixcart.com/image/1272/1272/xif0q/stuffed-toy/z/c/p/decorative-pink-yellow-sunflower-cute-stuffed-pillow-for-couch-original-imahmvtegehwazdw.jpeg?q=90",
    "images": [
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/stuffed-toy/z/c/p/decorative-pink-yellow-sunflower-cute-stuffed-pillow-for-couch-original-imahmvtegehwazdw.jpeg?q=90",
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/stuffed-toy/8/x/j/decorative-pink-yellow-sunflower-cute-stuffed-pillow-for-couch-original-imahmvte6pmu2erf.jpeg?q=90",
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/stuffed-toy/3/c/t/decorative-pink-yellow-sunflower-pillow-cute-plush-pillow-for-original-imahmvumtq5b5hz4.jpeg?q=90"
    ],
    "productLink": "",
    "rating": 4.8,
    "reviewsCount": 22,
    "availability": "In Stock",
    "occasion": "Birthday",
    "bestSeller": false,
    "newArrival": true,
    "specifications": {
      "Item Code": "SLOT-006",
      "Brand": "TAS",
      "Design": "Pink & Yellow Sunflower Blossom",
      "Material": "Ultra-Soft Plush Velvet with Resilient PP Cotton Filling",
      "Usage": "Sofa Cushion, Chair Pillow, Bedroom & Aesthetic Room Decor"
    }
  },
  {
    "id": "product-7",
    "name": "Snuglystuff Brozeet Avocado Soft Toy - 30 cm (Green)",
    "category": "Teddy Bears",
    "price": 589,
    "originalPrice": 799,
    "discount": 26,
    "description": "Snuglystuff Brozeet Avocado Soft Plush Toy - 30 cm (Green) | Ultra-Soft Huggable Cuddle Pillow Doll | Cute Valentine, Birthday & Anniversary Gift for Kids & Loved Ones",
    "image": "https://rukminim2.flixcart.com/image/1272/1272/xif0q/doll-doll-house/a/e/s/latest-brozeet-avocado-snugly-stuff-original-imahh6uxfqcchhyb.jpeg?q=90",
    "images": [
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/doll-doll-house/a/e/s/latest-brozeet-avocado-snugly-stuff-original-imahh6uxfqcchhyb.jpeg?q=90",
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/doll-doll-house/r/a/y/latest-brozeet-avocado-snugly-stuff-original-imahh6uxzrhbchqe.jpeg?q=90"
    ],
    "productLink": "",
    "rating": 4.7,
    "reviewsCount": 24,
    "availability": "In Stock",
    "occasion": "Birthday",
    "bestSeller": false,
    "newArrival": true,
    "specifications": {
      "Item Code": "SLOT-007",
      "Brand": "Snuglystuff Brozeet",
      "Size": "30 cm",
      "Color": "Avocado Green",
      "Material": "Ultra-Soft Non-Toxic Huggable Plush Fabric",
      "Occasion": "Birthday, Valentine's Day, Anniversary & Room Decor"
    }
  },
  {
    "id": "product-8",
    "name": "IMNISHNAY Cute Rabbit LED Desk Lamp (Green)",
    "category": "Home Decor",
    "price": 499,
    "originalPrice": 699,
    "discount": 29,
    "description": "IMNISHNAY Cute Rabbit LED Desk Lamp for Study & Reading | Eye-Caring LED Table Lamp | Soft Touch Night Light for Kids, Bedroom, Study Table & Office | USB Rechargeable (Green)",
    "image": "https://m.media-amazon.com/images/I/51W6M1e1woL._SX679_.jpg",
    "images": [
      "https://m.media-amazon.com/images/I/51W6M1e1woL._SX679_.jpg",
      "https://m.media-amazon.com/images/I/51Y04vVHFwL._SL1500_.jpg",
      "https://m.media-amazon.com/images/I/61rmhTrmkcL._SL1500_.jpg",
      "https://m.media-amazon.com/images/I/41aJtBXESwL.jpg"
    ],
    "productLink": "",
    "rating": 4.8,
    "reviewsCount": 26,
    "availability": "In Stock",
    "occasion": "Birthday",
    "bestSeller": false,
    "newArrival": true,
    "specifications": {
      "Item Code": "SLOT-008",
      "Brand": "IMNISHNAY",
      "Color": "Pastel Green",
      "Lighting": "Eye-Caring Soft Touch LED Night Light & Reading Lamp",
      "Power": "USB Rechargeable Built-in Battery",
      "Usage": "Kids Room, Study Table, Work Desk & Nightstand"
    }
  },
  {
    "id": "product-9",
    "name": "Magnetic Attraction Couple Bracelet Set",
    "category": "Romantic Tokens",
    "price": 199,
    "originalPrice": 299,
    "discount": 33,
    "description": "Magnetic Mutual Attraction Couple Bracelet Set | Interlocking Heart Magnet Charm Bracelets for Boyfriend, Girlfriend & Best Friends | Long Distance Love Jewelry",
    "image": "https://rukminim2.flixcart.com/image/1272/1272/xif0q/bangle-bracelet-armlet/f/y/f/-original-imagqhqzcvtecyxf.jpeg?q=90",
    "images": [
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/bangle-bracelet-armlet/f/y/f/-original-imagqhqzcvtecyxf.jpeg?q=90",
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/bangle-bracelet-armlet/o/6/f/free-free-size-na-1-couple-mag-chain-heart-syfer-original-imagmfcm7rybzxht.jpeg?q=90",
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/bangle-bracelet-armlet/t/5/2/free-free-size-na-1-couple-mag-chain-heart-syfer-original-imagmfcmn4qm3hep.jpeg?q=90",
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/bangle-bracelet-armlet/g/l/a/free-free-size-na-1-couple-mag-chain-heart-syfer-original-imagmfcmwqnyqtgy.jpeg?q=90"
    ],
    "productLink": "",
    "rating": 4.9,
    "reviewsCount": 28,
    "availability": "In Stock",
    "occasion": "Long Distance",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-009",
      "Type": "Couple Magnetic Bracelet Set (Pair of 2)",
      "Feature": "Mutual Attraction Magnetic Half-Hearts that Click Together",
      "Material": "Adjustable Braided Rope & Stainless Steel Accents",
      "Occasion": "Couple Anniversary, Valentine's Day & Long Distance Relationship"
    }
  },
  {
    "id": "product-10",
    "name": "Romantic Couple LED Night Lamp with Bride & Groom Figurine",
    "category": "Home Decor",
    "price": 599,
    "originalPrice": 899,
    "discount": 33,
    "description": "Romantic Couple LED Night Lamp with Miniature Bride & Groom Figurine, Decorative Ring Light Table Lamp with Floral Base, Bedroom Decor, Wedding Anniversary Valentine Gift for Couples",
    "image": "https://m.media-amazon.com/images/I/71RZdPxZSiL._SL1500_.jpg",
    "images": [
      "https://m.media-amazon.com/images/I/71RZdPxZSiL._SL1500_.jpg",
      "https://m.media-amazon.com/images/I/711n9PwIQHL._SL1500_.jpg",
      "https://m.media-amazon.com/images/I/71S9kR0uiyL._SL1500_.jpg",
      "https://m.media-amazon.com/images/I/71Lk5QLXr9L._SL1500_.jpg"
    ],
    "productLink": "",
    "rating": 4.8,
    "reviewsCount": 30,
    "availability": "In Stock",
    "occasion": "Anniversary",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-010",
      "Lighting": "Warm Ambient LED Ring Light",
      "Figurine": "Handcrafted Miniature Bride & Groom Couple with Floral Accent Base",
      "Placement": "Bedside Nightstand, Living Room & Tabletop Decor",
      "Occasion": "Wedding, Anniversary, Valentine's Day Gift for Couples"
    }
  },
  {
    "id": "product-11",
    "name": "Table Desk Decor for Home & Office (Pink)",
    "category": "Home Decor",
    "price": 199,
    "originalPrice": 299,
    "discount": 33,
    "description": "Table Desk Decor for Home & Office, Stylish Decorative Tabletop Accent for Study Table, Work Desk, Living Room & Bedroom, Pink",
    "image": "https://m.media-amazon.com/images/I/41sJXUjDYdL.jpg",
    "images": [
      "https://m.media-amazon.com/images/I/41sJXUjDYdL.jpg",
      "https://m.media-amazon.com/images/I/41sJXUjDYdL.jpg"
    ],
    "productLink": "",
    "rating": 4.6,
    "reviewsCount": 32,
    "availability": "In Stock",
    "occasion": "Just Because",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-011",
      "Color": "Blush Pink",
      "Theme": "Stylish Decorative Tabletop Accent",
      "Placement": "Study Table, Work Desk, Living Room & Bedroom",
      "Usage": "Tabletop Decor for Home & Office"
    }
  },
  {
    "id": "product-12",
    "name": "Giftplease Best Wifey in The World Wooden Idol Table Decoration",
    "category": "Wooden Gifts",
    "price": 299,
    "originalPrice": 399,
    "discount": 25,
    "description": "Giftplease Best Wifey in The World Wooden Idols Table Decoration | Gift for Wife | Gift for Valentine's Day",
    "image": "https://m.media-amazon.com/images/I/816nvYSaaRL._SL1500_.jpg",
    "images": [
      "https://m.media-amazon.com/images/I/816nvYSaaRL._SL1500_.jpg",
      "https://m.media-amazon.com/images/I/71ubWbyG+rL._SL1500_.jpg",
      "https://m.media-amazon.com/images/I/81TIAWLypyL._SL1500_.jpg",
      "https://m.media-amazon.com/images/I/81TIAWLypyL._SL1500_.jpg"
    ],
    "productLink": "",
    "rating": 4.8,
    "reviewsCount": 34,
    "availability": "In Stock",
    "occasion": "Valentine's Day",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-012",
      "Brand": "Giftplease",
      "Material": "Handcrafted Natural Wood",
      "Theme": "Best Wifey in The World Desktop Idol Decor",
      "Occasion": "Gift for Wife, Valentine's Day, Anniversary, Birthday"
    }
  },
  {
    "id": "product-13",
    "name": "Hubby & Wifey Printed Ceramic Coffee Mug Set",
    "category": "Anniversary Gifts",
    "price": 349,
    "originalPrice": 499,
    "discount": 30,
    "description": "Hubby & Wifey Printed Ceramic Coffee Mug Set | 330 ml Couple Coffee Cups | Romantic Gift for Husband & Wife | Anniversary, Wedding, Valentine's Day Gift",
    "image": "https://m.media-amazon.com/images/I/71dt-DdGWeL._SL1500_.jpg",
    "images": [
      "https://m.media-amazon.com/images/I/71dt-DdGWeL._SL1500_.jpg",
      "https://m.media-amazon.com/images/I/61CNIHEk9yL._SL1309_.jpg",
      "https://m.media-amazon.com/images/I/61JdAVpwJsL._SL1500_.jpg",
      "https://m.media-amazon.com/images/I/61JdAVpwJsL._SL1500_.jpg"
    ],
    "productLink": "",
    "rating": 4.8,
    "reviewsCount": 36,
    "availability": "In Stock",
    "occasion": "Anniversary",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-013",
      "Set Includes": "2 Printed Couple Ceramic Coffee Mugs (Hubby & Wifey)",
      "Capacity": "330 ml each",
      "Material": "High Quality Microwave & Dishwasher Safe Ceramic",
      "Occasion": "Anniversary, Wedding, Valentine's Day Gift for Husband & Wife"
    }
  },
  {
    "id": "product-14",
    "name": "Wooden Tree of Life Wedding Guest Book Alternative",
    "category": "Wooden Gifts",
    "price": 899,
    "originalPrice": 1199,
    "discount": 25,
    "description": "Wooden Tree of Life Wedding Guest Book Alternative Interactive Drop Box Guestbook with Wooden Leaves Unique Marriage Anniversary & Wedding Gift Elegant Circular Wall Decor & Tabletop Keepsake",
    "image": "https://m.media-amazon.com/images/I/81roKMLR3OL._SL1500_.jpg",
    "images": [
      "https://m.media-amazon.com/images/I/81roKMLR3OL._SL1500_.jpg",
      "https://m.media-amazon.com/images/I/81roKMLR3OL._SL1500_.jpg"
    ],
    "productLink": "",
    "rating": 4.9,
    "reviewsCount": 38,
    "availability": "In Stock",
    "occasion": "Anniversary",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-014",
      "Design": "Circular Tree of Life Interactive Drop Box",
      "Material": "Natural Laser-Cut Wood & Clear Acrylic Window",
      "Includes": "Tree of Life Frame, Wooden Sign-in Leaves, Display Stand & Storage Box",
      "Occasion": "Wedding Guest Book, Marriage Anniversary & Wall Decor"
    }
  },
  {
    "id": "product-15",
    "name": "YUGO Happy Family Ceramic Figurine",
    "category": "Home Decor",
    "price": 399,
    "originalPrice": 899,
    "discount": 56,
    "description": "YUGO Happy Family Ceramic Figurine | Table Top Decor | Item for Gifting | Couple Design, Home Decor",
    "image": "https://m.media-amazon.com/images/I/41DqtFITVkL._SY300_SX300_QL70_FMwebp_.jpg",
    "images": [
      "https://m.media-amazon.com/images/I/41DqtFITVkL._SY300_SX300_QL70_FMwebp_.jpg",
      "https://m.media-amazon.com/images/I/61vv90lMwdL._SL1080_.jpg",
      "https://m.media-amazon.com/images/I/51QEu03m5UL._SL1080_.jpg",
      "https://m.media-amazon.com/images/I/51bn4vVa2dL._SL1080_.jpg"
    ],
    "productLink": "",
    "rating": 4.8,
    "reviewsCount": 40,
    "availability": "In Stock",
    "occasion": "Anniversary",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-015",
      "Brand": "YUGO",
      "Material": "Fine Glazed Ceramic",
      "Design": "Couple & Happy Family Art Figurine",
      "Usage": "Table Top Decor, Living Room, Bedroom Showpiece",
      "Occasion": "Couple Gifting, Wedding, Anniversary & Home Decor"
    }
  },
  {
    "id": "product-16",
    "name": "Product 16",
    "category": "Wooden Gifts",
    "price": 259,
    "originalPrice": 337,
    "discount": 23,
    "description": "Short description for Product 16. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+16+-+Image+1",
    "images": [
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/stuffed-toy/v/g/j/cute-shinchan-cartoon-character-face-plush-pillow-decorative-original-imahqg6crnspym7f.jpeg?q=90",
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/stuffed-toy/1/b/m/harry-potter-plush-toys-pillow-stuffed-toy-cushion-kids-gifts-original-imahpusytcpkbrqy.jpeg?q=90",
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/stuffed-toy/k/f/h/soft-shinchan-teddy-kids-pillow-stuffed-soft-toy-for-kids-babies-original-imahpuu65gyf3s5x.jpeg?q=90",
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/stuffed-toy/k/f/h/soft-shinchan-teddy-kids-pillow-stuffed-soft-toy-for-kids-babies-original-imahpuu65gyf3s5x.jpeg?q=90"
    ],
    "productLink": "",
    "rating": 4.6,
    "reviewsCount": 42,
    "availability": "In Stock",
    "occasion": "Valentine's Day",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-016",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-17",
    "name": "Product 17",
    "category": "Personalized Gifts",
    "price": 269,
    "originalPrice": 350,
    "discount": 23,
    "description": "Short description for Product 17. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+17+-+Image+1",
    "images": [
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/stuffed-toy/z/j/b/soft-stuffed-bamboo-panda-toy-reversible-panda-toy-28-asjs-resized-original-imah2qhzys8jhskh.jpeg?q=90",
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/stuffed-toy/i/d/2/-original-imahkyhbgpffxfyb.jpeg?q=90",
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/stuffed-toy/k/m/y/-original-imahkyhbqsf7bhw9.jpeg?q=90",
      "https://rukminim2.flixcart.com/image/1272/1272/xif0q/stuffed-toy/k/m/y/-original-imahkyhbqsf7bhw9.jpeg?q=90"
    ],
    "productLink": "",
    "rating": 4.7,
    "reviewsCount": 44,
    "availability": "In Stock",
    "occasion": "Long Distance",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-017",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-18",
    "name": "Product 18",
    "category": "Romantic Tokens",
    "price": 279,
    "originalPrice": 363,
    "discount": 23,
    "description": "Short description for Product 18. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+18+-+Image+1",
    "images": [
      "https://m.media-amazon.com/images/I/71wQsGqtGbL._SL1200_.jpg",
      "https://m.media-amazon.com/images/I/718pJ4w5G7L._SL1500_.jpg",
      "https://m.media-amazon.com/images/I/71ERTC5MCHL._SL1500_.jpg",
      "https://m.media-amazon.com/images/I/710Y67oDCkL._SL1500_.jpg"
    ],
    "productLink": "",
    "rating": 4.8,
    "reviewsCount": 46,
    "availability": "In Stock",
    "occasion": "Anniversary",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-018",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-19",
    "name": "Product 19",
    "category": "valentine's, longdistance ,anniversary",
    "price": 289,
    "originalPrice": 376,
    "discount": 23,
    "description": "Short description for Product 19. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+19+-+Image+1",
    "images": [
      "https://m.media-amazon.com/images/I/612KwMCmO1L._SL1254_.jpg",
      "https://m.media-amazon.com/images/I/71R+HPy-ONL._SL1254_.jpg",
      "https://m.media-amazon.com/images/I/71Q7raMSKzL._SL1500_.jpg",
      "https://m.media-amazon.com/images/I/515KyujsoWL._SL1254_.jpg"
    ],
    "productLink": "",
    "rating": 4.9,
    "reviewsCount": 48,
    "availability": "In Stock",
    "occasion": "Birthday",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-019",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-20",
    "name": "Product 20",
    "category": "Keepsake Boxes",
    "price": 299,
    "originalPrice": 389,
    "discount": 23,
    "description": "Short description for Product 20. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+20+-+Image+1",
    "images": [
      "https://m.media-amazon.com/images/I/81EXhJcjMHL._SL1500_.jpg"
     
    ],
    "productLink": "",
    "rating": 4.5,
    "reviewsCount": 50,
    "availability": "In Stock",
    "occasion": "Just Because",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-020",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-21",
    "name": "Product 21",
    "category": "Anniversary Gifts",
    "price": 309,
    "originalPrice": 402,
    "discount": 23,
    "description": "Short description for Product 21. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+21+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+21+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+21+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+21+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+21+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.6,
    "reviewsCount": 52,
    "availability": "In Stock",
    "occasion": "Valentine's Day",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-021",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-22",
    "name": "Product 22",
    "category": "Wooden Gifts",
    "price": 319,
    "originalPrice": 415,
    "discount": 23,
    "description": "Short description for Product 22. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+22+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+22+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+22+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+22+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+22+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.7,
    "reviewsCount": 54,
    "availability": "In Stock",
    "occasion": "Long Distance",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-022",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-23",
    "name": "Product 23",
    "category": "Personalized Gifts",
    "price": 329,
    "originalPrice": 428,
    "discount": 23,
    "description": "Short description for Product 23. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+23+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+23+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+23+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+23+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+23+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.8,
    "reviewsCount": 56,
    "availability": "In Stock",
    "occasion": "Anniversary",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-023",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-24",
    "name": "Product 24",
    "category": "Romantic Tokens",
    "price": 339,
    "originalPrice": 441,
    "discount": 23,
    "description": "Short description for Product 24. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+24+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+24+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+24+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+24+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+24+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.9,
    "reviewsCount": 58,
    "availability": "In Stock",
    "occasion": "Birthday",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-024",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-25",
    "name": "Product 25",
    "category": "valentine's, longdistance ,anniversary",
    "price": 349,
    "originalPrice": 454,
    "discount": 23,
    "description": "Short description for Product 25. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+25+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+25+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+25+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+25+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+25+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.5,
    "reviewsCount": 60,
    "availability": "In Stock",
    "occasion": "Just Because",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-025",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-26",
    "name": "Product 26",
    "category": "Keepsake Boxes",
    "price": 359,
    "originalPrice": 467,
    "discount": 23,
    "description": "Short description for Product 26. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+26+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+26+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+26+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+26+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+26+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.6,
    "reviewsCount": 62,
    "availability": "In Stock",
    "occasion": "Valentine's Day",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-026",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-27",
    "name": "Product 27",
    "category": "Anniversary Gifts",
    "price": 369,
    "originalPrice": 480,
    "discount": 23,
    "description": "Short description for Product 27. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+27+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+27+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+27+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+27+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+27+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.7,
    "reviewsCount": 64,
    "availability": "In Stock",
    "occasion": "Long Distance",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-027",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-28",
    "name": "Product 28",
    "category": "Wooden Gifts",
    "price": 379,
    "originalPrice": 493,
    "discount": 23,
    "description": "Short description for Product 28. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+28+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+28+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+28+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+28+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+28+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.8,
    "reviewsCount": 66,
    "availability": "In Stock",
    "occasion": "Anniversary",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-028",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-29",
    "name": "Product 29",
    "category": "Personalized Gifts",
    "price": 389,
    "originalPrice": 506,
    "discount": 23,
    "description": "Short description for Product 29. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+29+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+29+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+29+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+29+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+29+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.9,
    "reviewsCount": 68,
    "availability": "In Stock",
    "occasion": "Birthday",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-029",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-30",
    "name": "Product 30",
    "category": "Romantic Tokens",
    "price": 399,
    "originalPrice": 519,
    "discount": 23,
    "description": "Short description for Product 30. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+30+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+30+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+30+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+30+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+30+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.5,
    "reviewsCount": 70,
    "availability": "In Stock",
    "occasion": "Just Because",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-030",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-31",
    "name": "Product 31",
    "category": "valentine's, longdistance ,anniversary",
    "price": 409,
    "originalPrice": 532,
    "discount": 23,
    "description": "Short description for Product 31. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+31+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+31+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+31+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+31+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+31+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.6,
    "reviewsCount": 72,
    "availability": "In Stock",
    "occasion": "Valentine's Day",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-031",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-32",
    "name": "Product 32",
    "category": "Keepsake Boxes",
    "price": 419,
    "originalPrice": 545,
    "discount": 23,
    "description": "Short description for Product 32. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+32+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+32+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+32+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+32+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+32+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.7,
    "reviewsCount": 74,
    "availability": "In Stock",
    "occasion": "Long Distance",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-032",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-33",
    "name": "Product 33",
    "category": "Anniversary Gifts",
    "price": 429,
    "originalPrice": 558,
    "discount": 23,
    "description": "Short description for Product 33. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+33+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+33+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+33+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+33+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+33+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.8,
    "reviewsCount": 76,
    "availability": "In Stock",
    "occasion": "Anniversary",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-033",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-34",
    "name": "Product 34",
    "category": "Wooden Gifts",
    "price": 439,
    "originalPrice": 571,
    "discount": 23,
    "description": "Short description for Product 34. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+34+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+34+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+34+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+34+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+34+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.9,
    "reviewsCount": 78,
    "availability": "In Stock",
    "occasion": "Birthday",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-034",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-35",
    "name": "Product 35",
    "category": "Personalized Gifts",
    "price": 449,
    "originalPrice": 584,
    "discount": 23,
    "description": "Short description for Product 35. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+35+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+35+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+35+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+35+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+35+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.5,
    "reviewsCount": 80,
    "availability": "In Stock",
    "occasion": "Just Because",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-035",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-36",
    "name": "Product 36",
    "category": "Romantic Tokens",
    "price": 459,
    "originalPrice": 597,
    "discount": 23,
    "description": "Short description for Product 36. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+36+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+36+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+36+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+36+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+36+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.6,
    "reviewsCount": 82,
    "availability": "In Stock",
    "occasion": "Valentine's Day",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-036",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-37",
    "name": "Product 37",
    "category": "valentine's, longdistance ,anniversary",
    "price": 469,
    "originalPrice": 610,
    "discount": 23,
    "description": "Short description for Product 37. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+37+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+37+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+37+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+37+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+37+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.7,
    "reviewsCount": 84,
    "availability": "In Stock",
    "occasion": "Long Distance",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-037",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-38",
    "name": "Product 38",
    "category": "Keepsake Boxes",
    "price": 479,
    "originalPrice": 623,
    "discount": 23,
    "description": "Short description for Product 38. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+38+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+38+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+38+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+38+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+38+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.8,
    "reviewsCount": 86,
    "availability": "In Stock",
    "occasion": "Anniversary",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-038",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-39",
    "name": "Product 39",
    "category": "Anniversary Gifts",
    "price": 489,
    "originalPrice": 636,
    "discount": 23,
    "description": "Short description for Product 39. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+39+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+39+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+39+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+39+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+39+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.9,
    "reviewsCount": 88,
    "availability": "In Stock",
    "occasion": "Birthday",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-039",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-40",
    "name": "Product 40",
    "category": "Wooden Gifts",
    "price": 499,
    "originalPrice": 649,
    "discount": 23,
    "description": "Short description for Product 40. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+40+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+40+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+40+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+40+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+40+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.5,
    "reviewsCount": 90,
    "availability": "In Stock",
    "occasion": "Just Because",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-040",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-41",
    "name": "Product 41",
    "category": "Personalized Gifts",
    "price": 509,
    "originalPrice": 662,
    "discount": 23,
    "description": "Short description for Product 41. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+41+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+41+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+41+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+41+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+41+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.6,
    "reviewsCount": 92,
    "availability": "In Stock",
    "occasion": "Valentine's Day",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-041",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-42",
    "name": "Product 42",
    "category": "Romantic Tokens",
    "price": 519,
    "originalPrice": 675,
    "discount": 23,
    "description": "Short description for Product 42. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+42+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+42+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+42+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+42+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+42+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.7,
    "reviewsCount": 94,
    "availability": "In Stock",
    "occasion": "Long Distance",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-042",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-43",
    "name": "Product 43",
    "category": "valentine's, longdistance ,anniversary",
    "price": 529,
    "originalPrice": 688,
    "discount": 23,
    "description": "Short description for Product 43. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+43+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+43+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+43+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+43+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+43+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.8,
    "reviewsCount": 96,
    "availability": "In Stock",
    "occasion": "Anniversary",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-043",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-44",
    "name": "Product 44",
    "category": "Keepsake Boxes",
    "price": 539,
    "originalPrice": 701,
    "discount": 23,
    "description": "Short description for Product 44. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+44+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+44+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+44+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+44+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+44+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.9,
    "reviewsCount": 98,
    "availability": "In Stock",
    "occasion": "Birthday",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-044",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-45",
    "name": "Product 45",
    "category": "Anniversary Gifts",
    "price": 549,
    "originalPrice": 714,
    "discount": 23,
    "description": "Short description for Product 45. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+45+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+45+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+45+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+45+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+45+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.5,
    "reviewsCount": 100,
    "availability": "In Stock",
    "occasion": "Just Because",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-045",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-46",
    "name": "Product 46",
    "category": "Wooden Gifts",
    "price": 559,
    "originalPrice": 727,
    "discount": 23,
    "description": "Short description for Product 46. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+46+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+46+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+46+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+46+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+46+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.6,
    "reviewsCount": 102,
    "availability": "In Stock",
    "occasion": "Valentine's Day",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-046",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-47",
    "name": "Product 47",
    "category": "Personalized Gifts",
    "price": 569,
    "originalPrice": 740,
    "discount": 23,
    "description": "Short description for Product 47. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+47+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+47+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+47+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+47+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+47+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.7,
    "reviewsCount": 104,
    "availability": "In Stock",
    "occasion": "Long Distance",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-047",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-48",
    "name": "Product 48",
    "category": "Romantic Tokens",
    "price": 579,
    "originalPrice": 753,
    "discount": 23,
    "description": "Short description for Product 48. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+48+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+48+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+48+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+48+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+48+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.8,
    "reviewsCount": 106,
    "availability": "In Stock",
    "occasion": "Anniversary",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-048",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-49",
    "name": "Product 49",
    "category": "valentine's, longdistance ,anniversary",
    "price": 589,
    "originalPrice": 766,
    "discount": 23,
    "description": "Short description for Product 49. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+49+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+49+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+49+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+49+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+49+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.9,
    "reviewsCount": 108,
    "availability": "In Stock",
    "occasion": "Birthday",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-049",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  },
  {
    "id": "product-50",
    "name": "Product 50",
    "category": "Keepsake Boxes",
    "price": 599,
    "originalPrice": 779,
    "discount": 23,
    "description": "Short description for Product 50. You can edit this text directly in src/data/products.ts.",
    "image": "https://placehold.co/600x600/fdf2f4/be123c?text=Product+50+-+Image+1",
    "images": [
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+50+-+Image+1",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+50+-+Image+2",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+50+-+Image+3",
      "https://placehold.co/600x600/fdf2f4/be123c?text=Product+50+-+Image+4"
    ],
    "productLink": "",
    "rating": 4.5,
    "reviewsCount": 110,
    "availability": "In Stock",
    "occasion": "Just Because",
    "bestSeller": false,
    "newArrival": false,
    "specifications": {
      "Item Code": "SLOT-050",
      "Status": "Placeholder Slot",
      "Editable In": "src/data/products.ts"
    }
  }
];
