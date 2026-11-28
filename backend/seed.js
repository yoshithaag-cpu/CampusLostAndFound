
const crypto = require("crypto");
const { connectDB, closeDB } = require("./db");

async function seedDatabase() {

    try {

        const db = await connectDB();

        // Create admin account
        const email = "admin@campus.edu";
        const password = "Admin@123";

        const salt = crypto.randomBytes(16).toString("hex");

        const hashedPassword = crypto.scryptSync(
            password,
            salt,
            64
        ).toString("hex");

        let admin = await db.collection("users").findOne({
            email: email
        });

        if (admin) {

            await db.collection("users").updateOne(
                { email: email },
                {
                    $set: {
                        name: "Campus Admin",
                        salt: salt,
                        password: hashedPassword,
                        role: "admin"
                    }
                }
            );

            admin = await db.collection("users").findOne({
                email: email
            });

        } else {

            const result = await db.collection("users").insertOne({
                name: "Campus Admin",
                email: email,
                salt: salt,
                password: hashedPassword,
                role: "admin",
                createdAt: new Date()
            });

            admin = await db.collection("users").findOne({
                _id: result.insertedId
            });
        }

        console.log("Admin account created!");

        // Remove old sample items before inserting new ones
        await db.collection("items").deleteMany({
            seeded: true
        });

        // 10 sample items
        const items = [

            {
                title: "Blue Water Bottle",
                type: "lost",
                category: "Accessories",
                description: "A blue stainless steel water bottle.",
                location: "Library",
                itemDate: "2026-11-25"
            },

            {
                title: "Black Wallet",
                type: "found",
                category: "Accessories",
                description: "A black wallet found near the entrance.",
                location: "Main Block",
                itemDate: "2026-11-26"
            },

            {
                title: "Scientific Calculator",
                type: "lost",
                category: "Electronics",
                description: "A Casio scientific calculator.",
                location: "Classroom AB2",
                itemDate: "2026-11-24"
            },

            {
                title: "Student ID Card",
                type: "found",
                category: "Documents",
                description: "A student ID card found near the cafeteria.",
                location: "Cafeteria",
                itemDate: "2026-11-27"
            },

            {
                title: "Red Notebook",
                type: "lost",
                category: "Books",
                description: "A red notebook with handwritten notes.",
                location: "Library",
                itemDate: "2026-11-23"
            },

            {
                title: "Wireless Earbuds",
                type: "found",
                category: "Electronics",
                description: "A pair of wireless earbuds in a charging case.",
                location: "Auditorium",
                itemDate: "2026-11-26"
            },

            {
                title: "Black Backpack",
                type: "lost",
                category: "Bags",
                description: "A black backpack containing textbooks.",
                location: "Sports Complex",
                itemDate: "2026-11-22"
            },

            {
                title: "USB Drive",
                type: "found",
                category: "Electronics",
                description: "A small USB drive found in the computer lab.",
                location: "Computer Lab",
                itemDate: "2026-11-27"
            },

            {
                title: "Grey Hoodie",
                type: "lost",
                category: "Clothing",
                description: "A grey hoodie left behind after class.",
                location: "AB1 Block",
                itemDate: "2026-11-21"
            },

            {
                title: "Geometry Box",
                type: "found",
                category: "Stationery",
                description: "A geometry box found near a classroom.",
                location: "AB2 Block",
                itemDate: "2026-11-28"
            }

        ];

        // Add owner and status details to every item
        for (let i = 0; i < items.length; i++) {

            items[i].imageUrl = "";
            items[i].ownerId = admin._id;
            items[i].ownerName = admin.name;
            items[i].status = "open";
            items[i].createdAt = new Date();
            items[i].seeded = true;
        }

        await db.collection("items").insertMany(items);

        console.log("10 sample items inserted successfully!");
        console.log("Admin email: " + email);
        console.log("Admin password: " + password);

    } catch (error) {

        console.log("Seed error:", error);

    } finally {

        await closeDB();

    }
}

seedDatabase();
