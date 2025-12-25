require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/User");
const Guide = require("./models/Guide");
const Itinerary = require("./models/Itinerary");
const Review = require("./models/Review");
const Group = require("./models/Group");

const seedData = async () => {
    try {
        await connectDB();

        // Check if --force flag is passed
        const forceReset = process.argv.includes("--force");

        // Check if data already exists
        const existingGuides = await Guide.countDocuments();
        const existingUsers = await User.countDocuments();

        if (existingGuides > 0 && !forceReset) {
            console.log("\n⚠️  Database already has data!");
            console.log("   - " + existingGuides + " guides found");
            console.log("   - " + existingUsers + " users found");
            console.log("\n   To reset and reseed, run: node seed.js --force");
            console.log("   WARNING: This will DELETE all existing data!\n");
            process.exit(0);
        }

        if (forceReset) {
            console.log("\n🔄 Force reset requested. Clearing all data...");
        }

        // Clear existing data only if force or first time
        await User.deleteMany({});
        await Guide.deleteMany({});
        await Itinerary.deleteMany({});
        await Review.deleteMany({});
        await Group.deleteMany({});

        console.log("Cleared existing data");

        // Create admin user
        const adminPassword = await bcrypt.hash("admin123", 10);
        const admin = await User.create({
            username: "admin",
            email: "admin@traveltrove.com",
            password: adminPassword,
            role: "admin",
            bio: "TravelTrove Administrator",
        });

        // Create regular user
        const userPassword = await bcrypt.hash("user123", 10);
        const user = await User.create({
            username: "traveler",
            email: "traveler@example.com",
            password: userPassword,
            role: "user",
            bio: "Adventure enthusiast and world explorer",
        });

        console.log("Created users");

        // Create destination guides with complete data
        const guides = await Guide.insertMany([
            {
                title: "Bali Paradise Guide",
                location: {
                    country: "Indonesia",
                    city: "Bali",
                    coordinates: { lat: -8.4095, lng: 115.1889 },
                },
                description: "Discover the magic of Bali - a tropical paradise with stunning beaches, ancient temples, lush rice terraces, and vibrant Hindu culture. From surfing in Kuta to spiritual journeys in Ubud, Bali offers something for every traveler.",
                history: "Bali has a rich history dating back over 2,000 years. Hindu traders brought their religion and culture from India, which blended with local animist traditions to create Bali's unique spiritual identity.",
                culture: "Balinese culture is deeply rooted in Hindu traditions, with daily offerings placed at temples and homes. The island is known for its traditional dance, art, and music.",
                attractions: [
                    { name: "Tanah Lot Temple", description: "Iconic sea temple perched on a rocky outcrop, famous for spectacular sunsets", image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800" },
                    { name: "Ubud Rice Terraces", description: "Stunning terraced rice paddies with jungle backdrop, perfect for hiking", image: "https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=800" },
                    { name: "Uluwatu Temple", description: "Clifftop temple with traditional Kecak fire dance performances at sunset", image: "https://images.unsplash.com/photo-1604999333679-b86d54738315?w=800" },
                ],
                recommendations: {
                    lodging: [
                        { name: "Four Seasons Bali at Sayan", lodgingType: "Luxury Resort", description: "World-class resort with private villas overlooking the Ayung River", link: "#" },
                        { name: "Alila Villas Uluwatu", lodgingType: "Boutique Hotel", description: "Clifftop resort with infinity pools and ocean views", link: "#" },
                    ],
                    dining: [
                        { name: "Locavore", cuisine: "Modern Indonesian", description: "Farm-to-table fine dining featuring local ingredients", link: "#" },
                        { name: "Warung Babi Guling Ibu Oka", cuisine: "Balinese", description: "Famous for its suckling pig, a Balinese specialty", link: "#" },
                    ],
                    activities: [
                        { name: "Surf Lesson at Kuta Beach", activityType: "Water Sports", description: "Learn to surf on beginner-friendly waves", link: "#" },
                        { name: "Mount Batur Sunrise Trek", activityType: "Adventure", description: "Hike an active volcano at dawn for breathtaking views", link: "#" },
                    ],
                },
                images: [
                    "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800",
                    "https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=800",
                    "https://images.unsplash.com/photo-1604999333679-b86d54738315?w=800",
                ],
                category: "Leisure",
                averageRating: 4.8,
            },
            {
                title: "Tokyo Adventure Guide",
                location: {
                    country: "Japan",
                    city: "Tokyo",
                    coordinates: { lat: 35.6762, lng: 139.6503 },
                },
                description: "Experience the electrifying blend of ancient tradition and cutting-edge technology in Tokyo, the world's most populous metropolitan area. From serene temples to neon-lit streets, Tokyo never fails to amaze.",
                history: "Tokyo, formerly known as Edo, became Japan's political center in 1603 when Tokugawa Ieyasu established his shogunate here. It became the imperial capital in 1868.",
                culture: "Tokyo culture seamlessly blends ancient traditions with modern innovation. Experience tea ceremonies, sumo wrestling, anime culture, and Michelin-starred dining.",
                attractions: [
                    { name: "Senso-ji Temple", description: "Tokyo's oldest and most famous Buddhist temple in Asakusa", image: "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800" },
                    { name: "Shibuya Crossing", description: "The world's busiest pedestrian intersection, a symbol of modern Tokyo", image: "https://images.unsplash.com/photo-1532236204992-f5e85c024202?w=800" },
                    { name: "Meiji Shrine", description: "Peaceful Shinto shrine surrounded by a forest in the heart of the city", image: "https://images.unsplash.com/photo-1583766395091-2eb9994ed094?w=800" },
                ],
                recommendations: {
                    lodging: [
                        { name: "Park Hyatt Tokyo", lodgingType: "Luxury Hotel", description: "Iconic hotel from Lost in Translation with stunning city views", link: "#" },
                        { name: "Hoshinoya Tokyo", lodgingType: "Ryokan", description: "Traditional Japanese inn experience in a modern skyscraper", link: "#" },
                    ],
                    dining: [
                        { name: "Ichiran Ramen", cuisine: "Ramen", description: "Famous solo dining ramen experience with customizable options", link: "#" },
                        { name: "Sukiyabashi Jiro", cuisine: "Sushi", description: "World-renowned sushi restaurant featured in Jiro Dreams of Sushi", link: "#" },
                    ],
                    activities: [
                        { name: "Tsukiji Outer Market Food Tour", activityType: "Food Tour", description: "Fresh seafood and street food paradise", link: "#" },
                        { name: "TeamLab Borderless", activityType: "Digital Art", description: "Immersive digital art museum experience", link: "#" },
                    ],
                },
                images: [
                    "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800",
                    "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800",
                ],
                category: "Urban",
                averageRating: 4.9,
            },
            {
                title: "Paris Romance Guide",
                location: {
                    country: "France",
                    city: "Paris",
                    coordinates: { lat: 48.8566, lng: 2.3522 },
                },
                description: "Fall in love with the City of Light. Paris offers world-renowned art, iconic architecture, romantic boulevards, and exquisite cuisine that has captivated visitors for centuries.",
                history: "Paris has been a major European city since the 3rd century. It became the capital of France in the 10th century and has since been a center of art, culture, and revolution.",
                culture: "Parisian culture celebrates art, fashion, food, and intellectual discourse. Café culture, art museums, and haute couture define the Parisian way of life.",
                attractions: [
                    { name: "Eiffel Tower", description: "Iconic iron lattice tower and the most recognizable symbol of Paris", image: "https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?w=800" },
                    { name: "Louvre Museum", description: "World's largest art museum, home to the Mona Lisa and Venus de Milo", image: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=800" },
                    { name: "Notre-Dame Cathedral", description: "Medieval Gothic masterpiece on the Île de la Cité", image: "https://images.unsplash.com/photo-1478391679764-b2d8b3cd1e94?w=800" },
                ],
                recommendations: {
                    lodging: [
                        { name: "Le Meurice", lodgingType: "Palace Hotel", description: "Historic luxury hotel near the Louvre with Versailles-inspired decor", link: "#" },
                        { name: "Hotel Plaza Athénée", lodgingType: "Luxury Hotel", description: "Legendary hotel on Avenue Montaigne with Eiffel Tower views", link: "#" },
                    ],
                    dining: [
                        { name: "Chez L'Ami Jean", cuisine: "Basque-French", description: "Beloved neighborhood bistro with hearty portions", link: "#" },
                        { name: "Le Comptoir du Panthéon", cuisine: "French", description: "Classic Parisian café perfect for people watching", link: "#" },
                    ],
                    activities: [
                        { name: "Seine River Cruise", activityType: "Sightseeing", description: "See Paris landmarks from the water, especially magical at night", link: "#" },
                        { name: "Montmartre Walking Tour", activityType: "Walking Tour", description: "Explore the artistic neighborhood of Picasso and Van Gogh", link: "#" },
                    ],
                },
                images: [
                    "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800",
                    "https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?w=800",
                ],
                category: "Cultural",
                averageRating: 4.7,
            },
            {
                title: "Swiss Alps Adventure",
                location: {
                    country: "Switzerland",
                    city: "Zermatt",
                    coordinates: { lat: 46.0207, lng: 7.7491 },
                },
                description: "Experience the majestic Swiss Alps in Zermatt, a car-free village at the foot of the iconic Matterhorn. World-class skiing, stunning hiking trails, and cozy mountain hospitality await.",
                history: "Zermatt transformed from a small farming village to a world-famous resort in the mid-19th century when mountaineers began attempting to summit the Matterhorn.",
                culture: "Swiss mountain culture emphasizes outdoor living, fondue dinners, cozy chalet hospitality, and a deep respect for the natural environment.",
                attractions: [
                    { name: "Matterhorn", description: "Iconic pyramid-shaped mountain peak at 4,478 meters, one of the Alps' most famous", image: "https://images.unsplash.com/photo-1531400158697-004a9b789521?w=800" },
                    { name: "Gornergrat Railway", description: "Scenic cogwheel railway to panoramic viewing platform at 3,089 meters", image: "https://images.unsplash.com/photo-1527668752968-14dc70a27c95?w=800" },
                    { name: "Glacier Paradise", description: "Europe's highest cable car station with year-round skiing", image: "https://images.unsplash.com/photo-1551632811-561732d1e306?w=800" },
                ],
                recommendations: {
                    lodging: [
                        { name: "The Omnia", lodgingType: "Design Hotel", description: "Ultra-modern mountaintop retreat built into the rock", link: "#" },
                        { name: "Riffelalp Resort", lodgingType: "Alpine Resort", description: "Europe's highest hotel accessible by train", link: "#" },
                    ],
                    dining: [
                        { name: "Chez Vrony", cuisine: "Swiss Alpine", description: "Mountain restaurant with stunning Matterhorn views", link: "#" },
                        { name: "Whymper Stube", cuisine: "Swiss", description: "Traditional fondue in a historic setting", link: "#" },
                    ],
                    activities: [
                        { name: "Skiing & Snowboarding", activityType: "Winter Sports", description: "360km of slopes across 4 interconnected ski areas", link: "#" },
                        { name: "Five Lakes Walk", activityType: "Hiking", description: "Scenic trail passing five mountain lakes with Matterhorn reflections", link: "#" },
                    ],
                },
                images: [
                    "https://images.unsplash.com/photo-1531400158697-004a9b789521?w=800",
                    "https://images.unsplash.com/photo-1527668752968-14dc70a27c95?w=800",
                    "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800",
                ],
                category: "Adventure",
                averageRating: 4.9,
            },
            {
                title: "Costa Rica Eco Adventure",
                location: {
                    country: "Costa Rica",
                    city: "La Fortuna",
                    coordinates: { lat: 10.4678, lng: -84.6427 },
                },
                description: "Discover Costa Rica's incredible biodiversity in La Fortuna, gateway to the majestic Arenal Volcano. Rainforests, hot springs, and adventure activities make this a nature lover's paradise.",
                history: "Costa Rica abolished its army in 1948 and redirected resources to education and conservation. Today, over 25% of the country is protected land.",
                culture: "Ticos embrace 'Pura Vida' - a philosophy of simple living, gratitude, and appreciation for life's pleasures. Sustainability and eco-tourism are core values.",
                attractions: [
                    { name: "Arenal Volcano", description: "Costa Rica's most famous volcano with surrounding national park", image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800" },
                    { name: "La Fortuna Waterfall", description: "Stunning 70-meter waterfall in the rainforest", image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800" },
                    { name: "Arenal Hanging Bridges", description: "Network of suspension bridges through the rainforest canopy", image: "https://images.unsplash.com/photo-1596003903640-21fb04a456f2?w=800" },
                ],
                recommendations: {
                    lodging: [
                        { name: "Tabacon Grand Spa Thermal Resort", lodgingType: "Eco Resort", description: "Hot springs resort with volcano views", link: "#" },
                        { name: "Nayara Springs", lodgingType: "Luxury Eco-Lodge", description: "Private villas with personal hot spring pools", link: "#" },
                    ],
                    dining: [
                        { name: "Don Rufino", cuisine: "Costa Rican", description: "Best local cuisine featuring fresh ingredients", link: "#" },
                        { name: "Restaurante Mi Casa", cuisine: "Latin Fusion", description: "Award-winning dining with volcano views", link: "#" },
                    ],
                    activities: [
                        { name: "Zip-lining", activityType: "Adventure", description: "Fly through the rainforest canopy on thrilling zip-lines", link: "#" },
                        { name: "White Water Rafting", activityType: "Water Sports", description: "Class III-IV rapids on the Pacuare River", link: "#" },
                    ],
                },
                images: [
                    "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800",
                    "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800",
                ],
                category: "Nature",
                averageRating: 4.8,
            },
            {
                title: "New York City Explorer",
                location: {
                    country: "USA",
                    city: "New York City",
                    coordinates: { lat: 40.7128, lng: -74.0060 },
                },
                description: "The city that never sleeps! New York City offers iconic landmarks, world-class museums, Broadway shows, diverse neighborhoods, and endless entertainment options.",
                history: "Originally inhabited by Native Americans, NYC was colonized by the Dutch as New Amsterdam in 1626, later becoming British New York. It served as the first US capital.",
                culture: "NYC is a melting pot of cultures from around the world. Each neighborhood has its own character, from Chinatown to Little Italy to Harlem.",
                attractions: [
                    { name: "Statue of Liberty", description: "Iconic symbol of freedom and democracy on Liberty Island", image: "https://images.unsplash.com/photo-1485738422979-f5c462d49f74?w=800" },
                    { name: "Central Park", description: "843-acre urban oasis in the heart of Manhattan", image: "https://images.unsplash.com/photo-1534430480872-3498386e7856?w=800" },
                    { name: "Times Square", description: "Bright lights and Broadway at the crossroads of the world", image: "https://images.unsplash.com/photo-1518391846015-55a9cc003b25?w=800" },
                ],
                recommendations: {
                    lodging: [
                        { name: "The Plaza", lodgingType: "Historic Luxury", description: "Legendary hotel overlooking Central Park since 1907", link: "#" },
                        { name: "The Standard High Line", lodgingType: "Boutique Hotel", description: "Trendy hotel straddling the High Line park", link: "#" },
                    ],
                    dining: [
                        { name: "Katz's Delicatessen", cuisine: "Deli", description: "Iconic pastrami sandwiches since 1888", link: "#" },
                        { name: "Joe's Pizza", cuisine: "Pizza", description: "Classic New York slice in Greenwich Village", link: "#" },
                    ],
                    activities: [
                        { name: "Broadway Show", activityType: "Entertainment", description: "Catch a world-famous theatrical production", link: "#" },
                        { name: "High Line Walk", activityType: "Walking Tour", description: "Elevated park on a historic freight rail line", link: "#" },
                    ],
                },
                images: [
                    "https://images.unsplash.com/photo-1485738422979-f5c462d49f74?w=800",
                    "https://images.unsplash.com/photo-1534430480872-3498386e7856?w=800",
                ],
                category: "Urban",
                averageRating: 4.6,
            },
            {
                title: "Dubai Luxury Experience",
                location: {
                    country: "UAE",
                    city: "Dubai",
                    coordinates: { lat: 25.2048, lng: 55.2708 },
                },
                description: "Experience the future in Dubai - a city of superlatives with the world's tallest building, artificial islands, luxury shopping, and desert adventures all within reach.",
                history: "Dubai transformed from a small fishing village to a global metropolis in just 50 years. The discovery of oil in 1966 kickstarted its rapid development.",
                culture: "Dubai blends traditional Arabian culture with ultramodern cosmopolitan lifestyle. Experience traditional souks, mosques, and Bedouin heritage alongside futuristic architecture.",
                attractions: [
                    { name: "Burj Khalifa", description: "World's tallest building at 828 meters with observation decks", image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800" },
                    { name: "Palm Jumeirah", description: "Iconic artificial island shaped like a palm tree", image: "https://images.unsplash.com/photo-1512632578888-169bbbc64f33?w=800" },
                    { name: "Dubai Mall", description: "World's largest shopping mall with aquarium and ice rink", image: "https://images.unsplash.com/photo-1582672060674-bc2bd808a8b5?w=800" },
                ],
                recommendations: {
                    lodging: [
                        { name: "Burj Al Arab", lodgingType: "Ultra Luxury", description: "Iconic sail-shaped hotel on its own island", link: "#" },
                        { name: "Atlantis The Palm", lodgingType: "Resort", description: "Underwater suites and waterpark on Palm Jumeirah", link: "#" },
                    ],
                    dining: [
                        { name: "At.mosphere", cuisine: "Fine Dining", description: "World's highest restaurant in Burj Khalifa", link: "#" },
                        { name: "Al Hadheerah", cuisine: "Arabian", description: "Desert dining with live entertainment", link: "#" },
                    ],
                    activities: [
                        { name: "Desert Safari", activityType: "Adventure", description: "Dune bashing, camel rides, and Bedouin camp dinner", link: "#" },
                        { name: "Dubai Fountain Show", activityType: "Entertainment", description: "Spectacular water and light show at Burj Khalifa Lake", link: "#" },
                    ],
                },
                images: [
                    "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800",
                    "https://images.unsplash.com/photo-1512632578888-169bbbc64f33?w=800",
                ],
                category: "Urban",
                averageRating: 4.7,
            },
            {
                title: "Santorini Island Escape",
                location: {
                    country: "Greece",
                    city: "Santorini",
                    coordinates: { lat: 36.3932, lng: 25.4615 },
                },
                description: "Discover the magic of Santorini with its iconic white-washed buildings, blue-domed churches, stunning sunsets, volcanic beaches, and ancient ruins perched on dramatic cliffs.",
                history: "Santorini was shaped by one of history's largest volcanic eruptions around 1600 BC, which may have inspired the legend of Atlantis. The unique caldera created today's dramatic landscape.",
                culture: "Greek island culture revolves around fresh seafood, local wines, family traditions, and the Mediterranean pace of life. Santorini is famous for its unique volcanic wines.",
                attractions: [
                    { name: "Oia Sunset", description: "World-famous sunset views from the picturesque village of Oia", image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800" },
                    { name: "Fira Town", description: "Cliffside capital with winding streets and stunning caldera views", image: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800" },
                    { name: "Red Beach", description: "Unique volcanic beach with dramatic red cliffs", image: "https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?w=800" },
                ],
                recommendations: {
                    lodging: [
                        { name: "Katikies Hotel", lodgingType: "Boutique Luxury", description: "Iconic infinity pools with caldera views", link: "#" },
                        { name: "Canaves Oia Suites", lodgingType: "Cave Hotel", description: "Traditional cave suites carved into the cliffs", link: "#" },
                    ],
                    dining: [
                        { name: "Ammoudi Fish Tavern", cuisine: "Seafood", description: "Fresh seafood by the water in Ammoudi Bay", link: "#" },
                        { name: "Metaxi Mas", cuisine: "Greek", description: "Authentic Cretan cuisine in a village setting", link: "#" },
                    ],
                    activities: [
                        { name: "Caldera Sailing Tour", activityType: "Boat Tour", description: "Sail the caldera with swimming stops and sunset dinner", link: "#" },
                        { name: "Wine Tasting Tour", activityType: "Food & Wine", description: "Sample unique volcanic wines from local vineyards", link: "#" },
                    ],
                },
                images: [
                    "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800",
                    "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800",
                ],
                category: "Leisure",
                averageRating: 4.9,
            },
            {
                title: "Machu Picchu Discovery",
                location: {
                    country: "Peru",
                    city: "Cusco",
                    coordinates: { lat: -13.1631, lng: -72.5450 },
                },
                description: "Journey to the Lost City of the Incas. Machu Picchu is a UNESCO World Heritage Site and one of the New Seven Wonders of the World, perched high in the Andes Mountains.",
                history: "Built in the 15th century by Inca emperor Pachacuti, Machu Picchu was abandoned during the Spanish conquest and remained hidden until 1911 when Hiram Bingham rediscovered it.",
                culture: "Andean culture blends ancient Inca traditions with Spanish colonial influences. Experience traditional textiles, music, and cuisine featuring quinoa, potatoes, and cuy (guinea pig).",
                attractions: [
                    { name: "Machu Picchu Citadel", description: "Ancient Inca city with temples, terraces, and stunning mountain views", image: "https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=800" },
                    { name: "Huayna Picchu", description: "Iconic peak overlooking Machu Picchu with steep hiking trail", image: "https://images.unsplash.com/photo-1526392060635-9d6019884377?w=800" },
                    { name: "Sacred Valley", description: "Fertile valley dotted with Inca ruins and traditional villages", image: "https://images.unsplash.com/photo-1580619305218-8423a7ef79b4?w=800" },
                ],
                recommendations: {
                    lodging: [
                        { name: "Belmond Sanctuary Lodge", lodgingType: "Luxury", description: "Only hotel at Machu Picchu's entrance", link: "#" },
                        { name: "Inkaterra Machu Picchu Pueblo", lodgingType: "Eco Lodge", description: "Cloud forest retreat with orchid gardens", link: "#" },
                    ],
                    dining: [
                        { name: "Central", cuisine: "Peruvian", description: "World-renowned restaurant celebrating Peru's biodiversity", link: "#" },
                        { name: "Chicha", cuisine: "Andean", description: "Gastón Acurio's take on traditional Cusco cuisine", link: "#" },
                    ],
                    activities: [
                        { name: "Inca Trail Trek", activityType: "Trekking", description: "Classic 4-day hike to Machu Picchu through cloud forest", link: "#" },
                        { name: "Rainbow Mountain Hike", activityType: "Hiking", description: "Trek to the colorful Vinicunca mountain", link: "#" },
                    ],
                },
                images: [
                    "https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=800",
                    "https://images.unsplash.com/photo-1526392060635-9d6019884377?w=800",
                ],
                category: "Adventure",
                averageRating: 4.9,
            },
            {
                title: "Maldives Island Paradise",
                location: {
                    country: "Maldives",
                    city: "Malé Atoll",
                    coordinates: { lat: 4.1755, lng: 73.5093 },
                },
                description: "Escape to paradise in the Maldives - a tropical nation of 26 atolls with crystal-clear waters, pristine white beaches, incredible marine life, and world-class overwater villas.",
                history: "The Maldives has been inhabited for over 2,500 years, with influences from Indian, Sri Lankan, and Arab traders. It became an Islamic nation in the 12th century.",
                culture: "Maldivian culture blends South Asian and Islamic traditions. The traditional way of life revolves around fishing, boat building, and the ocean.",
                attractions: [
                    { name: "Overwater Villas", description: "Iconic luxury accommodations perched above turquoise lagoons", image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800" },
                    { name: "Coral Reefs", description: "World-class snorkeling and diving with colorful marine life", image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800" },
                    { name: "Bioluminescent Beach", description: "Magical glowing waters at night caused by plankton", image: "https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800" },
                ],
                recommendations: {
                    lodging: [
                        { name: "Soneva Fushi", lodgingType: "Luxury Eco Resort", description: "Barefoot luxury with private island villas", link: "#" },
                        { name: "Conrad Maldives Rangali Island", lodgingType: "Resort", description: "Famous underwater restaurant and spa", link: "#" },
                    ],
                    dining: [
                        { name: "Ithaa Undersea Restaurant", cuisine: "Fine Dining", description: "World's first all-glass underwater restaurant", link: "#" },
                        { name: "Fresh in the Garden", cuisine: "Organic", description: "Farm-to-table dining at Soneva Fushi", link: "#" },
                    ],
                    activities: [
                        { name: "Manta Ray Snorkeling", activityType: "Water Sports", description: "Swim with graceful manta rays at cleaning stations", link: "#" },
                        { name: "Sunset Dolphin Cruise", activityType: "Boat Tour", description: "Watch dolphins play in their natural habitat", link: "#" },
                    ],
                },
                images: [
                    "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800",
                    "https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800",
                ],
                category: "Leisure",
                averageRating: 4.9,
            },
        ]);

        console.log("Created destination guides");

        // Create sample itinerary
        const itinerary = await Itinerary.create({
            creator: user._id,
            title: "7 Days in Japan",
            destination: "Tokyo, Japan",
            startDate: new Date("2024-04-01"),
            endDate: new Date("2024-04-07"),
            durationDays: 7,
            budget: { amount: 3000, currency: "USD" },
            activities: [
                {
                    day: 1,
                    items: [
                        { time: "09:00", activity: "Arrive at Narita Airport", location: "Narita Airport", notes: "Take Narita Express to Tokyo Station" },
                        { time: "14:00", activity: "Check into hotel", location: "Shinjuku", notes: "Rest and freshen up after the flight" },
                        { time: "18:00", activity: "Explore Shinjuku", location: "Shinjuku", notes: "Dinner at Omoide Yokocho (Memory Lane)" },
                    ],
                },
                {
                    day: 2,
                    items: [
                        { time: "08:00", activity: "Visit Senso-ji Temple", location: "Asakusa", notes: "Early morning to avoid crowds, explore Nakamise Street" },
                        { time: "12:00", activity: "Lunch at Nakamise Street", location: "Asakusa", notes: "Try traditional Japanese street food" },
                        { time: "15:00", activity: "Tokyo Skytree", location: "Sumida", notes: "Book tickets in advance for sunset views" },
                    ],
                },
                {
                    day: 3,
                    items: [
                        { time: "10:00", activity: "Meiji Shrine", location: "Harajuku", notes: "Walk through the peaceful forest to the shrine" },
                        { time: "13:00", activity: "Harajuku & Takeshita Street", location: "Harajuku", notes: "Explore youth fashion and quirky shops" },
                        { time: "17:00", activity: "Shibuya Crossing", location: "Shibuya", notes: "Watch the famous crossing from Starbucks or Shibuya Sky" },
                    ],
                },
            ],
            isPublic: true,
        });

        console.log("Created sample itinerary");

        // Create sample reviews
        await Review.insertMany([
            {
                user: user._id,
                targetModel: "Guide",
                targetId: guides[0]._id,
                rating: 5,
                comment: "Absolutely amazing experience in Bali! The guide was incredibly helpful for planning our trip. The temple recommendations were spot on.",
                tags: ["beach", "temples", "culture"],
            },
            {
                user: user._id,
                targetModel: "Guide",
                targetId: guides[1]._id,
                rating: 5,
                comment: "Tokyo is a must-visit! This guide helped us navigate the best spots. The food recommendations were exceptional.",
                tags: ["food", "culture", "technology"],
            },
            {
                user: admin._id,
                targetModel: "Guide",
                targetId: guides[2]._id,
                rating: 4,
                comment: "Paris is magical! The Seine River cruise at sunset was unforgettable. Great dining recommendations.",
                tags: ["romance", "art", "food"],
            },
        ]);

        console.log("Created sample reviews");

        console.log("\n" + "=".repeat(50));
        console.log("✅ Database seeded successfully!");
        console.log("=".repeat(50));
        console.log("\n📧 Test accounts:");
        console.log("   Admin: admin@traveltrove.com / admin123");
        console.log("   User:  traveler@example.com / user123");
        console.log("\n🌍 Created " + guides.length + " destination guides:");
        guides.forEach(g => console.log("   - " + g.title + " (" + g.location.city + ", " + g.location.country + ")"));
        console.log("\n");

        process.exit(0);
    } catch (error) {
        console.error("Error seeding database:", error);
        process.exit(1);
    }
};

seedData();
