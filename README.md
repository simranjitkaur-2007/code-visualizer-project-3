# CodeLearn - Multi-Language Code Visualizer

An interactive web application for visualizing code as flowcharts with step-by-step execution and algorithm explanations.

## Features

- 📊 **Flowchart Visualization** - Generate interactive flowcharts from code
- 💻 **Multi-Language Support** - Python, Java, C++, and C
- ⚡ **Code Execution** - Run Python code and see output
- 📚 **Algorithm Library** - Pre-built algorithms with visualizations
- 🤖 **AI Chatbot** - Get help with programming questions
- 🎨 **Modern UI** - Beautiful, responsive design with dark/light theme

## Quick Start

### Option 1: Single Command (Recommended)

```bash
npm start
```

This will:
1. Build the frontend
2. Start the backend server
3. Open the application at **http://localhost:3001**

### Option 2: Using Scripts

**On macOS/Linux:**
```bash
./start.sh
```

**On Windows:**
```bash
start.bat
```

### Option 3: Development Mode

For development with hot reload:

**Terminal 1 - Frontend:**
```bash
npm run start:dev
```

**Terminal 2 - Backend:**
```bash
npm run start:backend
```

Then open **http://localhost:5173** (frontend) which proxies to backend on port 3001.

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Python 3 (for code execution feature)

## Installation

1. Install frontend dependencies:
```bash
npm install
```

2. Install backend dependencies:
```bash
cd backend
npm install
cd ..
```

## Project Structure

```
multi lang code visualizer/
├── src/                    # Frontend React source code
│   ├── Components/         # React components
│   ├── pages/              # Page components
│   ├── services/           # API services
│   └── data/               # Static data
├── backend/                # Backend Express server
│   └── server.js           # Main server file
├── dist/                   # Built frontend (generated)
└── package.json            # Frontend dependencies
```

## Usage

1. **Start the application** using one of the methods above
2. **Open your browser** to http://localhost:3001
3. **Choose a mode:**
   - **Algorithm Library** - Browse pre-built algorithms
   - **Custom Code** - Write your own code and visualize it
4. **Run Code** - Click "Run Code" to execute Python code and see step-by-step execution
5. **View Flowchart** - See the visual representation of your code

## API Endpoints

- `GET /api/health` - Health check
- `GET /api/algorithms` - Get all algorithms
- `GET /api/algorithms/:id` - Get algorithm by ID
- `POST /api/parse-code` - Generate flowchart from code
- `POST /api/execute-code` - Execute code and get output

## Technologies Used

- **Frontend:** React, Vite, Monaco Editor, Mermaid.js
- **Backend:** Node.js, Express
- **Styling:** CSS3 with CSS Variables

## License

MIT
