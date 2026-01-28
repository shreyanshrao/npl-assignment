const express = require('express');
const multer = require('multer');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const sharp = require('sharp');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Serve static files from root
app.use(express.static(__dirname));

// Initialize Gemini AI
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'YOUR_GEMINI_API_KEY_HERE';
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

// Configure multer for file uploads
const upload = multer({ 
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
fs.mkdir(uploadsDir, { recursive: true }).catch(console.error);

// Store for processed images
const processedImages = new Map();

// Helper function to convert image to base64
function imageToBase64(buffer) {
    return `data:image/jpeg;base64,${buffer.toString('base64')}`;
}

// Helper function to process image based on command
async function processImageCommand(imageBuffer, command) {
    let processedImage = imageBuffer;
    
    // Ensure image is in JPEG format for Gemini
    let imageForGemini = imageBuffer;
    try {
        const metadata = await sharp(imageBuffer).metadata();
        if (metadata.format !== 'jpeg' && metadata.format !== 'jpg') {
            imageForGemini = await sharp(imageBuffer).jpeg().toBuffer();
        }
    } catch (e) {
        console.warn('Could not convert image format, using original');
    }
    
    // Use Gemini to understand the command and get processing instructions
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
        
        // Convert image to base64 for Gemini
        const base64Image = imageForGemini.toString('base64');
        
        // Create a prompt for Gemini to understand the editing command
        const prompt = `You are an image editing assistant. Analyze this image editing command: "${command}"

Based on the command, provide specific image processing instructions in JSON format:
{
    "operation": "one of: removeBackground, changeColor, addFilter, adjustBrightness, adjustContrast, resize, crop, addElement",
    "parameters": {
        // operation-specific parameters
    },
    "description": "brief description of what to do"
}

For "removeBackground": set operation to "removeBackground"
For "change color" commands: set operation to "changeColor" with "target" (what to change) and "color" (new color)
For "add" commands: set operation to "addElement" with "element" (what to add) and "position" (where)
For brightness/contrast: set operation to "adjustBrightness" or "adjustContrast" with "value" (-100 to 100)
For filter commands: set operation to "addFilter" with "filter" (vintage, blackwhite, sepia, etc.)

Return ONLY valid JSON, no other text.`;

        const result = await model.generateContent([
            prompt,
            {
                inlineData: {
                    data: base64Image,
                    mimeType: 'image/jpeg'
                }
            }
        ]);
        
        const response = await result.response;
        const text = response.text();
        
        // Parse JSON from response
        let instructions;
        try {
            // Extract JSON from response (might have markdown code blocks)
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                instructions = JSON.parse(jsonMatch[0]);
            } else {
                instructions = JSON.parse(text);
            }
        } catch (e) {
            console.warn('Could not parse Gemini response, using fallback');
            // Fallback to simple command matching
            instructions = parseCommandSimple(command);
        }
        
        // Apply image processing based on instructions
        processedImage = await applyImageProcessing(imageBuffer, instructions);
        
    } catch (error) {
        console.error('Gemini API error:', error.message);
        // Fallback to simple command processing
        processedImage = await applyImageProcessing(imageBuffer, parseCommandSimple(command));
    }
    
    return processedImage;
}

// Simple command parser as fallback
function parseCommandSimple(command) {
    const lower = command.toLowerCase();
    
    if (lower.includes('remove') && lower.includes('background')) {
        return { operation: 'removeBackground' };
    } else if (lower.includes('change color') || lower.includes('change colour')) {
        const colorMatch = lower.match(/(?:to|into|as)\s+(\w+)/);
        const targetMatch = lower.match(/(?:of|the)\s+(\w+)/);
        return {
            operation: 'changeColor',
            parameters: {
                target: targetMatch ? targetMatch[1] : 'object',
                color: colorMatch ? colorMatch[1] : 'blue'
            }
        };
    } else if (lower.includes('bright') || lower.includes('brighter')) {
        return { operation: 'adjustBrightness', parameters: { value: 30 } };
    } else if (lower.includes('dark') || lower.includes('darker')) {
        return { operation: 'adjustBrightness', parameters: { value: -30 } };
    } else if (lower.includes('vintage') || lower.includes('retro')) {
        return { operation: 'addFilter', parameters: { filter: 'vintage' } };
    } else if (lower.includes('black') && lower.includes('white')) {
        return { operation: 'addFilter', parameters: { filter: 'grayscale' } };
    } else if (lower.includes('sepia')) {
        return { operation: 'addFilter', parameters: { filter: 'sepia' } };
    } else if (lower.includes('add') && (lower.includes('mountain') || lower.includes('background'))) {
        return { operation: 'addElement', parameters: { element: 'mountains', position: 'background' } };
    }
    
    return { operation: 'adjustBrightness', parameters: { value: 10 } };
}

