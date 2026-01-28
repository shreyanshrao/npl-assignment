# Quick Setup Guide

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Get Your Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key

## Step 3: Set Your API Key

### Windows PowerShell:
```powershell
$env:GEMINI_API_KEY="your-api-key-here"
```

### Windows CMD:
```cmd
set GEMINI_API_KEY=your-api-key-here
```

### Linux/Mac:
```bash
export GEMINI_API_KEY=your-api-key-here
```

## Step 4: Start the Server

```bash
npm start
```

## Step 5: Open in Browser

Navigate to: `http://localhost:3000`

## Troubleshooting

- **"API key not set"**: Make sure you've set the GEMINI_API_KEY environment variable
- **Port already in use**: Change the PORT in server.js or set PORT environment variable
- **Module not found**: Run `npm install` again
- **Image upload fails**: Check that the image is under 10MB and is a valid image format

## Testing the Application

1. Upload an image by clicking the upload area or dragging and dropping
2. Enter a command like "Make image brighter" or "Apply vintage filter"
3. Click "Edit Image" and wait for processing
4. Download your edited image
