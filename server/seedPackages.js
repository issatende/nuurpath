const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const samplePackages = [
    {
        title: "Zanzibar Beach Paradise",
        destination: "Zanzibar, Tanzania",
        duration: "7 Days / 6 Nights",
        price: 1200,
        description: "Experience the pristine white sand beaches and turquoise waters of Zanzibar. This package includes luxury beachfront accommodation, daily breakfast, and exciting water sports activities.",
        inclusions: [
            "6 nights luxury beachfront accommodation",
            "Daily breakfast buffet",
            "All mentioned tours and activities",
            "Airport transfers",
            "English-speaking guide"
        ],
        images: [
            "https://images.unsplash.com/photo-1571003123861-29955f02a948",
            "https://images.unsplash.com/photo-1544551763-46a013bb70d5",
            "https://images.unsplash.com/photo-1571896349842-33c89424de2d"
        ],
        type: "beach",
        isFeatured: true,
        isTrending: false
    },
    {
        title: "Serengeti Safari Adventure",
        destination: "Serengeti National Park, Tanzania",
        duration: "5 Days / 4 Nights",
        price: 1800,
        description: "Embark on an unforgettable safari adventure in the world-famous Serengeti National Park. Witness the Great Migration and experience the Big Five in their natural habitat.",
        inclusions: [
            "4 nights luxury tented camp accommodation",
            "All meals (breakfast, lunch, dinner)",
            "Unlimited game drives with professional guide",
            "Park fees and conservation fees",
            "4x4 safari vehicle with pop-up roof",
            "Hot air balloon safari experience"
        ],
        images: [
            "https://images.unsplash.com/photo-1589561253898-768105ca91a8",
            "https://images.unsplash.com/photo-1502780417293-65c40a816c4b",
            "https://images.unsplash.com/photo-1551632436-cbf8dd35adfa"
        ],
        type: "wildlife",
        isFeatured: true,
        isTrending: true
    }
];

async function seedPackages() {
    try {
        // Clear existing packages
        await prisma.travelPackage.deleteMany({});

        // Insert sample packages
        for (const pkg of samplePackages) {
            await prisma.travelPackage.create({
                data: pkg
            });
        }

        console.log('✅ Successfully seeded packages!');
        console.log(`📊 Added ${samplePackages.length} sample travel packages`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding packages:', error);
        process.exit(1);
    }
}

seedPackages();
