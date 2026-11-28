
const express = require("express");
const path = require("path");
const crypto = require("crypto");
const { ObjectId } = require("mongodb");
const { connectDB } = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

const ROOT = path.join(__dirname, "..");

let db;

// Middleware
app.use(express.json());

app.use("/css", express.static(path.join(ROOT, "css")));
app.use("/js", express.static(path.join(ROOT, "js")));
app.use("/assets", express.static(path.join(ROOT, "assets")));

// Send frontend pages
const pages = [
    "index.html",
    "report.html",
    "lost-items.html",
    "found-items.html",
    "login.html",
    "register.html",
    "dashboard.html",
    "admin.html"
];

pages.forEach(function(page) {
    app.get("/" + page, function(req, res) {
        res.sendFile(path.join(ROOT, page));
    });
});

app.get("/", function(req, res) {
    res.sendFile(path.join(ROOT, "index.html"));
});


// Remove password details before sending user data
function publicUser(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
    };
}


// Check whether a user is logged in
async function requireLogin(req, res, next) {

    try {

        let header = req.headers.authorization;

        if (!header) {
            return res.status(401).json({
                message: "Please log in first."
            });
        }

        let token = header.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                message: "Invalid login token."
            });
        }

        let session = await db.collection("sessions").findOne({
            token: token,
            expiresAt: { $gt: new Date() }
        });

        if (!session) {
            return res.status(401).json({
                message: "Session expired. Please log in again."
            });
        }

        let user = await db.collection("users").findOne({
            _id: session.userId
        });

        if (!user) {
            return res.status(401).json({
                message: "User not found."
            });
        }

        req.user = user;
        req.token = token;

        next();

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}


// Only admins can access certain routes
function requireAdmin(req, res, next) {

    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Admin access required."
        });
    }

    next();
}


// Check server
app.get("/api/health", function(req, res) {
    res.json({
        message: "Campus Lost and Found API is running."
    });
});


// ---------------- AUTHENTICATION ----------------

// Register
app.post("/api/register", async function(req, res) {

    try {

        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters."
            });
        }

        let cleanEmail = email.trim().toLowerCase();

        let existingUser = await db.collection("users").findOne({
            email: cleanEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        // Hash the password
        let salt = crypto.randomBytes(16).toString("hex");

        let hashedPassword = crypto.scryptSync(
            password,
            salt,
            64
        ).toString("hex");

        let newUser = {
            name: name.trim(),
            email: cleanEmail,
            salt: salt,
            password: hashedPassword,
            role: "user",
            createdAt: new Date()
        };

        let result = await db.collection("users").insertOne(newUser);

        res.status(201).json({
            message: "Registration successful!",
            user: {
                id: result.insertedId,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already registered."
            });
        }

        res.status(500).json({ message: error.message });
    }
});


