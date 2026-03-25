import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  PlayIcon, 
  ImageIcon, 
  AudioLines, 
  VideoIcon, 
  FileTextIcon, 
  Loader2 
} from "lucide-react"

interface VideoType {
  id: string;
  name: string;
  description: string;
}

interface Scene {
  id: number;
  description: string;
  imagePrompt: string;
  duration: number;
  text: string;
  audioPrompt: string;
  imageUrl?: string;
  audioUrl?: string;
}

export function App() {
  const [videoTypes, setVideoTypes] = useState<VideoType[]>([]);
  const [selectedVideoType, setSelectedVideoType] = useState<string>('');
  const [prompt, setPrompt] = useState<string>('');
  const [storyboard, setStoryboard] = useState<Scene[]>([]);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<string>('create');

  // Fetch available video types
  useEffect(() => {
    const fetchVideoTypes = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/video-types');
        const data = await response.json();
        setVideoTypes(data);
      } catch (error) {
        console.error('Error fetching video types:', error);
      }
    };

    fetchVideoTypes();
  }, []);

  const handleGenerateStoryboard = async () => {
    if (!selectedVideoType || !prompt) {
      alert('Please select a video type and enter a prompt');
      return;
    }

    setIsLoading(true);
    setProgress(30);

    try {
      const response = await fetch('http://localhost:5000/api/generate-storyboard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          videoType: selectedVideoType,
          prompt: prompt
        })
      });

      const data = await response.json();

      if (data.success) {
        setStoryboard(data.storyboard);
        setProgress(100);
      } else {
        alert('Error generating storyboard: ' + data.error);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error generating storyboard');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!selectedVideoType || !prompt) {
      alert('Please select a video type and enter a prompt');
      return;
    }

    setIsLoading(true);
    setProgress(0);

    try {
      // Simulate progress
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(interval);
            return prev;
          }
          return prev + 10;
        });
      }, 500);

      const response = await fetch('http://localhost:5000/api/generate-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          videoType: selectedVideoType,
          prompt: prompt
        })
      });

      clearInterval(interval);
      setProgress(100);

      const data = await response.json();

      if (data.success) {
        setStoryboard(data.storyboard);
        setVideoUrl(data.videoUrl);
        setActiveTab('preview');
      } else {
        alert('Error generating video: ' + data.error);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error generating video');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            AI Video Generator
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Create stunning videos from text prompts. Select a video type, describe your vision, 
            and our AI will generate a complete storyboard and video for you.
          </p>
        </header>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="create">Create</TabsTrigger>
            <TabsTrigger value="storyboard">Storyboard</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
          </TabsList>

          <TabsContent value="create" className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Create Your Video</CardTitle>
                <CardDescription>
                  Select a video type and describe what you want to create
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="videoType">Video Type</Label>
                    <Select value={selectedVideoType} onValueChange={setSelectedVideoType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a video type" />
                      </SelectTrigger>
                      <SelectContent>
                        {videoTypes.map((type) => (
                          <SelectItem key={type.id} value={type.id}>
                            {type.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-gray-500">
                      {videoTypes.find(t => t.id === selectedVideoType)?.description || 'Choose a video type to get started'}
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="prompt">Video Prompt</Label>
                    <Textarea
                      id="prompt"
                      placeholder="Describe what you want in your video..."
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      rows={3}
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Button 
                    onClick={handleGenerateStoryboard} 
                    disabled={isLoading || !selectedVideoType || !prompt}
                    className="flex-1"
                  >
                    <FileTextIcon className="mr-2 h-4 w-4" />
                    Generate Storyboard
                  </Button>
                  
                  <Button 
                    onClick={handleGenerateVideo} 
                    disabled={isLoading || !selectedVideoType || !prompt}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <VideoIcon className="mr-2 h-4 w-4" />
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      'Generate Video'
                    )}
                  </Button>
                </div>

                {isLoading && (
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Progress</span>
                      <span className="text-sm font-medium">{progress}%</span>
                    </div>
                    <Progress value={progress} className="w-full" />
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="storyboard" className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Generated Storyboard</CardTitle>
                <CardDescription>
                  Your video storyboard with scene descriptions and prompts
                </CardDescription>
              </CardHeader>
              <CardContent>
                {storyboard.length > 0 ? (
                  <div className="space-y-6">
                    {storyboard.map((scene) => (
                      <Card key={scene.id} className="overflow-hidden">
                        <div className="flex flex-col md:flex-row">
                          <div className="md:w-1/3 p-4 bg-gray-100 flex items-center justify-center">
                            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-48 flex items-center justify-center text-gray-500">
                              <ImageIcon className="h-12 w-12" />
                              <span className="sr-only">Scene Image</span>
                            </div>
                          </div>
                          <div className="md:w-2/3 p-4">
                            <h3 className="font-semibold text-lg mb-2">Scene {scene.id}</h3>
                            <p className="text-gray-700 mb-3">{scene.description}</p>
                            
                            <div className="space-y-2 text-sm">
                              <div>
                                <span className="font-medium">Image Prompt:</span> {scene.imagePrompt}
                              </div>
                              <div>
                                <span className="font-medium">Duration:</span> {scene.duration}s
                              </div>
                              <div>
                                <span className="font-medium">Text:</span> {scene.text}
                              </div>
                              <div>
                                <span className="font-medium">Audio Prompt:</span> {scene.audioPrompt}
                              </div>
                            </div>
                            
                            <div className="flex gap-2 mt-4">
                              <Button size="sm" variant="outline">
                                <ImageIcon className="h-4 w-4 mr-1" />
                                Generate Image
                              </Button>
                              <Button size="sm" variant="outline">
                                <AudioLines className="h-4 w-4 mr-1" />
                                Generate Audio
                              </Button>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <FileTextIcon className="h-12 w-12 mx-auto mb-4" />
                    <p>No storyboard generated yet. Create a video first.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="preview" className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Video Preview</CardTitle>
                <CardDescription>
                  Your generated video and storyboard
                </CardDescription>
              </CardHeader>
              <CardContent>
                {videoUrl ? (
                  <div className="space-y-6">
                    <div className="aspect-video bg-black rounded-lg overflow-hidden flex items-center justify-center">
                      <VideoIcon className="h-16 w-16 text-white" />
                      <span className="sr-only">Video Player</span>
                      <p className="absolute text-white text-lg">Video Preview</p>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button>
                        <PlayIcon className="h-4 w-4 mr-2" />
                        Play Video
                      </Button>
                      <Button variant="outline">
                        Download Video
                      </Button>
                    </div>
                    
                    <div className="mt-8">
                      <h3 className="text-xl font-semibold mb-4">Storyboard</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {storyboard.map((scene) => (
                          <Card key={scene.id} className="overflow-hidden">
                            <div className="p-4 bg-gray-100 flex items-center justify-center h-32">
                              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-full flex items-center justify-center text-gray-500">
                                <ImageIcon className="h-8 w-8" />
                              </div>
                            </div>
                            <CardContent className="p-4">
                              <h4 className="font-medium">Scene {scene.id}</h4>
                              <p className="text-sm text-gray-600 mt-1 truncate">{scene.description}</p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <VideoIcon className="h-12 w-12 mx-auto mb-4" />
                    <p>No video generated yet. Create a video first.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}