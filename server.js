const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' })); // Increased limit for photo uploads
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));

// Serve static files (HTML, CSS, JS, images)
app.use(express.static(path.join(__dirname, 'public')));

// Initialize Supabase (optional - can use localStorage fallback)
let supabase = null;

if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
    const { createClient } = require('@supabase/supabase-js');
    supabase = createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_ANON_KEY
    );
    console.log('✅ Supabase connected');
} else {
    console.log('⚠️  Supabase not configured - using in-memory storage');
}

// In-memory storage fallback
let memoryLetters = [];
let memoryPhotos = [];

// ==========================
// LOVE LETTERS API ENDPOINTS
// ==========================

// Get all letters
app.get('/api/letters', async (req, res) => {
    try {
        if (supabase) {
            const { data, error } = await supabase
                .from('love_letters')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            res.json({ success: true, data: data || [] });
        } else {
            // Return in-memory data
            res.json({ success: true, data: memoryLetters });
        }
    } catch (error) {
        console.error('Error fetching letters:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get single letter
app.get('/api/letters/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (supabase) {
            const { data, error } = await supabase
                .from('love_letters')
                .select('*')
                .eq('id', id)
                .single();

            if (error) throw error;
            res.json({ success: true, data });
        } else {
            const letter = memoryLetters.find(l => l.id === id);
            if (!letter) {
                return res.status(404).json({ success: false, error: 'Letter not found' });
            }
            res.json({ success: true, data: letter });
        }
    } catch (error) {
        console.error('Error fetching letter:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create new letter
app.post('/api/letters', async (req, res) => {
    try {
        const { title, excerpt, recipient, content, author } = req.body;

        // Validation
        if (!title || !excerpt || !recipient || !content || !author) {
            return res.status(400).json({ 
                success: false, 
                error: 'All fields are required' 
            });
        }

        const letterData = {
            title,
            excerpt,
            recipient,
            content,
            author,
            created_at: new Date().toISOString()
        };

        if (supabase) {
            const { data, error } = await supabase
                .from('love_letters')
                .insert([letterData])
                .select()
                .single();

            if (error) throw error;
            res.json({ success: true, data });
        } else {
            letterData.id = Date.now().toString();
            memoryLetters.unshift(letterData);
            res.json({ success: true, data: letterData });
        }
    } catch (error) {
        console.error('Error creating letter:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete letter
app.delete('/api/letters/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (supabase) {
            const { error } = await supabase
                .from('love_letters')
                .delete()
                .eq('id', id);

            if (error) throw error;
            res.json({ success: true, message: 'Letter deleted' });
        } else {
            memoryLetters = memoryLetters.filter(l => l.id !== id);
            res.json({ success: true, message: 'Letter deleted' });
        }
    } catch (error) {
        console.error('Error deleting letter:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==========================
// PHOTOS API ENDPOINTS
// ==========================

// Get all photos
app.get('/api/photos', async (req, res) => {
    try {
        if (supabase) {
            const { data, error } = await supabase
                .from('photos')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            res.json({ success: true, data: data || [] });
        } else {
            res.json({ success: true, data: memoryPhotos });
        }
    } catch (error) {
        console.error('Error fetching photos:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create new photo
app.post('/api/photos', async (req, res) => {
    try {
        const { image_data, frame_type } = req.body;

        if (!image_data || !frame_type) {
            return res.status(400).json({ 
                success: false, 
                error: 'Image data and frame type are required' 
            });
        }

        const photoData = {
            image_data,
            frame_type,
            created_at: new Date().toISOString()
        };

        if (supabase) {
            const { data, error } = await supabase
                .from('photos')
                .insert([photoData])
                .select()
                .single();

            if (error) throw error;
            res.json({ success: true, data });
        } else {
            photoData.id = Date.now().toString();
            memoryPhotos.unshift(photoData);
            res.json({ success: true, data: photoData });
        }
    } catch (error) {
        console.error('Error saving photo:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete photo
app.delete('/api/photos/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (supabase) {
            const { error } = await supabase
                .from('photos')
                .delete()
                .eq('id', id);

            if (error) throw error;
            res.json({ success: true, message: 'Photo deleted' });
        } else {
            memoryPhotos = memoryPhotos.filter(p => p.id !== id);
            res.json({ success: true, message: 'Photo deleted' });
        }
    } catch (error) {
        console.error('Error deleting photo:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==========================
// HEALTH CHECK
// ==========================
app.get('/api/health', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Server is running! 💕',
        supabaseConnected: !!supabase,
        timestamp: new Date().toISOString()
    });
});

// Serve index.html for all other routes (SPA support)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════╗
║   💕 Love Letters & Memories 💕     ║
║                                      ║
║   Server running on port ${PORT}      ║
║   http://localhost:${PORT}            ║
║                                      ║
║   Supabase: ${supabase ? '✅ Connected' : '❌ Not configured'}      ║
╚══════════════════════════════════════╝
    `);
});

module.exports = app;
