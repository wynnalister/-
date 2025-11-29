import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

// For AI services
import { GoogleGenerativeAI } from '@google/generative-ai';
import OpenAI from 'openai';

// Get the current directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/api/uploads', express.static('uploads'));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Initialize AI clients
let geminiClient = null;
let openaiClient = null;

if (process.env.GEMINI_API_KEY) {
  geminiClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

if (process.env.OPENAI_API_KEY) {
  openaiClient = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
}

// Video types and their descriptions
const VIDEO_TYPES = {
  STORY: {
    id: 'story',
    name: 'Story',
    description: 'Narrative with characters and plot development'
  },
  EDUCATIONAL: {
    id: 'educational',
    name: 'Educational',
    description: 'Educational content with clear explanations'
  },
  ADVERTISEMENT: {
    id: 'advertisement',
    name: 'Advertisement',
    description: 'Marketing content to promote products/services'
  },
  MOTIVATIONAL: {
    id: 'motivational',
    name: 'Motivational',
    description: 'Inspirational content with uplifting messages'
  },
  TUTORIAL: {
    id: 'tutorial',
    name: 'Tutorial',
    description: 'Step-by-step instructional content'
  }
};

// Function to generate storyboards based on video type and prompt
async function generateStoryboard(videoType, prompt) {
  const videoTypeInfo = VIDEO_TYPES[videoType.toUpperCase()];
  if (!videoTypeInfo) {
    throw new Error('Invalid video type');
  }

  // Default storyboard for demo purposes
  // In a real implementation, this would call an AI service
  const defaultScenes = [
    {
      id: 1,
      description: `Opening scene for ${videoTypeInfo.name} video: ${prompt}`,
      imagePrompt: `Cinematic shot representing: ${prompt}. High quality, detailed`,
      duration: 3, // in seconds
      text: `Welcome to our ${videoTypeInfo.name.toLowerCase()} video about ${prompt}`,
      audioPrompt: `A warm introduction about ${prompt}`
    },
    {
      id: 2,
      description: `Main content scene for ${videoTypeInfo.name} video`,
      imagePrompt: `Detailed scene showing the main concept of ${prompt}. Professional, engaging`,
      duration: 5,
      text: `Let's explore the main aspects of ${prompt}`,
      audioPrompt: `Explaining the key points about ${prompt}`
    },
    {
      id: 3,
      description: `Closing scene for ${videoTypeInfo.name} video`,
      imagePrompt: `Concluding scene for ${prompt}. Satisfying ending, high quality`,
      duration: 3,
      text: `Thank you for watching our ${videoTypeInfo.name.toLowerCase()} video about ${prompt}`,
      audioPrompt: `A friendly conclusion about ${prompt}`
    }
  ];

  // In a real implementation, we would use AI to generate the storyboard
  // based on the video type and prompt
  return defaultScenes;
}

// Function to generate image from prompt using AI
async function generateImageFromPrompt(prompt) {
  // Placeholder implementation
  // In a real implementation, this would call an image generation API
  console.log(`Generating image for prompt: ${prompt}`);
  
  // Return a placeholder image path for demo purposes
  return {
    imageUrl: `/api/uploads/placeholder_image_${Date.now()}.jpg`,
    imagePath: path.join(uploadsDir, `placeholder_image_${Date.now()}.jpg`)
  };
}

// Function to generate audio from text using TTS
async function generateAudioFromText(text) {
  // Placeholder implementation
  // In a real implementation, this would call a TTS service
  console.log(`Generating audio for text: ${text}`);
  
  // Return a placeholder audio path for demo purposes
  return {
    audioUrl: `/api/uploads/placeholder_audio_${Date.now()}.mp3`,
    audioPath: path.join(uploadsDir, `placeholder_audio_${Date.now()}.mp3`)
  };
}

// Function to generate video from images and audio
async function generateVideoFromAssets(scenes) {
  // Placeholder implementation
  // In a real implementation, this would use ffmpeg or a video generation API
  console.log('Generating video from scenes:', scenes);
  
  // Return a placeholder video path for demo purposes
  return {
    videoUrl: `/api/uploads/placeholder_video_${Date.now()}.mp4`,
    videoPath: path.join(uploadsDir, `placeholder_video_${Date.now()}.mp4`)
  };
}

// API Routes
app.get('/api/video-types', (req, res) => {
  res.json(Object.values(VIDEO_TYPES));
});

app.post('/api/generate-storyboard', async (req, res) => {
  try {
    const { videoType, prompt } = req.body;
    
    if (!videoType || !prompt) {
      return res.status(400).json({ error: 'Video type and prompt are required' });
    }
    
    const storyboard = await generateStoryboard(videoType, prompt);
    
    res.json({
      success: true,
      storyboard
    });
  } catch (error) {
    console.error('Error generating storyboard:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/generate-video', async (req, res) => {
  try {
    const { videoType, prompt } = req.body;
    
    if (!videoType || !prompt) {
      return res.status(400).json({ error: 'Video type and prompt are required' });
    }
    
    // Generate storyboard
    const storyboard = await generateStoryboard(videoType, prompt);
    
    // Generate images for each scene
    const updatedScenes = [];
    for (const scene of storyboard) {
      const imageResult = await generateImageFromPrompt(scene.imagePrompt);
      const audioResult = await generateAudioFromText(scene.audioPrompt);
      
      updatedScenes.push({
        ...scene,
        imageUrl: imageResult.imageUrl,
        audioUrl: audioResult.audioUrl
      });
    }
    
    // Generate final video
    const videoResult = await generateVideoFromAssets(updatedScenes);
    
    res.json({
      success: true,
      storyboard: updatedScenes,
      videoUrl: videoResult.videoUrl
    });
  } catch (error) {
    console.error('Error generating video:', error);
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Uploads directory: ${uploadsDir}`);
});

export default app;