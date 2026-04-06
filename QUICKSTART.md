# Quick Start Guide

Get your real-time deepfake studio up and running in under 5 minutes.

## 🚀 30-Second Startup (Local)

```bash
# 1. Install dependencies
pip install -r backend/requirements.txt
npm install

# 2. Start backend (terminal 1)
cd backend
uvicorn main:app --reload --port 3000

# 3. Start frontend (terminal 2)
npm run dev

# 4. Open browser
# http://localhost:5173
```

## 🐳 Docker Quick Start

```bash
# Build and run
docker-compose up --build

# Access at http://localhost:5173
```

## ☁️ Deploy to CreateOS

```bash
# Install CreateOS CLI
npm install -g @createos/cli

# Deploy
createos deploy

# Set environment variables
createos env set DECART_API_KEY="your-key"
createos env set SEED_VC_HF_TOKEN="your-token"

# View logs
createos logs -f
```

---

## 📋 First Run Checklist

- [ ] Accept consent modal (age 18+)
- [ ] Upload character image (PNG/JPG, 512x512px)
- [ ] Upload voice reference (WAV/MP3, 10-30 sec)
- [ ] Select accent preset
- [ ] Click "▶ Start Stream"
- [ ] Click "Open Stream Output Window"
- [ ] Toggle "Clean Mode" ✓
- [ ] Select "1080p" resolution
- [ ] Check latency gauge (should be 🟢 < 500ms)

---

## 🎬 Stream to Twitch in 3 Steps

1. **Deepfake Studio**: 
   - Upload character & voice
   - Click "Start Stream"
   - Toggle "Clean Mode" in output window

2. **OBS**:
   - Add Source → Window Capture
   - Select "Stream Output - Deepfake Studio"
   - Set bitrate: 6000 kbps

3. **Stream**:
   - Get stream key from Twitch
   - Add to OBS settings
   - Click "Start Streaming"

**Done!** You're live with AI transformation.

---

## 🔧 API Endpoints

### Health Check
```bash
curl http://localhost:3000/health
```

### Start Session
```bash
curl -X POST http://localhost:3000/api/session/start
```

### WebSocket Voice Conversion
```bash
# ws://localhost:3000/ws/convert
```

---

## 📊 Monitoring

**Open Stream Output Window** → Bottom-right panel shows:
- ✅ Latency: Target < 800ms (green 🟢)
- ✅ Resolution: 1920x1080 or 1280x704
- ✅ Aspect Ratio: 16:9, 9:16, 1:1, 4:5
- ✅ Dropped Frames: Monitor during stream

---

## ⚡ Performance Tips

| Setting | Recommended | Notes |
|---------|-------------|-------|
| Resolution | 1080p | 720p if latency > 1000ms |
| FPS | 30 | 60 if GPU available |
| Bitrate (Stream) | 6000 kbps | Increase to 8000 for 1080p60 |
| GPU | NVIDIA T4+ | CPU-only = higher latency |

---

## 🛟 Troubleshooting

| Issue | Solution |
|-------|----------|
| GPU not detected | `nvidia-smi` to check drivers |
| High latency (>1000ms) | Lower resolution to 720p |
| OBS window capture failed | Toggle "Borderless" mode, try "Display Capture" |
| Audio out of sync | Adjust audio delay in OBS mixer (+100ms) |
| Models not loading | Check `DECART_API_KEY` and `SEED_VC_HF_TOKEN` |

---

## 📚 Full Documentation

- **Setup & Configuration**: See [README.md](./README.md)
- **OBS Integration**: See [OBS_INTEGRATION_GUIDE.md](./OBS_INTEGRATION_GUIDE.md)
- **API Reference**: See [README.md#api-endpoints](./README.md)

---

## 🎯 Common Workflows

### Twitch Stream
1. Start Deepfake Studio
2. Add to OBS (Window Capture)
3. Get Twitch Stream Key
4. Go Live ✓

### YouTube Live
1. Start Deepfake Studio
2. Add to OBS (Window Capture)
3. Get YouTube Stream Key
4. Go Live ✓

### TikTok Live
1. Change aspect ratio to 9:16 (vertical)
2. Use TikTok mobile app
3. Stream or mirror screen ✓

### Content Creation
1. Enable recording in OBS
2. Stream for desired duration
3. Save to MP4 file
4. Edit & upload to platform ✓

---

## 🔐 Security Notes

- ✅ All media deleted after session
- ✅ Watermark enabled by default
- ✅ 18+ age verification required
- ✅ No storage of personal data
- ✅ Rate limited to 30 min/session (free tier)

---

**You're all set! 🚀 Happy streaming!**