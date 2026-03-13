// DeepSeek API configuration
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || "";
const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions";

// GrsAI API configuration for image generation
const GRS_AI_API_KEY = process.env.GRS_AI_API_KEY || "";
const GRS_AI_BASE_URL = "https://grsai.dakka.com.cn";
const GRS_AI_IMAGE_API_URL = `${GRS_AI_BASE_URL}/v1/draw/completions`;

// 火山引擎 API configuration for video generation
const VOLCENGINE_API_KEY = process.env.VOLCENGINE_API_KEY || "";
const VOLCENGINE_API_URL = "https://ark.cn-beijing.volces.com/api/v3/contents/generations/tasks";
const VOLCENGINE_STATUS_URL = "https://ark.cn-beijing.volces.com/api/v3/contents/generations/tasks";

// Check if API keys are set
const checkApiKeys = () => {
  if (!GRS_AI_API_KEY) {
    throw new Error("GRS_AI_API_KEY is not set");
  }
  if (!DEEPSEEK_API_KEY) {
    throw new Error("DEEPSEEK_API_KEY is not set");
  }
  if (!VOLCENGINE_API_KEY) {
    throw new Error("VOLCENGINE_API_KEY is not set");
  }
};

export interface DreamAnalysis {
  scene: string;
  characters: string[];
  actions: string[];
  emotion: string;
  styleTags: string[];
}

export interface DreamScript {
  shots: {
    time: string;
    description: string;
    visualPrompt: string;
    narration?: string;
  }[];
}

export interface WorldBuilding {
  coreRules: string;
  mapDescription: string;
  races: { name: string; description: string }[];
  culture: string;
}

