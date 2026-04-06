# Deployment Checklist

Complete pre-launch validation for production deployment.

## ✅ Core Components

### Backend Services
- [ ] FastAPI server runs without errors (`/health` returns 200)
- [ ] Voice conversion WebSocket connects successfully
- [ ] Decart Lucy 2 models load within 60 seconds
- [ ] GPU detected and accessible (`nvidia-smi` shows device)
- [ ] Audio preprocessing (VAD, noise suppression) working
- [ ] Database initialized and migrations completed
- [ ] Temp directory created and writable

### Frontend UI
- [ ] React app builds without errors (`npm run build`)
- [ ] Vite dev server starts on port 5173
- [ ] TypeScript compilation passes without warnings
- [ ] All UI components render correctly
- [ ] State management (Zustand) working
- [ ] API client connects to backend

### API Endpoints
- [ ] `GET /health` - Returns system status
- [ ] `GET /api/system-info` - Returns config details
- [ ] `POST /api/session/start` - Creates new session
- [ ] `POST /api/session/{id}/end` - Ends session
- [ ] `POST /api/session/{id}/character` - Uploads character image
- [ ] `POST /api/session/{id}/prompt` - Updates transformation prompt
- [ ] `POST /api/output/*` - Output window configuration
- [ ] `WS /ws/convert` - WebSocket voice conversion

---

## 🎙️ Voice Conversion Pipeline

- [ ] Seed-VC model loads (< 3GB VRAM)
- [ ] Audio chunk processing latency < 50ms
- [ ] VAD detection accuracy > 95%
- [ ] Noise suppression improves SNR by > 10dB
- [ ] Voice reference upload accepts WAV/MP3
- [ ] Accent presets (American, British, Australian) apply correctly
- [ ] Custom accent reference upload working
- [ ] End-to-end audio latency < 200ms

### Testing Commands
```bash
# Test voice conversion
curl -X POST http://localhost:3000/api/voice-presets

# Test VAD
curl -X POST http://localhost:3000/api/vad/detect \
  -F "file=@test_audio.wav"
```

---

## 🎭 Video Transformation Pipeline

- [ ] Decart Lucy 2 model loads (< 6GB VRAM)
- [ ] Character image upload accepts PNG/JPG
- [ ] Zero-shot identity transfer working
- [ ] Dynamic prompt updates apply in < 100ms
- [ ] Video output resolution matches selection
- [ ] Aspect ratio conversion correct (16:9, 9:16, 1:1, 4:5)
- [ ] LipSync hybrid mode optional (not breaking if disabled)
- [ ] End-to-end video latency < 500ms

### Testing Commands
```bash
# Test character upload
curl -X POST http://localhost:3000/api/session/{id}/character \
  -F "file=@character.jpg"

# Test prompt update
curl -X POST http://localhost:3000/api/session/{id}/prompt \
  -d '{"prompt": "Add sunglasses"}'
```

---

## 🖥️ Output Window & OBS Integration

- [ ] Output window opens in borderless mode
- [ ] Clean mode removes all UI overlays
- [ ] Always-on-top toggle works
- [ ] Window ID copyable and valid
- [ ] OBS window capture finds output window
- [ ] Resolution switches apply instantly
- [ ] Aspect ratio changes apply without video interruption
- [ ] Latency gauge color-coded correctly (🟢🟡🔴)
- [ ] Dropped frame counter increments accurately
- [ ] Stream ready indicator works

### OBS Capture Test
```
1. Open Deepfake Studio
2. Click "Open Stream Output Window"
3. In OBS: Source → Window Capture
4. Verify "Stream Output - Deepfake Studio" appears
5. Confirm video displays in OBS preview
```

---

## 🛡️ Ethical Safeguards

- [ ] Age verification modal displays on first load
- [ ] Consent checkbox required before streaming
- [ ] Terms of service accepted before feature unlock
- [ ] AI-Generated watermark displays on output
- [ ] Watermark opacity customizable (0-1.0)
- [ ] "Report Misuse" button accessible
- [ ] Session audit log created (anonymized)
- [ ] Media auto-deleted after session ends (no persistence)
- [ ] Database doesn't store raw images/audio
- [ ] Rate limiting: 30 min max session (free tier)

### Testing Commands
```bash
# Test consent flow
curl -X POST http://localhost:3000/api/consent/agree \
  -d '{"age_confirmed": true, "consent_given": true}'

# Test misuse report
curl -X POST http://localhost:3000/api/report-misuse \
  -d '{"reason": "test", "description": "test report"}'
```

---

## 📊 Performance & Monitoring

### Latency Targets
- [ ] Audio processing: < 50ms
- [ ] Voice conversion: < 180ms
- [ ] Video transformation: < 450ms
- [ ] **Total pipeline: < 800ms** ✅

### Resource Usage
- [ ] GPU memory: < 3GB (Seed-VC) + < 6GB (Lucy 2) = < 8GB total
- [ ] CPU usage: < 70% during streaming
- [ ] Memory: < 4GB (excluding GPU)
- [ ] Network bandwidth: < 10 Mbps upload

### Metrics to Monitor
```bash
# Check GPU
nvidia-smi -l 1

# Check system resources
htop

# Monitor API response times
curl -w "@curl_format.txt" -o /dev/null http://localhost:3000/health

# Monitor WebSocket latency
# Via browser DevTools → Network → WS
```

---

## 🔒 Security

- [ ] HTTPS/TLS enabled in production
- [ ] API rate limiting: 600 req/min per IP
- [ ] CORS configured for frontend domain only
- [ ] No API keys logged in output
- [ ] Environment variables loaded from secure storage
- [ ] Database password protected (SQLite: file permissions)
- [ ] Temporary files stored in secure temp directory
- [ ] No personal data stored beyond session
- [ ] WebSocket authentication implemented
- [ ] SQL injection prevention (ORM used)

