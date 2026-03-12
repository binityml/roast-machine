# 💀 Ur Site Is Cooked — Design Roast Machine

Paste a URL. Get roasted. No cap.

Built by [@binit_yml](https://x.com/binit_yml)

---

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Add your API key
Copy `.env.example` to `.env` and fill in your key:
```bash
cp .env.example .env
```
Then open `.env` and replace `your_api_key_here` with your real key from [console.anthropic.com](https://console.anthropic.com).

### 3. Run locally
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173)

---

## Deploy to Vercel

1. Push this folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com) → New Project → import your repo
3. In Vercel project settings → **Environment Variables** → add:
   - Key: `VITE_ANTHROPIC_API_KEY`
   - Value: your Anthropic API key
4. Deploy

That's it. Your site will be live at `your-project.vercel.app`.