export const analyzeDream = async (text: string): Promise<DreamAnalysis> => {
  checkApiKeys();
  const requestBody = {
    model: "deepseek-chat",
    messages: [
      {
        role: "system",
        content: "You are a dream analyzer. Analyze the dream description and extract key elements for visualization. Return a JSON object with the following structure: {scene: string, characters: string[], actions: string[], emotion: string, styleTags: string[]}"
      },
      {
        role: "user",
        content: `Analyze this dream description and extract key elements for visualization: "${text}"`
      }
    ],
    stream: false,
    response_format: { type: "json_object" }
  };

  const response = await fetch(DEEPSEEK_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${DEEPSEEK_API_KEY}`
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek API error: ${response.status} ${response.statusText} - ${errorText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  
  if (!content) {
    throw new Error("DeepSeek API returned empty content");
  }
  
  try {
    return JSON.parse(content);
  } catch (parseError) {
    console.error("Failed to parse DeepSeek response:", content);
    throw new Error("Failed to parse DeepSeek API response");
  }
};

export const generateScript = async (analysis: DreamAnalysis): Promise<DreamScript> => {
  checkApiKeys();
  const requestBody = {
    model: "deepseek-chat",
    messages: [
      {
        role: "system",
        content: "You are a scriptwriter. Based on the dream analysis, create a 30-second short film script with 4-6 shots. Focus on \"Dreamcore\" aesthetic (surreal, nostalgic, liminal spaces). Return a JSON object with the following structure: {shots: [{time: string, description: string, visualPrompt: string, narration?: string}]}"
      },
      {
        role: "user",
        content: `Based on this dream analysis, create a 30-second short film script with 4-6 shots. Focus on "Dreamcore" aesthetic (surreal, nostalgic, liminal spaces). Analysis: ${JSON.stringify(analysis)}`
      }
    ],
    stream: false,
    response_format: { type: "json_object" }
  };

  const response = await fetch(DEEPSEEK_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${DEEPSEEK_API_KEY}`
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek API error: ${response.status} ${response.statusText} - ${errorText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  
  if (!content) {
    throw new Error("DeepSeek API returned empty content");
  }
  
  try {
    return JSON.parse(content);
  } catch (parseError) {
    console.error("Failed to parse DeepSeek response:", content);
    throw new Error("Failed to parse DeepSeek API response");
  }
};

export const generateStoryboardImage = async (prompt: string): Promise<string> => {
  checkApiKeys();
  const requestBody = {
    model: "gpt-image-1.5",
    prompt: `Dreamcore aesthetic, surreal, liminal space, soft focus, low saturation, nostalgic, eerie but calm: ${prompt}`,
    size: "16:9",
    variants: 1
  };

  console.log('GrsAI Image API request:', JSON.stringify(requestBody, null, 2));

  const response = await fetch(GRS_AI_IMAGE_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${GRS_AI_API_KEY}`
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`GrsAI Image API error: ${response.status} ${response.statusText} - ${errorText}`);
  }

  // Handle streaming response (SSE)
  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error('Failed to get response reader');
  }

  const decoder = new TextDecoder();
  let imageUrl = '';
  let buffer = '';

  console.log('Reading streaming response...');

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6);
        try {
          const parsed = JSON.parse(data);
          console.log('SSE data:', JSON.stringify(parsed, null, 2));
          
          if (parsed.progress === 100 && parsed.status === 'succeeded') {
            imageUrl = parsed.url || parsed.data?.[0]?.url || parsed.data?.[0]?.b64_json;
            if (imageUrl) {
              console.log('Image generation completed:', imageUrl);
              return imageUrl;
            }
          }
        } catch (e) {
          console.warn('Failed to parse SSE data:', data);
        }
      }
    }
  }

  if (!imageUrl) {
    throw new Error('GrsAI Image API returned no image URL');
  }
  
  return imageUrl;
};

// 火山引擎 API: 查询任务状态
const queryVolcengineTaskStatus = async (taskId: string): Promise<string> => {
  const headers = {
    "Authorization": `Bearer ${VOLCENGINE_API_KEY}`,
    "Content-Type": "application/json"
  };

  let attempts = 0;
  const maxAttempts = 60; // 最多轮询60次
  const delay = 3000; // 每次轮询间隔3秒

  while (attempts < maxAttempts) {
    const statusUrl = `${VOLCENGINE_STATUS_URL}/${taskId}`;
    
    try {
      console.log(`Querying task status: ${statusUrl}`);
      const statusResponse = await fetch(statusUrl, {
        method: "GET",
        headers
      });
      
      if (!statusResponse.ok) {
        const errorText = await statusResponse.text();
        console.error('Status API error response:', errorText);
        throw new Error(`Volcengine status API error: ${statusResponse.status} ${statusResponse.statusText} - ${errorText}`);
      }

      const data = await statusResponse.json();
      console.log('Volcengine task status:', JSON.stringify(data, null, 2));

      if (data.status === 'succeeded') {
        console.log('Task succeeded! Checking for video URL...');
        // 检查多种可能的视频 URL 字段位置
        if (data.content && data.content.video_url) {
          console.log('Found video_url in content:', data.content.video_url);
          return data.content.video_url;
        }
        if (data.output && data.output.video_url) {
          console.log('Found video_url in output:', data.output.video_url);
          return data.output.video_url;
        }
        if (data.content && data.content.file_url) {
          console.log('Found file_url in content:', data.content.file_url);
          return data.content.file_url;
        }
        console.warn('Task succeeded but no video URL found. Full response:', data);
      } else if (data.status === 'failed') {
        const errorMsg = data.error?.message || data.message || 'Unknown error';
        throw new Error(`Volcengine video generation failed: ${errorMsg}`);
      } else if (data.status === 'expired') {
        throw new Error('Volcengine video generation expired');
      }
    } catch (error) {
      console.warn('Error querying task status:', error.message);
    }

    attempts++;
    console.log(`Attempt ${attempts}/${maxAttempts} - waiting for video generation...`);
    await new Promise(resolve => setTimeout(resolve, delay));
  }

  throw new Error('Volcengine video generation timeout');
};

export const generateDreamVideo = async (prompt: string, startImageUrl: string) => {
  checkApiKeys();
  
  const requestBody = {
    model: "doubao-seedance-1-5-pro-251215",
    content: [
      {
        type: "text",
        text: `12秒，超电影化、超写实的第一人称视角（POV）。疯狂飞行，单一连续镜头，倾斜镜头。极端鱼眼镜头呈现弯曲线条、夸张比例、强烈边缘畸变、微妙暗角与色差。
视频以瞬速爆发开场，视角如火箭般穿梭户外环境，风声呼啸，世界因鱼眼畸变严重扭曲。未减速，侧向冲出敞开的窗户，地平线仍严重倾斜。室内景物在昆虫尺度下显得巨大而压抑。
镜头疾速掠过边缘、灯线与桌角，极端视差与强烈运动模糊营造出反复擦肩而过的碰撞感。镜头骤然转向另一场景，贴近环境、植物、草坪、花朵、金属反光面及环境边缘掠过，每个物体都与镜头擦身而过。
温暖的金色室内光线充满房间，深邃阴影吞噬角落，混乱飞行中紧张感持续攀升。再度加速，在狭窄的缝隙间穿梭。短暂掠过破碎的物体，注视一些该主题环境下的破碎物体——但镜头未作停留，瞬间疾驰而过。
飞行愈发迅疾而混乱，冲出房间直奔另一扇敞开的窗户，户外光线骤然淹没镜头。镜头飞回室外，随着镜头冲向明亮的日光，环境再度开阔。视频在飞行中途结束，画面定格于持续加速的瞬间。 ${prompt}`
      },
      {
        type: "image_url",
        image_url: {
          url: startImageUrl
        },
        role: "first_frame"
      }
    ],
    duration: 12, // 生成12秒视频
    resolution: "720p", // 支持的分辨率
    ratio: "16:9", // 宽高比
    camera_fixed: false,
    watermark: false
  };

  console.log('Volcengine Video API request:', JSON.stringify(requestBody, null, 2));

  const response = await fetch(VOLCENGINE_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${VOLCENGINE_API_KEY}`
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Volcengine Video API error: ${response.status} ${response.statusText} - ${errorText}`);
  }

  const data = await response.json();
  console.log('Volcengine Video API response:', data);

  if (!data.id) {
    throw new Error('Volcengine Video API returned no task ID');
  }

  // 轮询任务状态
  const videoUrl = await queryVolcengineTaskStatus(data.id);
  console.log('Video generation completed:', videoUrl);
  
  return { url: videoUrl };
};

export const pollVideoOperation = async (operation: any) => {
  console.log("pollVideoOperation input:", operation);
  
  if (!operation) {
    throw new Error("Video operation is null or undefined");
  }
  
  // Since we're now using MiniMax API which returns the final URL directly
  // We can simply return the URL from the operation object
  if (operation.url) {
    return operation.url;
  }
  
  // Log the full operation for debugging
  console.error("Invalid video operation response:", JSON.stringify(operation, null, 2));
  throw new Error("Invalid video operation response. Please check the API documentation.");
};

export const generateWorld = async (inspiration: string): Promise<WorldBuilding> => {
  checkApiKeys();
  const requestBody = {
    model: "deepseek-chat",
    messages: [
      {
        role: "system",
        content: "You are a world builder. Create a comprehensive original world building based on the given inspiration. Return a JSON object with the following structure: {coreRules: string, mapDescription: string, races: [{name: string, description: string}], culture: string}"
      },
      {
        role: "user",
        content: `Create a comprehensive original world building based on this inspiration: "${inspiration}"`
      }
    ],
    stream: false,
    response_format: { type: "json_object" }
  };

  const response = await fetch(DEEPSEEK_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${DEEPSEEK_API_KEY}`
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek API error: ${response.status} ${response.statusText} - ${errorText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  
  if (!content) {
    throw new Error("DeepSeek API returned empty content");
  }
  
  try {
    return JSON.parse(content);
  } catch (parseError) {
    console.error("Failed to parse DeepSeek response:", content);
    throw new Error("Failed to parse DeepSeek API response");
  }
};

