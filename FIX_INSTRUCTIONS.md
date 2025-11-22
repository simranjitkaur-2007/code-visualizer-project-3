# 🔧 Fix Instructions - Server Connection Errors

## The Backend Server is Running! ✅

The server is currently running on port 3001. If you're seeing connection errors, follow these steps:

## Step 1: Hard Refresh Your Browser

**Chrome/Edge:**
- Press `Ctrl + Shift + R` (Windows/Linux) or `Cmd + Shift + R` (Mac)

**Firefox:**
- Press `Ctrl + F5` (Windows/Linux) or `Cmd + Shift + R` (Mac)

**Safari:**
- Press `Cmd + Option + R`

## Step 2: Clear Browser Cache

1. Open Developer Tools (F12)
2. Right-click the refresh button
3. Select "Empty Cache and Hard Reload"

## Step 3: Verify Server is Running

Open a new terminal and run:
```bash
curl http://localhost:3001/api/health
```

You should see:
```json
{"status":"OK","message":"Backend server is running","timestamp":"..."}
```

## Step 4: Restart Everything (If Still Not Working)

1. **Stop the current server:**
   - Find the terminal running the server
   - Press `Ctrl + C`

2. **Restart the server:**
   ```bash
   cd "/Users/simranjitkaur/Downloads/multi lang code visualizer"
   ./START_SERVER.sh
   ```

   OR

   ```bash
   npm start
   ```

3. **Open browser:**
   - Go to: `http://localhost:3001`
   - Do a hard refresh (Step 1)

## Step 5: Check Browser Console

1. Open Developer Tools (F12)
2. Go to the "Console" tab
3. Look for any error messages
4. Go to the "Network" tab
5. Try running code again
6. Check if API requests are being made to `/api/parse-code`

## Common Issues:

### Issue: "Failed to fetch"
**Solution:** The server might not be running. Start it with `npm start`

### Issue: "CORS error"
**Solution:** Make sure you're accessing `http://localhost:3001` (not 5173)

### Issue: "Cannot connect to server"
**Solution:** 
1. Check if server is running: `curl http://localhost:3001/api/health`
2. If not running, start it: `npm start`
3. Hard refresh browser

## Quick Test:

Open these URLs in your browser to verify:

1. **Frontend:** http://localhost:3001
2. **Health Check:** http://localhost:3001/api/health
3. **API Test:** http://localhost:3001/api/algorithms

All should work without errors!

