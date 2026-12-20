# World Studio website (with free AI)

Files: index.html (the site), api/generate.js (the AI backend, uses Google Gemini's free tier).

Deploy free on Vercel:
1. Get a free key at aistudio.google.com/apikey (do NOT link a billing account, so it stays free).
2. Put this folder in a GitHub repo, then import it at vercel.com.
3. In Vercel > Settings > Environment Variables, add GEMINI_API_KEY = your key. Redeploy.
4. Open your site and test "Make it with AI". Edit your contact details in index.html.

Good to know:
- Free usage has rate limits per project; if many customers use it at once, some may see an error.
- On the free tier Google may use prompts to improve its products, so tell customers not to enter private info.
- Google's free tier is not allowed for apps used by people in the EEA, Switzerland or the UK (paid plan needed).
- Never put the key inside index.html.
