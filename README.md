# AI Image Editor - Natural Language Based

A web application that allows you to edit images using natural language commands powered by Google's Gemini AI model.

## Features

- 🖼️ **Image Upload**: Drag and drop or click to upload images
- 🗣️ **Natural Language Commands**: Edit images using simple text commands
- 🤖 **AI-Powered**: Uses Gemini AI to understand and process editing commands
- ⚡ **Real-time Processing**: Fast image processing with immediate results
- 📥 **Download Results**: Save your edited images

## Example Commands

- "Remove background"
- "Change color of t-shirt to blue"
- "Add mountains in background"
- "Make image brighter"
- "Apply vintage filter"
- "Convert to black and white"
- "Apply sepia filter"

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Google Gemini API Key ([Get one here](https://makersuite.google.com/app/apikey))

### Installation

1. **Clone or download this repository**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up your Gemini API Key:**
   
   **Option 1: Environment Variable (Recommended)**
   ```bash
   # Windows PowerShell
   $env:GEMINI_API_KEY="your-api-key-here"
   
   # Windows CMD
   set GEMINI_API_KEY=your-api-key-here
   
   # Linux/Mac
   export GEMINI_API_KEY=your-api-key-here
   ```
   
   **Option 2: Edit server.js**
   Replace `YOUR_GEMINI_API_KEY_HERE` in `server.js` with your actual API key (not recommended for production)

4. **Start the server:**
   ```bash
   npm start
   ```
   
   For development with auto-reload:
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to `http://localhost:3000`

## Project Structure

```
.
├── index.html          # Frontend HTML
├── style.css           # Frontend styles
├── app.js              # Frontend JavaScript
├── server.js           # Backend Express server
├── package.json        # Node.js dependencies
├── README.md          # This file
└── uploads/           # Processed images storage (created automatically)
```

## How It Works

1. **Frontend (HTML/CSS/JS)**: Provides the user interface for uploading images and entering commands
2. **Backend (Node.js/Express)**: Handles API requests and image processing
3. **Gemini AI**: Understands natural language commands and provides processing instructions
4. **Sharp Library**: Performs actual image manipulation based on AI instructions

## API Endpoints

- `POST /api/edit-image`: Process image with natural language command
  - Body: FormData with `image` (file) and `command` (string)
  - Returns: JSON with `editedImageUrl` (base64 data URL)

- `GET /api/health`: Health check endpoint

## Technologies Used

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **AI**: Google Gemini AI
- **Image Processing**: Sharp
- **File Upload**: Multer

## Limitations

- Background removal is simplified (true background removal requires specialized models)
- Color changes are applied globally (precise object-specific changes require object detection)
- Adding elements like mountains requires image composition which is simplified in this implementation
- Maximum file size: 10MB

## Future Enhancements

- Integration with specialized background removal APIs
- Object detection for precise color changes
- Image composition for adding elements
- Support for more image formats
- Batch processing
- History of edits

## License

MIT

## Notes

- Make sure to keep your Gemini API key secure and never commit it to version control
- The application processes images in memory for faster performance
- Processed images are temporarily stored in the `uploads/` directory
