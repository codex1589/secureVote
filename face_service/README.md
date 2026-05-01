# Python Face Verification Service

This microservice provides facial biometric verification for the SecureVote application. It receives a stored facial profile and a live camera capture, comparing them to verify identity before a vote is cast.

## Architecture & Modes

The service relies on the powerful `face_recognition` library to extract facial encodings and compare them. However, because installing this library can be difficult on Windows environments, the microservice has a **built-in fallback mode**:
- **Real Mode**: Used if `face_recognition` is installed. Accurately compares two faces.
- **Fallback Mode**: Used if the library is omitted. Simulates a successful scan if both incoming strings appear to be valid base64 images from the app's camera.

---

## Standard Installation (Without Real Face Recognition)

If you only want to test the full React Native + Node.js voting flow without the complexity of installing C++ build tools on Windows, use this approach.

1. Make sure you have Python 3.10+ installed.
2. Open a terminal in this directory (`voter-app/face_service`).
3. Install the basic dependencies:
   ```bash
   pip install fastapi uvicorn pydantic opencv-python numpy
   ```
4. Start the server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
The proxy will now be running on `http://127.0.0.1:8000` and will utilize the fallback simulation mode.

---

## Advanced Installation: Real `face_recognition` Setup (Windows)

To perform genuine facial analysis, the `face_recognition` library must be installed. This library requires a C++ library called `dlib`, which means your Windows system must be capable of compiling C++ code.

### Step 1: Install Visual Studio Build Tools
Python needs a C++ compiler to build `dlib`.
1. Download **Build Tools for Visual Studio 2022** from [Microsoft](https://visualstudio.microsoft.com/visual-cpp-build-tools/).
2. Run the executable.
3. In the Workloads menu, select **Desktop development with C++**.
4. In the installation details on the right, ensure that **MSVC v143 - VS 2022 C++ x64/x86 build tools** and the **Windows 10/11 SDK** are checked.
5. Click **Install**. (This might take several gigabytes and a system restart).

### Step 2: Install CMake
`dlib` uses CMake to configure its build process.
You can install this via Python's package manager:
```bash
pip install cmake
```

### Step 3: Install `dlib`
Compile and install `dlib`. This step may take a few minutes as it actively builds the C++ code against your new Visual Studio compiler.
```bash
pip install dlib
```

### Step 4: Install `face_recognition`
Finally, install the main library:
```bash
pip install face_recognition
```

### Step 5: Start the Service
Once all the above steps complete successfully, run the microservice:
```bash
uvicorn main:app --reload --port 8000
```
The FastAPI application will detect that the library is available and will automatically switch to **Real Face Verification logic**!

---

## API Endpoints

### `GET /health`
Returns the status of the microservice and a boolean flag indicating if real face tracking is currently enabled or if it's using the fallback.

### `POST /verify-face`
Receives `{ db_face_data: str, live_face_data: str }` in Base64 encoding. 
Returns `{ match: bool, confidence: float, mode: str }`.
