# OBS Integration Guide for Real-time Deepfake Studio

This guide walks you through setting up the Real-time Deepfake Studio output window with OBS for streaming to Twitch, YouTube, TikTok, and other platforms.

## Prerequisites

- ✅ OBS Studio 29.0+ installed
- ✅ Deepfake Studio running locally (http://localhost:5173)
- ✅ Stream Output window opened
- ✅ Camera and microphone working
- ✅ Stable internet connection (10+ Mbps upload)

---

## 🖥️ Windows Setup

### Step 1: Configure Stream Output

1. Open Deepfake Studio in browser
2. Click "▶ Start Stream"
3. Upload character image (PNG/JPG, 512x512px recommended)
4. Upload voice reference audio (10-30 seconds)
5. Click "Open Stream Output Window"
6. In the output window panel (bottom-right):
   - Toggle "Clean Mode" ✓ (removes UI overlays)
   - Toggle "Borderless" ✓ (creates separate window)
   - Select "16:9" aspect ratio
   - Select "1080p" resolution
   - Note the green "Window ID" for OBS

### Step 2: Add to OBS

1. Open OBS Studio
2. Go to **Scenes** (bottom-left)
3. Create new scene or select existing one
4. Click **"+"** under **Sources**
5. Select **"Window Capture"**
6. Enter name: "Deepfake Studio Output"
7. In properties, click **"Window"** dropdown
8. Find: **"Stream Output - Deepfake Studio"**
9. Click OK

### Step 3: Test & Configure

1. In OBS, verify video appears in preview
2. Adjust audio levels:
   - Microphone: -20dB to -3dB (green range)
   - Monitor latency gauge (should be < 800ms)
3. Configure streaming settings:
   - Bitrate: 6-8 Mbps for 1080p60
   - FPS: 60 (or 30 for CPU-limited systems)
   - Encoder: NVENC (if GPU available)
4. Go live!

---

## 🍎 macOS Setup

### Step 1-2: Same as Windows (above)

### Step 3: Handle macOS Window Capture Permissions

macOS requires screen recording permission:

1. System Settings → Privacy & Security
2. Screen Recording → Add OBS to allowed apps
3. If still not capturing:
   - Quit OBS completely
   - Open System Preferences → General → Login Items
   - Remove OBS and re-add
   - Restart OBS

### Step 4: Alternative Using Display Capture

If Window Capture doesn't work:

1. In OBS, click **"+"** under Sources
2. Select **"Display Capture"**
3. Choose the display where Stream Output window is shown
4. Manually position Stream Output window to match desired area
5. Crop/position the display capture source in OBS

---

## 🐧 Linux Setup

### Step 1: Install Display Capture

Depending on your desktop environment:

**GNOME/Ubuntu:**
```bash
sudo apt install libxcb-randr0-dev
```

**KDE Plasma:**
```bash
sudo apt install libkdecoreadd-dev
```

### Step 2: Configure Stream Output

Same as Windows (see above)

### Step 3: Add to OBS

1. Open OBS
2. Sources → **"+"** → Choose one:
   - **"X11 Window Capture"** (if available) - Window Capture
   - **"Screen Capture (XSHM)"** - Full screen capture
   - **"Pipewire Capture"** (Wayland) - Universal capture

### Step 4: Disable Window Decorations (Optional)

For cleaner capture on X11:

```bash
# Disable GTK client-side decorations
export GTK_CSD=0
./deepfake-studio
```

### Step 5: Set Always-on-Top

Ensure Stream Output window stays visible:
```bash
# Install wmctrl (X11)
sudo apt install wmctrl

# Set always-on-top
wmctrl -r "Stream Output" -b add,above
```

---

## 🎬 OBS Scene Setup

### Recommended Layout

```
┌─────────────────────────────────────────┐
│  Deepfake Studio Output (1920x1080)    │
│  ┌───────────────────────────────────┐ │
│  │                                   │ │
│  │     Transformed Character         │ │
│  │     (from window capture)         │ │
│  │                                   │ │
│  └───────────────────────────────────┘ │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│  Audio Sources:                         │
│  - Microphone (Voice Input)             │
│  - Desktop Audio (Converted Voice)      │
└─────────────────────────────────────────┘
```

### Setup Steps

1. **Create Scene**: "Deepfake Stream"
2. **Add Source**: Window Capture (Deepfake Studio Output)
3. **Add Source**: Audio Input (Microphone) - optional, for backup
4. **Add Source**: Audio Output (for converted voice)
5. **Add Source**: Chat Overlay (Chatbot, Twitch Chat) - optional
6. **Add Source**: Webcam (as backup source) - optional
7. **Add Source**: Alerts/Notifications - optional

### Audio Configuration

**Recommended:**
- Primary: Desktop Audio (captures converted voice from Deepfake Studio)
- Secondary: Microphone (raw input, disabled during stream)

**In OBS Audio Mixer:**
```
Input | Levels   | Status
------|----------|--------
Mic   | -12dB    | MUTED
Chat  | -18dB    | UNMUTED
Alert | -15dB    | UNMUTED
```

---

## 🚀 Streaming to Platforms

### Twitch

1. In OBS: **File** → **Settings** → **Stream**
2. Service: **Twitch**
3. Enter your Stream Key (from Twitch Creator Dashboard)
4. Select Server closest to your location
5. Start Streaming!

**Recommended Settings:**
- Bitrate: 6000-8000 kbps
- Resolution: 1920x1080
- FPS: 60
- Encoder: Hardware (NVIDIA)

### YouTube Live

1. Go to youtube.com/studio
2. Create → Go Live
3. Copy Stream Key from **Stream Details**
4. In OBS: Settings → Stream
5. Service: **YouTube - RTMPS**
6. Paste Stream Key
7. Start Streaming

**Recommended Settings:**
- Same as Twitch (see above)

### TikTok Live

⚠️ **Note:** TikTok doesn't support vertical video from OBS directly.

**Workaround:**
1. Change Deepfake aspect ratio to 9:16 (vertical)
2. In OBS, add padding/letterboxing to 16:9
3. Stream to TikTok (will appear as pillarboxed)

Or use TikTok's native streaming app and mirror your monitor.

### Instagram Live

1. Open Instagram on phone
2. Tap **Create** → **Go Live** → **Select Guests**
3. On computer: Use OBS to stream to Facebook (same backend)
4. OR use RTMP redirect tool

---

## 🔧 Troubleshooting

### Problem: "Window not found" in OBS

**Solution:**
1. Ensure "Borderless" mode is **enabled** in Deepfake Studio
2. Click "Open Stream Output Window" button
3. Wait 2 seconds, then refresh in OBS
4. Try "Display Capture" instead of "Window Capture"

### Problem: Black screen in OBS preview

**Solution:**
1. Verify Deepfake Studio stream is running
2. Check "Clean Mode" is **enabled** (removes UI overlays that might be blocking)
3. Ensure Stream Output window is focused and visible
4. Try moving Stream Output window to primary monitor
5. Update OBS to latest version

### Problem: Latency too high (>1000ms)

**Solution:**
1. In Deepfake Studio output panel, check latency gauge
2. If red (>1000ms):
   - Reduce resolution from 1080p to 720p
   - Lower FPS from 30 to 20-25
   - Close other GPU applications
   - Check GPU memory: `nvidia-smi`
3. Monitor your internet: `speedtest-cli`
4. Enable "Low Latency" mode in OBS:
   - Settings → Output → Audio Track 1

### Problem: Audio out of sync

**Solution:**
1. In OBS: **Tools** → **Audio Mixer**
2. Right-click microphone → **Audio Properties**
3. Set **Audio Delay (MS)**: `+100` or `+200`
4. Adjust incrementally until sync

Or disable microphone audio and use Deepfake Studio's converted voice only.

### Problem: Dropped frames during stream

**Solution:**
1. **Check bandwidth**: Ensure 10+ Mbps upload
2. **Reduce bitrate**: Lower from 8000 kbps to 6000 kbps
3. **Lower encoder preset**: Change from "Very Fast" to "Fast"
4. **Close background apps**: Free up CPU/GPU
5. **Check Deepfake Studio latency**: If >800ms, reduce video resolution

**Monitor in OBS:**
- Dock → Stats
- Look for dropped frames during stream
- Increase buffer or reduce output quality if dropping

### Problem: Green/purple corruption in video

**Solution:**
1. Update GPU drivers: `nvidia-smi` (check driver version)
2. Update OBS to latest version
3. Disable hardware acceleration:
   - OBS → Settings → Output → Disable "Use hardware encoding"
4. Restart OBS

### Problem: Audio captured but no video in stream

**Solution:**
1. Verify window capture is enabled
2. Check Deepfake Studio output window is actually generating video
3. In OBS: **View** → **Docks** → **Stats**
4. Monitor if frames are being captured
5. Try "Display Capture" instead of "Window Capture"

---

## 📊 Performance Monitoring

### In OBS

Enable stats overlay:
1. **Tools** → **Stats**
2. Monitor during stream:
   - CPU: Keep < 80%
   - GPU: Keep < 90%
   - Dropped: 0% (ideal)
   - Backlog: Keep < 100ms

### In Deepfake Studio Output Window

Monitor real-time metrics:
- **Latency**: Target < 800ms (green 🟢)
- **Resolution**: Confirm matching OBS settings
- **Aspect Ratio**: Verify correct ratio for platform
- **Dropped Frames**: Should be 0-1% max

---

## ⚡ Advanced Optimization

### For High-Quality Streams (1080p60)

1. **Use NVIDIA NVENC encoder** (fastest GPU encoding)
2. **Set Bitrate**: 8000 kbps minimum
3. **Enable B-Frames**: Settings → Output → Advanced
4. **Profile**: Main or High
5. **Rate Control**: CBR (Constant Bitrate)
6. **Keyframe Interval**: 2 seconds

### For Low-Latency Streaming

1. Reduce audio buffer: OBS Settings → Audio → Buffer Size: 512 samples
2. Enable low-latency mode in encoder settings
3. Use NVIDIA NVENC "Low-Latency" preset
4. Set FPS to 30 (lower = less latency)

### For CPU Efficiency

1. Use x264 software encoder if GPU not available
2. Set preset: "Very Fast" (fastest) or "Fast"
3. Reduce output resolution: 720p instead of 1080p
4. Lower FPS: 30 instead of 60

---

## 📱 Mobile Streaming

### TikTok Live on Phone

1. Deepfake Studio streams to desktop OBS
2. OBS streams to YouTube/Facebook
3. Use phone app to go live (mirror phone screen)
4. Or use streaming apps like Streamlabs

### Instagram Live on Phone

Same workflow as TikTok (stream to backend platform first).

---

## 🎓 Best Practices

1. **Test before going live**:
   - Test capture for 2 minutes
   - Check audio sync
   - Monitor latency & dropped frames

2. **Maintain consent & disclosure**:
   - Display "AI-Generated" watermark (enabled by default)
   - Inform viewers this is AI-generated content
   - Have clear terms in stream chat

3. **Monitor metrics**:
   - Latency should stay < 800ms
   - CPU < 80%, GPU < 90%
   - Dropped frames < 1%

4. **Have backups**:
   - Save local recording in OBS
   - Have microphone audio as backup
   - Test stream recovery procedure

---

## 📞 Support

- **Issue with window capture?** → Check OBS/system permissions
- **Audio sync problems?** → Adjust audio delay in OBS mixer
- **High latency?** → Monitor Deepfake Studio metrics, reduce resolution
- **Dropped frames?** → Check internet bandwidth, reduce bitrate

For more help, see main README.md or contact support.

---

**Happy streaming! 🎬🚀**