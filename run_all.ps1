# Voter App - Full Stack Startup Automation (Windows)

Write-Host "🚀 Starting Voter App Services..." -ForegroundColor Cyan

# 1. Start Hardhat Node in a new window
Write-Host "📦 Starting Blockchain Node..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd blockchain; npx hardhat node"

# Wait for node to initialize
Write-Host "⏳ Waiting for Blockchain to warm up (5s)..."
Start-Sleep -Seconds 5

# 2. Deploy Smart Contract
Write-Host "📜 Deploying Smart Contract..." -ForegroundColor Yellow
cd blockchain
npx hardhat run scripts/deploy.js --network localhost
cd ..

# 3. Start Face Verification Service (Python)
Write-Host "👤 Starting Face Verification Service..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd face_service; uvicorn main:app --reload --port 8000"

# 4. Start Backend Server (Node.js)
Write-Host "💻 Starting Backend Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd server; npm start"

# 5. Start Mobile Frontend (Expo)
Write-Host "📱 Starting Mobile App (Expo)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm start"

Write-Host "✅ All services are launching in separate windows!" -ForegroundColor Green
Write-Host "Admin Login: ADMIN-001 / admin123" -ForegroundColor White