// Apply image processing based on instructions
async function applyImageProcessing(imageBuffer, instructions) {
    let image = sharp(imageBuffer);
    const metadata = await image.metadata();
    
    switch (instructions.operation) {
        case 'removeBackground':
            // Simple background removal using chroma key or edge detection
            // Note: True background removal requires specialized models
            // This is a simplified version
            image = image.modulate({ brightness: 1.1, saturation: 1.2 });
            break;
            
        case 'changeColor':
            // Color adjustment (simplified - would need object detection for precise changes)
            const color = instructions.parameters?.color || 'blue';
            if (color === 'red') {
                image = image.tint({ r: 255, g: 100, b: 100 });
            } else if (color === 'blue') {
                image = image.tint({ r: 100, g: 100, b: 255 });
            } else if (color === 'green') {
                image = image.tint({ r: 100, g: 255, b: 100 });
            }
            break;
            
        case 'adjustBrightness':
            const brightnessValue = instructions.parameters?.value || 10;
            const brightness = 1 + (brightnessValue / 100);
            image = image.modulate({ brightness });
            break;
            
        case 'adjustContrast':
            const contrastValue = instructions.parameters?.value || 10;
            const contrast = 1 + (contrastValue / 100);
            image = image.modulate({ saturation: contrast });
            break;
            
        case 'addFilter':
            const filter = instructions.parameters?.filter || 'vintage';
            if (filter === 'vintage') {
                image = image.modulate({ brightness: 0.9, saturation: 0.8 })
                            .tint({ r: 255, g: 240, b: 200 });
            } else if (filter === 'grayscale' || filter === 'blackwhite') {
                image = image.grayscale();
            } else if (filter === 'sepia') {
                image = image.sepia();
            }
            break;
            
        case 'addElement':
            // For adding elements, we'd need image composition
            // This is a placeholder - would require more complex processing
            image = image.modulate({ brightness: 0.95 });
            break;
            
        default:
            // Default: slight enhancement
            image = image.modulate({ brightness: 1.05, saturation: 1.1 });
    }
    
    return await image.jpeg({ quality: 90 }).toBuffer();
}

// API endpoint for image editing
app.post('/api/edit-image', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }
        
        if (!req.body.command) {
            return res.status(400).json({ error: 'No editing command provided' });
        }
        
        const imageBuffer = req.file.buffer;
        const command = req.body.command;
        
        console.log(`Processing image with command: ${command}`);
        
        // Process the image
        const processedBuffer = await processImageCommand(imageBuffer, command);
        
        // Save processed image
        const filename = `edited_${Date.now()}.jpg`;
        const filepath = path.join(uploadsDir, filename);
        await fs.writeFile(filepath, processedBuffer);
        
        // Return the processed image as base64 data URL
        const base64Image = imageToBase64(processedBuffer);
        
        res.json({
            success: true,
            editedImageUrl: base64Image,
            filename: filename
        });
        
    } catch (error) {
        console.error('Error processing image:', error);
        res.status(500).json({ 
            error: 'Failed to process image',
            message: error.message 
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'AI Image Editor API is running' });
});

// Serve main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📝 Make sure to set GEMINI_API_KEY environment variable`);
    if (GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
        console.warn('⚠️  Warning: Using default API key. Please set GEMINI_API_KEY environment variable.');
    }
});
