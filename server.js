const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const filePath = path.join(__dirname, "users.json");

app.use(express.json());

function readUsers() {
    const data = fs.readFileSync(filePath, "utf8");
    return JSON.parse(data);
}

function writeUsers(users) {
    fs.writeFileSync(filePath, JSON.stringify(users, null, 4));
}

function nextId(users) {
    let maxId = 0;

    for (const id in users) {
        const currentId = Number(id);
        if (currentId > maxId) {
            maxId = currentId;
        }
    }

    return maxId + 1;
}

// 1. Add a new user
app.post("/user", (req, res) => {
    const { name, age, email } = req.body;

    if (!name || age === undefined || !email) {
        return res.status(400).json({ message: "Name, age and email are required." });
    }

    const users = readUsers();

    for (const id in users) {
        if (users[id].email.toLowerCase() === String(email).toLowerCase()) {
            return res.status(409).json({ message: "Email already exists." });
        }
    }

    const id = nextId(users);
    users[id] = { id, name, age: Number(age), email };
    writeUsers(users);

    res.status(201).json({ message: "User added successfully." });
});

// 2. Update a user by ID
app.patch("/user/:id", (req, res) => {
    const users = readUsers();
    const id = req.params.id;

    if (!users[id]) {
        return res.status(404).json({ message: "User ID not found." });
    }

    const allowedFields = ["name", "age", "email"];

    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            users[id][field] = field === "age" ? Number(req.body[field]) : req.body[field];
        }
    }

    writeUsers(users);
    res.json({ message: "User updated successfully." });
});

// 3. Delete by optional URL parameter
app.delete("/user/:id", (req, res) => {
    deleteUser(req.params.id, res);
});

// 3. Delete by request body
app.delete("/user", (req, res) => {
    deleteUser(req.body.id, res);
});

function deleteUser(id, res) {
    const users = readUsers();

    if (!id || !users[id]) {
        return res.status(404).json({ message: "User ID not found." });
    }

    delete users[id];
    writeUsers(users);
    res.json({ message: "User deleted successfully." });
}

// 4. Get user by name (query parameter)
app.get("/user/getByName", (req, res) => {
    const name = req.query.name;

    if (!name) {
        return res.status(400).json({ message: "Please provide a name." });
    }

    const users = readUsers();

    for (const id in users) {
        if (users[id].name.toLowerCase() === String(name).toLowerCase()) {
            return res.json(users[id]);
        }
    }

    res.status(404).json({ message: "User name not found." });
});

// 5. Get all users
app.get("/user", (req, res) => {
    res.json(readUsers());
});

// 6. Filter users by minimum age
app.get("/user/filter", (req, res) => {
    const minAge = Number(req.query.minAge);

    if (req.query.minAge === undefined || Number.isNaN(minAge)) {
        return res.status(400).json({ message: "Please provide a valid minAge." });
    }

    const users = readUsers();
    const result = {};

    for (const id in users) {
        if (Number(users[id].age) >= minAge) {
            result[id] = users[id];
        }
    }

    if (Object.keys(result).length === 0) {
        return res.status(404).json({ message: "No user found." });
    }

    res.json(result);
});

// 7. Get user by ID
app.get("/user/:id", (req, res) => {
    const users = readUsers();
    const user = users[req.params.id];

    if (!user) {
        return res.status(404).json({ message: "User not found." });
    }

    res.json(user);
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
