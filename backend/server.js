// backend/server.js

const express = require('express');
const mongoose = require('mongoose');
const os = require('os');
require('dotenv').config();

const app = express();
app.use(express.json());

// --- Database Connection ---
// The connection string is read from an environment variable for security and flexibility.
const dbURI = process.env.DATABASE_URL || 'mongodb://localhost:27017/tasksDB';

mongoose.connect(dbURI)
    .then(() => console.log('MongoDB connected successfully.'))
    .catch(err => console.error('MongoDB connection error:', err));

// --- Mongoose Schema and Model ---
const taskSchema = new mongoose.Schema({
    title: { type: String, required: true },
    completed: { type: Boolean, default: false }
});

const Task = mongoose.model('Task', taskSchema);

// --- API Routes (CRUD) ---

// A simple GET route to identify which container is handling the request
app.get('/', (req, res) => {
    res.send(`Hello from backend container: ${os.hostname()}`);
});

// CREATE a new task
app.post('/tasks', async (req, res) => {
    try {
        const task = new Task({ title: req.body.title });
        await task.save();
        res.status(201).send(task);
    } catch (error) {
        res.status(400).send(error);
    }
});

// READ all tasks
app.get('/tasks', async (req, res) => {
    try {
        const tasks = await Task.find();
        // We include the hostname to see the load balancing in action
        res.send({ container: os.hostname(), tasks: tasks });
    } catch (error) {
        res.status(500).send(error);
    }
});

// DELETE a task by ID
app.delete('/tasks/:id', async (req, res) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);
        if (!task) {
            return res.status(404).send();
        }
        res.send(task);
    } catch (error) {
        res.status(500).send(error);
    }
});

// --- Server Start ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Backend service listening on port ${PORT}`);
});