// Login
app.post("/api/login", async function(req, res) {

    try {

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        let user = await db.collection("users").findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        let hashedPassword = crypto.scryptSync(
            password,
            user.salt,
            64
        );

        let savedPassword = Buffer.from(user.password, "hex");

        if (
            savedPassword.length !== hashedPassword.length ||
            !crypto.timingSafeEqual(savedPassword, hashedPassword)
        ) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // Create login session
        let token = crypto.randomBytes(32).toString("hex");

        await db.collection("sessions").insertOne({
            token: token,
            userId: user._id,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        });

        res.json({
            message: "Login successful!",
            token: token,
            user: publicUser(user)
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// Get logged-in user
app.get("/api/me", requireLogin, function(req, res) {
    res.json({ user: publicUser(req.user) });
});


// Logout
app.post("/api/logout", requireLogin, async function(req, res) {

    await db.collection("sessions").deleteOne({
        token: req.token
    });

    res.json({
        message: "Logged out successfully."
    });
});


// ---------------- ITEM REPORTS ----------------

// Get and search items
app.get("/api/items", async function(req, res) {

    try {

        const { type, category, location, q, sort } = req.query;

        let filter = {
            status: { $ne: "removed" }
        };

        if (type === "lost" || type === "found") {
            filter.type = type;
        }

        if (category) {
            filter.category = category;
        }

        if (location) {
            filter.location = {
                $regex: location,
                $options: "i"
            };
        }

        if (q) {

            let safeQuery = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

            filter.$or = [
                { title: { $regex: safeQuery, $options: "i" } },
                { description: { $regex: safeQuery, $options: "i" } }
            ];
        }

        let sortOrder = -1;

        if (sort === "oldest") {
            sortOrder = 1;
        }

        let items = await db.collection("items")
            .find(filter)
            .sort({ itemDate: sortOrder, createdAt: sortOrder })
            .toArray();

        res.json({ items: items });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// Get one item
app.get("/api/items/:id", async function(req, res) {

    try {

        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid item ID."
            });
        }

        let item = await db.collection("items").findOne({
            _id: new ObjectId(req.params.id)
        });

        if (!item) {
            return res.status(404).json({
                message: "Item not found."
            });
        }

        res.json({ item: item });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// Report a lost or found item
app.post("/api/items", requireLogin, async function(req, res) {

    try {

        const {
            title,
            type,
            category,
            description,
            location,
            itemDate,
            imageUrl
        } = req.body;

        if (
            !title || !type || !category ||
            !description || !location || !itemDate
        ) {
            return res.status(400).json({
                message: "Please complete all required fields."
            });
        }

        if (type !== "lost" && type !== "found") {
            return res.status(400).json({
                message: "Type must be lost or found."
            });
        }

        let newItem = {
            title: title.trim(),
            type: type,
            category: category,
            description: description.trim(),
            location: location.trim(),
            itemDate: itemDate,
            imageUrl: imageUrl || "",
            ownerId: req.user._id,
            ownerName: req.user.name,
            status: "open",
            createdAt: new Date()
        };

        let result = await db.collection("items").insertOne(newItem);

        res.status(201).json({
            message: "Item reported successfully!",
            itemId: result.insertedId
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// Edit an item
app.put("/api/items/:id", requireLogin, async function(req, res) {

    try {

        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid item ID."
            });
        }

        let item = await db.collection("items").findOne({
            _id: new ObjectId(req.params.id)
        });

        if (!item) {
            return res.status(404).json({
                message: "Item not found."
            });
        }

        if (
            item.ownerId.toString() !== req.user._id.toString() &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "You cannot edit this item."
            });
        }

        let allowedFields = [
            "title",
            "category",
            "description",
            "location",
            "itemDate",
            "imageUrl"
        ];

        let updates = {};

        allowedFields.forEach(function(field) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        await db.collection("items").updateOne(
            { _id: item._id },
            { $set: updates }
        );

        res.json({
            message: "Item updated successfully."
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// ---------------- CLAIMS ----------------

// Submit a claim
app.post("/api/items/:id/claims", requireLogin, async function(req, res) {

    try {

        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid item ID."
            });
        }

        let item = await db.collection("items").findOne({
            _id: new ObjectId(req.params.id)
        });

        if (!item || item.status !== "open" || item.type !== "found") {
            return res.status(404).json({
                message: "This item is not available for claims."
            });
        }

        if (item.ownerId.toString() === req.user._id.toString()) {
            return res.status(400).json({
                message: "You cannot claim your own listing."
            });
        }

        let existingClaim = await db.collection("claims").findOne({
            itemId: item._id,
            userId: req.user._id,
            status: "pending"
        });

        if (existingClaim) {
            return res.status(409).json({
                message: "You have already submitted a claim."
            });
        }

        let message = (req.body.message || "").trim();

        if (!message) {
            return res.status(400).json({
                message: "Please explain why you are claiming this item."
            });
        }

        await db.collection("claims").insertOne({
            itemId: item._id,
            itemTitle: item.title,
            userId: req.user._id,
            userName: req.user.name,
            ownerId: item.ownerId,
            message: message,
            status: "pending",
            createdAt: new Date()
        });

        res.status(201).json({
            message: "Claim submitted. Awaiting review."
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// User dashboard
app.get("/api/dashboard", requireLogin, async function(req, res) {

    try {

        let listings = await db.collection("items")
            .find({ ownerId: req.user._id })
            .sort({ createdAt: -1 })
            .toArray();

        let claims = await db.collection("claims")
            .find({ userId: req.user._id })
            .sort({ createdAt: -1 })
            .toArray();

        res.json({
            listings: listings,
            claims: claims
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// ---------------- ADMIN ----------------

// Admin statistics
app.get(
    "/api/admin/summary",
    requireLogin,
    requireAdmin,
    async function(req, res) {

        try {

            let totalItems = await db.collection("items").countDocuments({
                status: { $ne: "removed" }
            });

            let lostItems = await db.collection("items").countDocuments({
                type: "lost",
                status: { $ne: "removed" }
            });

            let foundItems = await db.collection("items").countDocuments({
                type: "found",
                status: { $ne: "removed" }
            });

            let pendingClaims = await db.collection("claims").countDocuments({
                status: "pending"
            });

            res.json({
                totalItems: totalItems,
                lostItems: lostItems,
                foundItems: foundItems,
                pendingClaims: pendingClaims
            });

        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);


// Admin: view all claims
app.get(
    "/api/admin/claims",
    requireLogin,
    requireAdmin,
    async function(req, res) {

        try {

            let claims = await db.collection("claims")
                .find({})
                .sort({ createdAt: -1 })
                .toArray();

            // Return an array for admin.js
            res.json(claims);

        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);


// Admin: approve or reject a claim
app.patch(
    "/api/admin/claims/:id",
    requireLogin,
    requireAdmin,
    async function(req, res) {

        try {

            if (!ObjectId.isValid(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid claim ID."
                });
            }

            const { status } = req.body;

            if (status !== "approved" && status !== "rejected") {
                return res.status(400).json({
                    message: "Status must be approved or rejected."
                });
            }

            let claim = await db.collection("claims").findOne({
                _id: new ObjectId(req.params.id)
            });

            if (!claim) {
                return res.status(404).json({
                    message: "Claim not found."
                });
            }

            await db.collection("claims").updateOne(
                { _id: claim._id },
                { $set: { status: status } }
            );

            if (status === "approved") {

                await db.collection("items").updateOne(
                    { _id: claim.itemId },
                    { $set: { status: "claimed" } }
                );

                // Reject other pending claims for the same item
                await db.collection("claims").updateMany(
                    {
                        itemId: claim.itemId,
                        _id: { $ne: claim._id },
                        status: "pending"
                    },
                    { $set: { status: "rejected" } }
                );
            }

            res.json({
                message: "Claim status updated."
            });

        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);


// Admin: update item status
app.patch(
    "/api/admin/items/:id",
    requireLogin,
    requireAdmin,
    async function(req, res) {

        try {

            if (!ObjectId.isValid(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid item ID."
                });
            }

            const { status } = req.body;

            if (
                status !== "open" &&
                status !== "claimed" &&
                status !== "removed"
            ) {
                return res.status(400).json({
                    message: "Invalid item status."
                });
            }

            let result = await db.collection("items").updateOne(
                { _id: new ObjectId(req.params.id) },
                { $set: { status: status } }
            );

            if (result.matchedCount === 0) {
                return res.status(404).json({
                    message: "Item not found."
                });
            }

            res.json({
                message: "Item status updated."
            });

        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);


// Start server after connecting to MongoDB
async function startServer() {

    try {

        db = await connectDB();

        app.listen(PORT, function() {
            console.log("Server running at http://localhost:" + PORT);
        });

    } catch (error) {
        console.error("Could not start server:", error);
    }
}

startServer();
