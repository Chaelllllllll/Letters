# 💕 Love Letters & Memories - Valentine's Gift Website 💕

A cute and interactive Valentine's Day website built with **Node.js & Express** where you can write love letters and create photo memories with adorable frames! Features a beautiful pink theme and stores everything in Supabase or in-memory storage.

## ✨ Features

### 💌 Love Letters
- Write and save personalized love letters
- Each letter displayed as a beautiful card with title and excerpt
- Click "Read" to view the full letter in an elegant modal
- RESTful API for all letter operations

### 📸 Photo Booth
- Upload photos and add cute decorative frames
- Choose from 4 frame styles: Hearts, Flowers, Stars, and Bows
- Gallery view of all your saved memories
- Photos stored with their frame styles

### 🎨 Design
- Beautiful pink gradient background
- Floating hearts animation
- Fully responsive for mobile, tablet, and desktop
- Smooth animations and transitions throughout

### 🚀 Technology Stack
- **Backend**: Node.js + Express.js
- **Database**: Supabase (PostgreSQL) or In-Memory Storage
- **Frontend**: Vanilla JavaScript (no frameworks!)
- **Styling**: Pure CSS with cute pink theme

## 🚀 Quick Start

### Prerequisites
- Node.js 14+ installed ([Download here](https://nodejs.org/))
- npm (comes with Node.js)

### Installation

1. **Clone or download this repository**

2. **Install dependencies**
```bash
npm install
```

3. **Start the server**
```bash
npm start
```

Or for development with auto-restart:
```bash
npm run dev
```

4. **Open your browser**
```
http://localhost:3000
```

That's it! The website works immediately with in-memory storage. 🎉

## 🗄️ Database Setup (Optional)

The app works great without a database, but if you want persistent storage across server restarts, set up Supabase:

### Option 1: In-Memory Storage (Default)
No setup needed! Data is stored in server memory. Perfect for:
- Quick demos
- Testing
- Single-session use

**Note:** Data is lost when server restarts.

### Option 2: Supabase Setup (Recommended)

### Option 2: Supabase Setup (Recommended)

#### 1. Create a Supabase Account
- Go to [supabase.com](https://supabase.com)
- Sign up for a free account
- Create a new project

#### 2. Create Database Tables

Go to your Supabase project's SQL Editor and run:

```sql
-- Create love_letters table
CREATE TABLE love_letters (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  recipient TEXT NOT NULL,
  content TEXT NOT NULL,
  author TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create photos table
CREATE TABLE photos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  image_data TEXT NOT NULL,
  frame_type TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE love_letters ENABLE ROW LEVEL SECURITY;
ALTER TABLE photos ENABLE ROW LEVEL SECURITY;

-- Create policies to allow all operations (for public access)
CREATE POLICY "Allow all operations on love_letters" ON love_letters
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on photos" ON photos
  FOR ALL USING (true) WITH CHECK (true);
```

#### 3. Get Your Supabase Credentials

1. In your Supabase project, go to **Settings** > **API**
2. Copy your:
   - Project URL (looks like: `https://xxxxx.supabase.co`)
   - `anon` public key (starts with `eyJ...`)

#### 4. Configure Environment Variables

1. Copy the example environment file:
```bash
copy .env.example .env
```

2. Edit `.env` and add your credentials:
```env
PORT=3000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
```

#### 5. Restart the Server

```bash
npm start
```

You'll see "✅ Supabase connected" in the console!

## 📡 API Endpoints

### Love Letters

- **GET** `/api/letters` - Get all letters
- **GET** `/api/letters/:id` - Get single letter
- **POST** `/api/letters` - Create new letter
  ```json
  {
    "title": "My Love Letter",
    "excerpt": "A short preview...",
    "recipient": "My Valentine",
    "content": "The full letter content...",
    "author": "Your Name"
  }
  ```
- **DELETE** `/api/letters/:id` - Delete letter

### Photos

- **GET** `/api/photos` - Get all photos
- **POST** `/api/photos` - Upload new photo
  ```json
  {
    "image_data": "data:image/png;base64,...",
    "frame_type": "hearts"
  }
  ```
- **DELETE** `/api/photos/:id` - Delete photo

### Health Check

- **GET** `/api/health` - Check server status

## 📱 How to Use

### Writing a Love Letter
1. Click the "✨ Write a Love Letter ✨" button
2. Fill in:
   - **Letter Title**: A catchy title for your letter
   - **Short Description**: A brief preview (shows on the card)
   - **To**: Recipient's name
   - **Your Message**: Pour your heart out!
   - **From**: Your name
3. Click "💕 Send Letter 💕"
4. Your letter appears as a card in the grid
5. Click "💌 Read Letter" on any card to view the full letter

### Creating Photo Memories
1. Click the "📸 Photo Booth" tab
2. Click the upload area to select a photo
3. Choose a frame style:
   - ❤️ Hearts
   - 🌸 Flowers
   - ⭐ Stars
   - 🎀 Bows
4. Click "💝 Save Memory 💝"
5. Your photo appears in the gallery below

## 🎨 Customization

### Change Colors
Edit `styles.css` to customize the pink theme:
- Background gradient: Search for `linear-gradient(135deg, #ffb3d9 0%, #ff8fb8 50%, #ffc2e0 100%)`
- Primary pink: `#ff69b4`
- Dark pink: `#ff1493`

### Add More Frame Styles
In `styles.css`, create a new frame style:
```css
.frame-preview.frame-yourname {
    border: 4px solid #yourcolor;
}

.upload-area.frame-yourname {
    border: 4px dashed #yourcolor;
}
```

Then add it to the HTML frame selection grid.

## 🔒 Security Notes

**Important:** The default setup allows anyone to read/write data. This is perfect for a personal gift website!

If you want to add authentication:
1. Update the Supabase RLS policies
2. Add Supabase Auth to the website
3. Restrict policies to authenticated users

## 🌐 Deployment

### Deploy to Heroku (Free Tier)

1. **Install Heroku CLI** ([Download](https://devcenter.heroku.com/articles/heroku-cli))

2. **Login and create app**
```bash
heroku login
heroku create your-app-name
```

3. **Set environment variables** (if using Supabase)
```bash
heroku config:set SUPABASE_URL=your_url
heroku config:set SUPABASE_ANON_KEY=your_key
```

4. **Deploy**
```bash
git init
git add .
git commit -m "Initial commit"
git push heroku main
```

5. **Open your app**
```bash
heroku open
```

### Deploy to Railway (Recommended)

1. Go to [railway.app](https://railway.app)
2. Click "New Project" > "Deploy from GitHub"
3. Select your repository
4. Add environment variables in Settings
5. Your app is live! 🚀

### Deploy to Render (Free)

1. Go to [render.com](https://render.com)
2. Create a new "Web Service"
3. Connect your repository
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Add environment variables
7. Deploy! 🎉

### Deploy to Vercel

While Vercel is great for static sites, for this Node.js app use Railway or Render instead.

## 🛠️ Project Structure

```
valentines-greetings/
├── public/                 # Frontend files (served statically)
│   ├── index.html         # Main HTML file
│   ├── styles.css         # All styling
│   └── script.js          # Frontend JavaScript (API calls)
├── server.js              # Express server & API endpoints
├── package.json           # Dependencies & scripts
├── .env.example           # Environment variables template
├── .env                   # Your environment variables (create this)
├── .gitignore            # Git ignore file
└── README.md             # This file!
```

## 🎨 Customization

### Change Colors
Edit `public/styles.css`:
- Background gradient: Search for `linear-gradient(135deg, #ffb3d9 0%, #ff8fb8 50%, #ffc2e0 100%)`
- Primary pink: `#ff69b4`
- Dark pink: `#ff1493`

### Change Port
Edit `.env`:
```env
PORT=8080
```

### Add More Frame Styles
In `public/styles.css`, create a new frame style:
```css
.frame-preview.frame-yourname {
    border: 4px solid #yourcolor;
}

.upload-area.frame-yourname {
    border: 4px dashed #yourcolor;
}
```

Then add it to the HTML frame selection grid in `public/index.html`.

## 💝 Perfect For

- Valentine's Day gifts
- Anniversary celebrations  
- Birthday love messages
- Just because you care! 

## 🐛 Troubleshooting

**Server won't start?**
```bash
# Make sure you installed dependencies
npm install

# Check if port 3000 is already in use
# Windows:
netstat -ano | findstr :3000
# Kill the process or change PORT in .env
```

**Letters/Photos not saving?**
- Check server console for errors
- If using Supabase, verify credentials in `.env`
- Make sure database tables are created
- Check that RLS policies are set up correctly

**Images too large?**
- Consider resizing images before upload (keep under 5MB)
- The server has a 50MB body limit but Supabase has storage limits
- Use image compression tools

**Can't connect to server?**
- Make sure server is running (`npm start`)
- Check the port number (default: 3000)
- Try `http://localhost:3000` in your browser
- Check firewall settings

**CORS errors?**
- The server has CORS enabled by default
- If deploying, make sure CORS is configured for your domain

## 🔒 Security Notes

**Important:** The default setup allows anyone to read/write data. This is perfect for a personal gift website!

For production with authentication:
1. Update Supabase RLS policies
2. Add authentication to the Express server
3. Implement user sessions
4. Restrict API endpoints to authenticated users

## 🤝 Contributing

Feel free to fork this project and make it your own! Some ideas:
- Add user authentication
- Add letter editing/deleting from UI
- Add email notifications
- Add text styling options for letters
- Add more frame styles
- Add music player
- Add video messages

## 📝 Scripts

```bash
npm start        # Start production server
npm run dev      # Start development server with auto-restart
```

## 📦 Dependencies

- **express**: Web server framework
- **@supabase/supabase-js**: Supabase client
- **cors**: Enable CORS
- **body-parser**: Parse request bodies
- **dotenv**: Environment variables
- **nodemon** (dev): Auto-restart on changes

## 📄 License

Free to use and modify for personal projects! Share the love 💕

## 🎉 Credits

Made with ❤️ for someone special on Valentine's Day 2026

---

Happy Valentine's Day! 💖✨

**Need help?** Open an issue or reach out!

**Enjoying this project?** Star it and share with someone you love! 💕
