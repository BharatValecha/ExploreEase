# 🗺️ ExploreEase – Interactive Tourism Map

**ExploreEase** is a web application that helps travelers discover **destinations in Japan** — from **hidden gems** to **iconic landmarks**.  
It features an **interactive map**, personalized filtering based on your interests, popularity insights, and heatmap visualizations.  
Users can register/login, select their travel interests (like Culture, Food, Nature, etc.), and explore locations with ratings, review summaries, and custom map layers.

---

## ✨ Features
- 🗺 **Interactive tourism map** with multiple layers and clustering  
- ⭐ **Interest-based filtering** (Culture, History, Food, Nature, etc.)  
- 📊 **Popularity slider** – from Hidden Gems to Iconic Landmarks  
- 🌡 **Heatmap mode** – visualize high-interest areas  
- 📍 **Detailed location info** with ratings & sentiment-based cleanliness/accessibility scores  
- 📱 **Responsive design** – works on desktop and mobile  
- 🔐 **User authentication** with saved preferences  

---

## 🚀 How to Run the Project Locally

### 1️⃣ Backend (FastAPI)

1. Open a terminal and navigate to the backend folder:
cd backend

text
2. (Optional) Create and activate a Python virtual environment:
python -m venv venv
source venv/bin/activate # macOS/Linux
venv\Scripts\activate # Windows

text
3. Install dependencies:
pip install -r requirements.txt

text
4. Create a `.env` file based on `.env.example` and fill in required values:
SECRET_KEY=your-secret-key
ALGORITHM=HS256

text
5. Start the backend server:
uvicorn main:app --reload

text
6. Backend will be available at:
- API root → http://127.0.0.1:8000  
- API docs → http://127.0.0.1:8000/docs

---

### 2️⃣ Frontend (React + Leaflet)

1. In a **new terminal window**, navigate to the frontend folder:
cd frontend

text
2. Install dependencies:
npm install

text
3. Create a `.env` file based on `.env.example`:
REACT_APP_API_URL=http://localhost:8000

text
4. Start the development server:
npm start

text
5. Frontend will be available at:
- http://localhost:3000/

---

### 3️⃣ Accessing the App
- Make sure **both backend and frontend are running**.
- Visit [**http://localhost:3000**](http://localhost:3000) in your web browser.
- Register an account, choose your travel interests, and start exploring the map.

💡 **Tip:** Keep **two terminal windows** open — one for backend, one for frontend.

---