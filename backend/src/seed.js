const dotenv = require('dotenv');
dotenv.config();

const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Review = require('./models/Review');
const Coupon = require('./models/Coupon');
const Order = require('./models/Order');
const Cart = require('./models/Cart');
const Wishlist = require('./models/Wishlist');

const seedData = async () => {
  try {
    await connectDB();
    console.log('Clearing existing data...');

    await User.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();
    await Review.deleteMany();
    await Coupon.deleteMany();
    await Order.deleteMany();
    await Cart.deleteMany();
    await Wishlist.deleteMany();

    console.log('Seeding Users...');
    const adminUser = await User.create({
      name: 'Nexora Administrator',
      email: 'admin@nexora.com',
      password: 'Admin@123',
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      addresses: [
        {
          fullName: 'Nexora HQ Admin',
          phone: '+91 9876543210',
          street: '100 Innovation Way, Cyber City',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560100',
          country: 'India',
          isDefault: true
        }
      ]
    });

    const demoUser = await User.create({
      name: 'Alex Mercer',
      email: 'user@nexora.com',
      password: 'User@123',
      role: 'customer',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      addresses: [
        {
          fullName: 'Alex Mercer',
          phone: '+91 9988776655',
          street: ' Flat 402, Apex Heights',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400001',
          country: 'India',
          isDefault: true
        }
      ]
    });

    console.log('Seeding Categories...');
    const categories = await Category.insertMany([
      {
        name: 'Electronics',
        slug: 'electronics',
        description: 'Next-gen gadgets, ultra-crisp displays, and smart productivity hubs.',
        image: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=800&q=80',
        icon: 'Smartphone'
      },
      {
        name: 'Audio',
        slug: 'audio',
        description: 'Studio-grade noise-cancelling headphones, spatial earbuds & acoustic speakers.',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
        icon: 'Headphones'
      },
      {
        name: 'Gaming',
        slug: 'gaming',
        description: 'Ultra-fast mechanical keyboards, precision optical mice, and high-FPS gear.',
        image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80',
        icon: 'Gamepad2'
      },
      {
        name: 'Wearables',
        slug: 'wearables',
        description: 'Biometric smartwatches, health trackers, and AR glasses.',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
        icon: 'Watch'
      },
      {
        name: 'Lifestyle',
        slug: 'lifestyle',
        description: 'Ergonomic ambient lamps, desk setups, and sleek minimalist daily tech.',
        image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
        icon: 'Sparkles'
      },
      {
        name: 'Accessories',
        slug: 'accessories',
        description: 'Fast GaN chargers, braided Thunderbolt cables, and magnetic power banks.',
        image: 'https://images.unsplash.com/photo-1609592424074-9c98263309a4?auto=format&fit=crop&w=800&q=80',
        icon: 'Zap'
      }
    ]);

    const catMap = {};
    categories.forEach((cat) => {
      catMap[cat.slug] = cat;
    });

    console.log('Seeding 32+ Products...');
    const rawProducts = [
      // Electronics
      {
        name: 'Nexora Vision Pro 4K OLED Monitor 32"',
        price: 64999,
        originalPrice: 79999,
        category: catMap['electronics']._id,
        categoryName: 'Electronics',
        brand: 'Nexora',
        images: [
          'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1585792180666-f7347c490ee2?auto=format&fit=crop&w=800&q=80'
        ],
        description: 'Immerse yourself in true 10-bit color precision with 240Hz refresh rate and Thunderbolt 4 pass-through.',
        specifications: [
          { key: 'Resolution', value: '3840 x 2160 Pixels (4K)' },
          { key: 'Refresh Rate', value: '240Hz' },
          { key: 'Panel Type', value: 'QD-OLED 0.03ms' },
          { key: 'Ports', value: '2x HDMI 2.1, 1x DP 1.4, 90W Type-C' }
        ],
        stock: 15,
        rating: 4.9,
        reviewCount: 42,
        featured: true,
        trending: true,
        flashDeal: true
      },
      {
        name: 'AetherBook M3 Ultra Laptop 16GB / 1TB',
        price: 129999,
        originalPrice: 149999,
        category: catMap['electronics']._id,
        categoryName: 'Electronics',
        brand: 'Aether',
        images: [
          'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80'
        ],
        description: 'Unmatched speed with liquid-chilled 12-core silicon processor, 22-hour battery life, and spatial audio speakers.',
        specifications: [
          { key: 'Processor', value: '12-Core M3 Neural Engine' },
          { key: 'RAM', value: '16GB LPDDR5X' },
          { key: 'Storage', value: '1TB PCIe Gen4 NVMe' },
          { key: 'Weight', value: '1.24 kg' }
        ],
        stock: 8,
        rating: 4.8,
        reviewCount: 31,
        featured: true,
        trending: true
      },
      {
        name: 'OmniDesk Smart Electric Standing Desk',
        price: 34999,
        originalPrice: 42999,
        category: catMap['electronics']._id,
        categoryName: 'Electronics',
        brand: 'Omni',
        images: [
          'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?auto=format&fit=crop&w=800&q=80'
        ],
        description: 'Dual quiet motors with 4 height presets, integrated wireless phone charger, and solid oak desktop.',
        specifications: [
          { key: 'Motors', value: 'Quiet Dual Motor (38dB)' },
          { key: 'Max Weight', value: '120 kg' },
          { key: 'Height Range', value: '62cm - 128cm' }
        ],
        stock: 12,
        rating: 4.7,
        reviewCount: 19,
        featured: false,
        trending: true
      },
      {
        name: 'Lumina 4K Laser Cinema Projector',
        price: 89999,
        originalPrice: 109999,
        category: catMap['electronics']._id,
        categoryName: 'Electronics',
        brand: 'Lumina',
        images: [
          'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80'
        ],
        description: 'Turn any wall into a 150-inch theater screen with 3200 ANSI Lumens, Dolby Vision, and built-in Harman Kardon audio.',
        specifications: [
          { key: 'Brightness', value: '3200 ANSI Lumens' },
          { key: 'Max Diagonal', value: '150 Inches' },
          { key: 'Audio', value: '2x 15W Harman Kardon' }
        ],
        stock: 5,
        rating: 4.9,
        reviewCount: 14,
        featured: true,
        trending: false
      },

      // Audio
      {
        name: 'Nexora SoundPulse Noise-Cancelling ANC Headphones',
        price: 18999,
        originalPrice: 24999,
        category: catMap['audio']._id,
        categoryName: 'Audio',
        brand: 'Nexora',
        images: [
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80'
        ],
        description: 'Industry-leading hybrid ANC with memory foam ear cushions, 50-hour playback, and custom EQ via app.',
        specifications: [
          { key: 'ANC Level', value: '-42dB Adaptive ANC' },
          { key: 'Battery', value: '50 Hours (30 Hours with ANC)' },
          { key: 'Driver', value: '40mm Custom Beryllium' },
          { key: 'Weight', value: '240g' }
        ],
        stock: 25,
        rating: 4.9,
        reviewCount: 88,
        featured: true,
        trending: true,
        flashDeal: true
      },
      {
        name: 'SonicAir Pods Pro Wireless Earbuds',
        price: 11999,
        originalPrice: 15999,
        category: catMap['audio']._id,
        categoryName: 'Audio',
        brand: 'SonicAir',
        images: [
          'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=800&q=80'
        ],
        description: 'Lossless Hi-Res audio streaming over LDAC, IPX7 waterproof rating, and fast wireless magnetic charging case.',
        specifications: [
          { key: 'Codec', value: 'LDAC, AAC, SBC' },
          { key: 'Water Resistance', value: 'IPX7 Certified' },
          { key: 'Total Playback', value: '36 Hours with Case' }
        ],
        stock: 30,
        rating: 4.6,
        reviewCount: 62,
        featured: false,
        trending: true
      },
      {
        name: 'AcoustiBar 3D Spatial Home Theater Soundbar',
        price: 27999,
        originalPrice: 34999,
        category: catMap['audio']._id,
        categoryName: 'Audio',
        brand: 'Acousti',
        images: [
          'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80'
        ],
        description: '5.1.2 channel Dolby Atmos soundbar with wireless 8-inch down-firing subwoofer and eARC HDMI connection.',
        specifications: [
          { key: 'Channels', value: '5.1.2 Dolby Atmos' },
          { key: 'Peak Power', value: '450 Watts' },
          { key: 'Subwoofer', value: '8-inch Wireless' }
        ],
        stock: 10,
        rating: 4.8,
        reviewCount: 27,
        featured: true,
        trending: false
      },
      {
        name: 'VibeCube Portable Bluetooth Speaker 30W',
        price: 4999,
        originalPrice: 6999,
        category: catMap['audio']._id,
        categoryName: 'Audio',
        brand: 'SonicAir',
        images: [
          'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80'
        ],
        description: 'Rugged outdoor speaker with 360-degree acoustic radiator, dynamic RGB light ring, and 20-hour battery.',
        specifications: [
          { key: 'Power Output', value: '30W RMS' },
          { key: 'Battery', value: '20 Hours' },
          { key: 'IP Rating', value: 'IP67 Dust & Water' }
        ],
        stock: 45,
        rating: 4.5,
        reviewCount: 39,
        featured: false,
        trending: true
      },

      // Gaming
      {
        name: 'ApexPro Magnetic Rapid Trigger Keyboard',
        price: 14999,
        originalPrice: 18999,
        category: catMap['gaming']._id,
        categoryName: 'Gaming',
        brand: 'Apex',
        images: [
          'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80'
        ],
        description: 'Hall effect magnetic switches with 0.1mm actuation, per-key RGB backlighting, and CNC aluminum chassis.',
        specifications: [
          { key: 'Switches', value: 'Hall Effect Magnetic' },
          { key: 'Polling Rate', value: '8000Hz (0.125ms)' },
          { key: 'Keycaps', value: 'Double-shot PBT' }
        ],
        stock: 18,
        rating: 4.9,
        reviewCount: 54,
        featured: true,
        trending: true,
        flashDeal: true
      },
      {
        name: 'ViperX Wireless Ultra-Light Mouse 49g',
        price: 8999,
        originalPrice: 11999,
        category: catMap['gaming']._id,
        categoryName: 'Gaming',
        brand: 'ViperX',
        images: [
          'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80'
        ],
        description: 'Featherweight 49-gram magnesium alloy shell with 30,000 DPI optical sensor and 80-hour battery life.',
        specifications: [
          { key: 'Sensor', value: 'PAW3395 30K DPI' },
          { key: 'Weight', value: '49 Grams' },
          { key: 'Connection', value: '2.4GHz Wireless / Type-C' }
        ],
        stock: 22,
        rating: 4.8,
        reviewCount: 41,
        featured: true,
        trending: true
      },
      {
        name: 'Titano Ergonomic Mesh Gaming Chair',
        price: 22999,
        originalPrice: 28999,
        category: catMap['gaming']._id,
        categoryName: 'Gaming',
        brand: 'Titano',
        images: [
          'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=800&q=80'
        ],
        description: '4D adjustable armrests, adaptive dynamic lumbar support, and breathable cooling mesh fabric.',
        specifications: [
          { key: 'Frame', value: 'Steel Reinforced Alloy' },
          { key: 'Recline Angle', value: '135 Degrees' },
          { key: 'Gas Lift', value: 'Class-4 Heavy Duty' }
        ],
        stock: 9,
        rating: 4.7,
        reviewCount: 33,
        featured: false,
        trending: false
      },
      {
        name: 'HyperDrive Curved Gaming Monitor 27" 180Hz',
        price: 23999,
        originalPrice: 29999,
        category: catMap['gaming']._id,
        categoryName: 'Gaming',
        brand: 'Apex',
        images: [
          'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80'
        ],
        description: '1500R curved Fast-IPS display with 1ms GtG response time, HDR400, and AMD FreeSync Premium Pro.',
        specifications: [
          { key: 'Screen Size', value: '27 Inches QHD 1440p' },
          { key: 'Curvature', value: '1500R' },
          { key: 'Refresh Rate', value: '180Hz' }
        ],
        stock: 14,
        rating: 4.6,
        reviewCount: 29,
        featured: false,
        trending: true
      },

      // Wearables
      {
        name: 'Nexora Pulse Horizon Smartwatch Titanium',
        price: 19999,
        originalPrice: 25999,
        category: catMap['wearables']._id,
        categoryName: 'Wearables',
        brand: 'Nexora',
        images: [
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80'
        ],
        description: 'Aerospace grade titanium bezel with Sapphire glass AMOLED screen, ECG monitor, dual-frequency GPS, and 14-day battery.',
        specifications: [
          { key: 'Display', value: '1.43" AMOLED 1000 nits' },
          { key: 'Sensors', value: 'SpO2, ECG, Heart Rate, Temp' },
          { key: 'Water Rating', value: '50m (5 ATM)' }
        ],
        stock: 16,
        rating: 4.9,
        reviewCount: 51,
        featured: true,
        trending: true,
        flashDeal: true
      },
      {
        name: 'AuraRing Health & Sleep Tracker Gen 3',
        price: 15999,
        originalPrice: 19999,
        category: catMap['wearables']._id,
        categoryName: 'Wearables',
        brand: 'Aura',
        images: [
          'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80'
        ],
        description: 'Ultra-lightweight titanium smart ring tracking sleep stages, body temperature variation, and readiness score.',
        specifications: [
          { key: 'Material', value: 'Grade-5 Titanium' },
          { key: 'Battery', value: '7 Days Continuous' },
          { key: 'Weight', value: '4 Grams' }
        ],
        stock: 20,
        rating: 4.7,
        reviewCount: 38,
        featured: true,
        trending: true
      },
      {
        name: 'VisionX AR Smart Glasses HUD',
        price: 49999,
        originalPrice: 59999,
        category: catMap['wearables']._id,
        categoryName: 'Wearables',
        brand: 'Nexora',
        images: [
          'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80'
        ],
        description: 'Micro-OLED virtual floating 120-inch display in lightweight daily eyewear frame with open-ear directional audio.',
        specifications: [
          { key: 'Display', value: 'Dual Micro-OLED 1080p' },
          { key: 'Field of View', value: '46 Degrees' },
          { key: 'Weight', value: '76 Grams' }
        ],
        stock: 6,
        rating: 4.8,
        reviewCount: 16,
        featured: true,
        trending: false
      },

      // Lifestyle
      {
        name: 'LumiDesk Minimalist Smart Lamp with Wireless Charger',
        price: 3999,
        originalPrice: 5499,
        category: catMap['lifestyle']._id,
        categoryName: 'Lifestyle',
        brand: 'Lumi',
        images: [
          'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80'
        ],
        description: 'Flicker-free color temperature adjustable desk lamp with built-in 15W Qi fast charging base.',
        specifications: [
          { key: 'Brightness', value: '800 Lumens (CRI > 95)' },
          { key: 'Wireless Charging', value: '15W Fast Charge' }
        ],
        stock: 35,
        rating: 4.6,
        reviewCount: 44,
        featured: false,
        trending: true
      },
      {
        name: 'AeroPure HEPA H13 Smart Air Purifier',
        price: 12999,
        originalPrice: 16999,
        category: catMap['lifestyle']._id,
        categoryName: 'Lifestyle',
        brand: 'AeroPure',
        images: [
          'https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=800&q=80'
        ],
        description: 'Captures 99.97% of airborne allergens and dust with real-time PM2.5 laser sensor and smartphone control app.',
        specifications: [
          { key: 'CADR Rate', value: '380 m³/h' },
          { key: 'Filter', value: '3-Layer True HEPA H13' },
          { key: 'Room Coverage', value: 'Up to 500 sq ft' }
        ],
        stock: 14,
        rating: 4.8,
        reviewCount: 22,
        featured: false,
        trending: true
      },
      {
        name: 'BaristaTouch Intelligent Espresso Maker',
        price: 29999,
        originalPrice: 36999,
        category: catMap['lifestyle']._id,
        categoryName: 'Lifestyle',
        brand: 'Omni',
        images: [
          'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80'
        ],
        description: '19-bar Italian pressure pump with precise PID temperature control and automatic micro-foam milk texturing wand.',
        specifications: [
          { key: 'Pressure', value: '19 Bar Italian Pump' },
          { key: 'Water Tank', value: '2.0 Liters Removable' }
        ],
        stock: 11,
        rating: 4.9,
        reviewCount: 36,
        featured: true,
        trending: false
      },

      // Accessories
      {
        name: 'Nexora GaN 140W Ultra-Fast 4-Port Charger',
        price: 4499,
        originalPrice: 5999,
        category: catMap['accessories']._id,
        categoryName: 'Accessories',
        brand: 'Nexora',
        images: [
          'https://images.unsplash.com/photo-1609592424074-9c98263309a4?auto=format&fit=crop&w=800&q=80'
        ],
        description: 'Power up your laptop, phone, and tablet simultaneously with Gallium Nitride (GaN III) technology.',
        specifications: [
          { key: 'Max Output', value: '140 Watts' },
          { key: 'Ports', value: '3x USB-C, 1x USB-A' }
        ],
        stock: 50,
        rating: 4.8,
        reviewCount: 77,
        featured: true,
        trending: true,
        flashDeal: true
      },
      {
        name: 'MagPower 10,000mAh Magnetic Power Bank',
        price: 3299,
        originalPrice: 4299,
        category: catMap['accessories']._id,
        categoryName: 'Accessories',
        brand: 'Nexora',
        images: [
          'https://images.unsplash.com/photo-1622445268465-843d63d693f4?auto=format&fit=crop&w=800&q=80'
        ],
        description: 'Snaps directly to your phone with strong 12N magnetic force, featuring an integrated kickstand and pass-through charging.',
        specifications: [
          { key: 'Capacity', value: '10,000 mAh' },
          { key: 'Wireless Output', value: '15W Fast Charge' }
        ],
        stock: 40,
        rating: 4.7,
        reviewCount: 65,
        featured: false,
        trending: true
      },
      {
        name: 'Thunderbolt 4 Braided Cable 2.0m (40Gbps / 240W)',
        price: 1999,
        originalPrice: 2499,
        category: catMap['accessories']._id,
        categoryName: 'Accessories',
        brand: 'Nexora',
        images: [
          'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80'
        ],
        description: 'Ultra-durable kevlar-braided cable supporting 40Gbps data transfer, 8K video output, and 240W PD charging.',
        specifications: [
          { key: 'Length', value: '2.0 Meters' },
          { key: 'Speed', value: '40 Gbps Data Transfer' },
          { key: 'Power', value: '240W Power Delivery 3.1' }
        ],
        stock: 60,
        rating: 4.9,
        reviewCount: 91,
        featured: false,
        trending: false
      }
    ];

    const insertedProducts = [];
    for (const prod of rawProducts) {
      const slug = prod.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      const discount = Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100);
      const created = await Product.create({
        ...prod,
        slug,
        discount
      });
      insertedProducts.push(created);
    }

    console.log('Seeding Sample Reviews...');
    const sampleReviews = [
      {
        product: insertedProducts[0]._id, // Monitor
        user: demoUser._id,
        userName: 'Alex Mercer',
        userAvatar: demoUser.avatar,
        rating: 5,
        comment: 'The OLED clarity is unbelievable! 240Hz makes gaming super fluid and text rendering for coding is razor sharp.',
        verifiedPurchase: true
      },
      {
        product: insertedProducts[4]._id, // Headphones
        user: demoUser._id,
        userName: 'Alex Mercer',
        userAvatar: demoUser.avatar,
        rating: 5,
        comment: 'The noise cancellation completely blocks out office noise. Bass is punchy without distorting vocals. Highly recommend NEXORA!',
        verifiedPurchase: true
      },
      {
        product: insertedProducts[8]._id, // Keyboard
        user: demoUser._id,
        userName: 'Alex Mercer',
        userAvatar: demoUser.avatar,
        rating: 5,
        comment: 'Rapid trigger magnetic switches give a huge advantage in competitive FPS games. Build quality feels premium.',
        verifiedPurchase: true
      }
    ];

    await Review.insertMany(sampleReviews);

    console.log('Seeding Coupons...');
    await Coupon.insertMany([
      {
        code: 'NEXORA10',
        discountType: 'percentage',
        discountValue: 10,
        minPurchaseAmount: 1000,
        expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        usageLimit: 500,
        isActive: true
      },
      {
        code: 'WELCOME20',
        discountType: 'percentage',
        discountValue: 20,
        minPurchaseAmount: 5000,
        expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        usageLimit: 200,
        isActive: true
      },
      {
        code: 'FLASHSALE500',
        discountType: 'fixed',
        discountValue: 500,
        minPurchaseAmount: 2999,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        usageLimit: 100,
        isActive: true
      }
    ]);

    console.log('Seeding Sample Orders...');
    const sampleOrder = await Order.create({
      orderId: 'NEX-847201',
      user: demoUser._id,
      items: [
        {
          product: insertedProducts[4]._id,
          name: insertedProducts[4].name,
          image: insertedProducts[4].images[0],
          price: insertedProducts[4].price,
          quantity: 1
        }
      ],
      shippingAddress: demoUser.addresses[0],
      paymentInfo: {
        id: 'pi_test_847201',
        status: 'Paid',
        method: 'Credit Card (Stripe)',
        transactionDate: new Date()
      },
      subtotal: 18999,
      discount: 1899,
      tax: 3078,
      shippingFee: 0,
      totalAmount: 20178,
      status: 'Shipped',
      statusHistory: [
        { status: 'Processing', timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), note: 'Order confirmed' },
        { status: 'Confirmed', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), note: 'Payment verified' },
        { status: 'Packed', timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), note: 'Package sealed' },
        { status: 'Shipped', timestamp: new Date(), note: 'In transit via Express Delivery' }
      ]
    });

    console.log('--- Database Seeding Complete ---');
    console.log('Admin Account: admin@nexora.com / Admin@123');
    console.log('Customer Account: user@nexora.com / User@123');
    console.log('Sample Order ID:', sampleOrder.orderId);

    if (process.argv[2] === '--standalone') {
      process.exit(0);
    }
  } catch (error) {
    console.error('Seeding Error:', error);
    if (process.argv[2] === '--standalone') {
      process.exit(1);
    }
  }
};

if (require.main === module) {
  seedData();
}

module.exports = seedData;