### Test Commands
```bash
# Test CORS
curl -H "Origin: http://example.com" \
  -w "%{http_code}" \
  -o /dev/null \
  http://localhost:3000/health

# Test rate limiting
for i in {1..700}; do
  curl http://localhost:3000/health
done
# Should see 429 Too Many Requests after limit
```

---

## 📦 Deployment Environment

### CreateOS Deployment
- [ ] `createos.yaml` syntax valid (run `yamllint createos.yaml`)
- [ ] GPU type specified: `nvidia-t4` or better
- [ ] Resource limits: CPU 2000m, Memory 4Gi, GPU 1
- [ ] Auto-scaling: min 1, max 3 replicas
- [ ] Environment variables configured:
  - [ ] `DECART_API_KEY` set
  - [ ] `SEED_VC_HF_TOKEN` set
  - [ ] `DEVICE=cuda`
  - [ ] `DEBUG=false`
- [ ] Health check endpoint: `/health`
- [ ] Port 3000 exposed
- [ ] Build commands tested locally

### Docker Deployment
- [ ] Dockerfile builds successfully
- [ ] Image includes all dependencies
- [ ] CUDA 11.8+ available in runtime
- [ ] Health check passes in container
- [ ] Volume mounts work for persistence
- [ ] GPU support enabled (`--gpus all`)
- [ ] Environment variables passed correctly

### Database
- [ ] SQLite database initialized
- [ ] Schema migrations completed
- [ ] Backup strategy documented
- [ ] Retention policy: Auto-delete after 30 days

---

## 📱 Frontend UI/UX

### Consent Flow
- [ ] Modal appears on first load
- [ ] Age check required (18+)
- [ ] Consent checkbox required
- [ ] Terms of service readable
- [ ] Buttons properly labeled
- [ ] Accessible via keyboard (Tab, Enter)

### Studio Interface
- [ ] Camera preview displays (if webcam available)
- [ ] Output preview renders
- [ ] Control panel loads all settings
- [ ] File uploads work (images, audio)
- [ ] Accent selector populates correctly
- [ ] Prompt editor functional
- [ ] Aspect ratio icons clear
- [ ] Start/Stop button prominent

### Stream Output Window
- [ ] Opens in separate borderless window
- [ ] Shows correct resolution badge
- [ ] Displays aspect ratio
- [ ] Latency gauge color-coded
- [ ] Dropped frames counter increments
- [ ] Clean mode toggle works
- [ ] Always-on-top toggle effective
- [ ] Copy Window ID button functional

### Responsive Design
- [ ] Scales on mobile (1024px+ screens)
- [ ] Touch-friendly buttons (48x48px minimum)
- [ ] Text readable at default zoom
- [ ] No horizontal scrolling
- [ ] Overlays properly positioned

---

## 🧪 Integration Tests

### End-to-End Streaming Flow
```
1. User opens app → Consent modal ✓
2. Accept consent → Studio interface loads ✓
3. Upload character image → Displays preview ✓
4. Upload voice audio → Confirms loaded ✓
5. Select accent → Updates UI ✓
6. Click "Start Stream" → Session created ✓
7. Open output window → Renders borderless ✓
8. Toggle clean mode → UI removes ✓
9. Switch aspect ratio → Instant update ✓
10. Monitor latency → Gauge updates < 1s ✓
11. WebSocket receives audio → Real-time ✓
12. Output displays transformed video → Correct ✓
13. OBS window capture works → Verified ✓
14. Stream bitrate stable → 6000+ kbps ✓
15. Stop stream → Session ends, cleanup ✓
```

### Load Test
```bash
# Simulate 10 concurrent streams
for i in {1..10}; do
  curl -X POST http://localhost:3000/api/session/start &
done
wait

# Monitor metrics
# - CPU should stay < 80%
# - GPU should stay < 90%
# - No dropped connections
```

---

## 📋 Pre-Launch Checklist

### 48 Hours Before
- [ ] Final code review completed
- [ ] All tests passing (unit, integration, e2e)
- [ ] Security audit completed
- [ ] Performance benchmarks meet targets
- [ ] Documentation reviewed and up-to-date
- [ ] Team trained on deployment
- [ ] Rollback plan documented

### 24 Hours Before
- [ ] Staging environment matches production
- [ ] Database backups configured
- [ ] Monitoring/alerting set up
- [ ] Support team briefed
- [ ] Customer communication prepared

### Launch Day
- [ ] Verify all services healthy
- [ ] Confirm GPU memory sufficient
- [ ] Load test passes (10 concurrent)
- [ ] Monitor first hour closely
- [ ] Have support team on standby
- [ ] Document any issues
- [ ] Celebrate! 🎉

---

## 🚨 Rollback Procedure

If critical issue discovered:

```bash
# 1. Scale down to 1 replica
createos scale 1

# 2. Check logs
createos logs -f

# 3. If unrecoverable, deploy previous version
createos deploy --version previous

# 4. Notify stakeholders
# 5. Post-mortem after recovery
```

---

## 📞 Support Contacts

- **Technical Lead**: [name + contact]
- **DevOps Engineer**: [name + contact]
- **QA Lead**: [name + contact]
- **Product Manager**: [name + contact]

---

## ✅ Final Sign-Off

- [ ] **QA Lead**: All tests passing
- [ ] **Tech Lead**: Code review approved
- [ ] **DevOps**: Infrastructure ready
- [ ] **Product**: Feature-complete
- [ ] **Legal/Compliance**: Ethical safeguards in place

**Launch Approved By**: ________________  
**Date**: ________________  
**Time**: ________________  

---

**Status: READY FOR DEPLOYMENT ✅**