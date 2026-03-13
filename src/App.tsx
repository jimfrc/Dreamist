import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  Send, 
  Loader2, 
  Image as ImageIcon, 
  Film, 
  Globe, 
  ChevronRight, 
  Download, 
  Share2,
  Moon,
  Compass,
  ArrowLeft
} from "lucide-react";
import { 
  analyzeDream, 
  generateScript, 
  generateStoryboardImage, 
  generateDreamVideo, 
  pollVideoOperation,
  generateWorld,
  DreamAnalysis,
  DreamScript,
  WorldBuilding
} from "./services/ai";

type AppState = "IDLE" | "ANALYZING" | "SCRIPTING" | "STORYBOARDING" | "VIDEO_GENERATING" | "COMPLETED" | "WORLD_BUILDING";

export default function App() {
  const [state, setState] = useState<AppState>("IDLE");
  const [input, setInput] = useState("");
  const [analysis, setAnalysis] = useState<DreamAnalysis | null>(null);
  const [script, setScript] = useState<DreamScript | null>(null);
  const [storyboard, setStoryboard] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoUrls, setVideoUrls] = useState<string[]>([]);
  const [world, setWorld] = useState<WorldBuilding | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [currentStep, setCurrentStep] = useState<string>("");

  useEffect(() => {
    const checkApiKey = async () => {
      if (window.aistudio && window.aistudio.hasSelectedApiKey) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(hasKey);
      }
    };
    checkApiKey();
  }, []);

  const handleOpenKeyDialog = async () => {
    if (window.aistudio && window.aistudio.openSelectKey) {
      await window.aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  const handleStartDream = async () => {
    if (!input.trim()) return;
    // Check if API keys are set in environment variables
    const grsApiKey = process.env.GRS_AI_API_KEY || "";
          const deepseekApiKey = process.env.DEEPSEEK_API_KEY || "";
          const volcengineApiKey = process.env.VOLCENGINE_API_KEY || "";
          
          if (!grsApiKey || !deepseekApiKey || !volcengineApiKey) {
            setError("生成视频需要配置付费 API Key。");
            await handleOpenKeyDialog();
            return;
          }
    setError(null);
    setProgress(0);
    setCurrentStep("解析梦境");
    setState("ANALYZING");
    try {
      setProgress(10);
      const res = await analyzeDream(input);
      setAnalysis(res);
      setProgress(25);
      setCurrentStep("编写剧本");
      setState("SCRIPTING");
      
      const scriptRes = await generateScript(res);
      setScript(scriptRes);
      setProgress(40);
      setCurrentStep("绘制分镜");
      setState("STORYBOARDING");

      const images: string[] = [];
      // Generate only 1 storyboard image
      if (scriptRes.shots.length > 0) {
        setProgress(50);
        setCurrentStep("绘制分镜");
        const img = await generateStoryboardImage(scriptRes.shots[0].visualPrompt);
        images.push(img);
        setStoryboard([...images]);
      }

      setProgress(70);
      setCurrentStep("生成视频");
      setState("VIDEO_GENERATING");
      
      // Generate 15-second video from the single storyboard image
      if (images.length > 0) {
        setProgress(85);
        setCurrentStep("生成视频");
        console.log('Calling generateDreamVideo with:', {
          prompt: scriptRes.shots[0].visualPrompt,
          startImageUrl: images[0]
        });
        const clipRes = await generateDreamVideo(scriptRes.shots[0].visualPrompt, images[0]);
        console.log('generateDreamVideo returned:', clipRes);
        setVideoUrl(clipRes.url);
        console.log('Video URL set to:', clipRes.url);
      }
      
      setProgress(100);
      setState("COMPLETED");
    } catch (err: any) {
      console.error(err);
      setError("入梦失败，梦境过于深邃，请稍后再试。");
      setState("IDLE");
    }
  };

  const handleWorldBuilding = async () => {
    if (!input.trim()) return;
    setError(null);
    setProgress(0);
    setCurrentStep("构建世界观");
    setState("WORLD_BUILDING");
    try {
      setProgress(30);
      setCurrentStep("设计核心规则");
      const res = await generateWorld(input);
      setProgress(100);
      setWorld(res);
    } catch (err) {
      setError("世界构建失败。");
      setState("IDLE");
    }
  };

  const reset = () => {
    setState("IDLE");
    setInput("");
    setAnalysis(null);
    setScript(null);
    setStoryboard([]);
    setVideoUrl(null);
    setVideoUrls([]);
    setWorld(null);
    setProgress(0);
    setCurrentStep("");
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center p-6">
      <div className="atmosphere-bg" />
      
      {/* Header */}
      <header className="fixed top-0 left-0 w-full p-8 flex justify-between items-center z-50">
        <div className="flex items-center gap-3 cursor-pointer" onClick={reset}>
          <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center border border-orange-500/30">
            <Moon className="w-5 h-5 text-orange-500" />
          </div>
          <h1 className="text-xl font-light tracking-[0.2em] uppercase glow-text">梦镜家 AI</h1>
        </div>
        
        <nav className="flex gap-8 text-sm font-medium tracking-widest uppercase opacity-60">
          <button className="hover:opacity-100 transition-opacity">我的梦境</button>
          <button className="hover:opacity-100 transition-opacity">探索世界</button>
        </nav>
      </header>

      <main className="w-full max-w-4xl z-10">
        <AnimatePresence mode="wait">
          {state === "IDLE" && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="text-center space-y-12"
            >
              <div className="space-y-4">
                <h2 className="text-6xl md:text-8xl font-serif italic font-light leading-tight">
                  一句话入梦
                </h2>
                <p className="text-white/40 tracking-[0.3em] uppercase text-sm">
                  AI 为你拍一部专属梦核短片
                </p>
              </div>

              <div className="relative max-w-2xl mx-auto group">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="描述你的梦境或灵感..."
                  className="dream-input w-full pr-12"
                  onKeyDown={(e) => e.key === "Enter" && handleStartDream()}
                />
                <button 
                  onClick={handleStartDream}
                  disabled={!input.trim()}
                  className="absolute right-0 bottom-4 p-2 text-white/40 hover:text-orange-500 transition-colors disabled:opacity-0"
                >
                  <Send className="w-6 h-6" />
                </button>
              </div>

              <div className="flex flex-wrap justify-center gap-4 pt-8">
                {["在大草原上的梦", "废弃的游乐园", "永无止境的走廊", "漂浮的岛屿"].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setInput(tag)}
                    className="px-4 py-2 rounded-full border border-white/10 text-xs tracking-widest uppercase hover:bg-white/5 transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>

              <button 
                onClick={handleWorldBuilding}
                className="flex items-center gap-2 mx-auto text-white/40 hover:text-white transition-colors text-sm uppercase tracking-widest pt-12"
              >
                <Globe className="w-4 h-4" />
                从灵感构建完整世界观
              </button>
            </motion.div>
          )}

          {(state === "ANALYZING" || state === "SCRIPTING" || state === "STORYBOARDING" || state === "VIDEO_GENERATING" || state === "WORLD_BUILDING") && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="glass-card p-12 text-center space-y-8 max-w-2xl mx-auto"
            >
              <div className="relative w-24 h-24 mx-auto">
                <div className="absolute inset-0 rounded-full border-2 border-orange-500/20 animate-ping" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
                </div>
              </div>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <h3 className="text-2xl font-light tracking-widest uppercase">
                    {state === "ANALYZING" && "正在解析梦境..."}
                    {state === "SCRIPTING" && "正在编写剧本..."}
                    {state === "STORYBOARDING" && "正在绘制分镜..."}
                    {state === "VIDEO_GENERATING" && "正在合成梦核短片..."}
                    {state === "WORLD_BUILDING" && "正在构建世界观..."}
                  </h3>
                  <p className="text-white/40 text-sm italic">
                    {currentStep}
                  </p>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-white/10 rounded-full h-2.5">
                  <motion.div 
                    className="bg-gradient-to-r from-orange-500 to-pink-500 h-2.5 rounded-full"
                    initial={{ width: "0%" }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <p className="text-white/60 text-xs uppercase tracking-wider">
                  {progress}% 完成
                </p>

                {analysis && (
                  <div className="flex flex-wrap justify-center gap-2 pt-4">
                    {analysis.styleTags.map(tag => (
                      <span key={tag} className="px-3 py-1 rounded-full bg-white/5 text-[10px] uppercase tracking-tighter border border-white/10">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {storyboard.length > 0 && (
                  <div className="grid grid-cols-3 gap-4 pt-8">
                    {storyboard.map((img, i) => (
                      <motion.img 
                        key={i}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        src={img} 
                        className="w-full aspect-video object-cover rounded-lg border border-white/10"
                      />
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {state === "COMPLETED" && (
            <motion.div
              key="completed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <button onClick={reset} className="flex items-center gap-2 text-white/40 hover:text-white transition-colors uppercase tracking-widest text-xs">
                  <ArrowLeft className="w-4 h-4" /> 返回
                </button>
                <div className="flex gap-4">
                  <button className="p-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                    <Download className="w-5 h-5" />
                  </button>
                  <button className="p-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="glass-card overflow-hidden">
                <div className="aspect-video bg-black relative group">
                  {videoUrls.length > 0 ? (
                    <div className="w-full h-full flex flex-col">
                      {videoUrls.map((url, index) => (
                        <div key={index} className="flex-1 relative">
                          <video 
                            src={url} 
                            controls 
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              console.error(`Video ${index + 1} error:`, e);
                              console.error(`Video ${index + 1} URL:`, url);
                            }}
                            onLoadStart={() => console.log(`Video ${index + 1} started loading:`, url)}
                            onLoadedData={() => console.log(`Video ${index + 1} data loaded`)}
                          />
                          <div className="absolute top-2 left-2 text-xs text-white/70 font-mono bg-black/50 px-2 py-1 rounded">
                            片段 {index + 1}/3
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : videoUrl ? (
                    <>
                      <video 
                        src={videoUrl} 
                        controls 
                        autoPlay 
                        loop 
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          console.error('Video error:', e);
                          console.error('Video URL:', videoUrl);
                        }}
                        onLoadStart={() => console.log('Video started loading:', videoUrl)}
                        onLoadedData={() => console.log('Video data loaded')}
                      />
                      <div className="absolute bottom-2 left-2 text-xs text-white/50 font-mono">
                        URL: {videoUrl.substring(0, 50)}...
                      </div>
                    </>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-white/20 italic">
                      视频加载中...
                    </div>
                  )}
                </div>
                
                <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="md:col-span-2 space-y-6">
                    <div className="space-y-2">
                      <h4 className="text-xs uppercase tracking-[0.2em] text-orange-500 font-bold">梦境剧本</h4>
                      <div className="space-y-4">
                        {script?.shots.map((shot, i) => (
                          <div key={i} className="flex gap-4 items-start group">
                            <span className="text-[10px] font-mono opacity-30 pt-1">{shot.time}</span>
                            <p className="text-sm leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity">
                              {shot.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h4 className="text-xs uppercase tracking-[0.2em] text-orange-500 font-bold">梦境解析</h4>
                      <div className="space-y-4">
                        <div>
                          <p className="text-[10px] uppercase text-white/30 mb-1">主场景</p>
                          <p className="text-sm">{analysis?.scene}</p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase text-white/30 mb-1">情绪基调</p>
                          <p className="text-sm">{analysis?.emotion}</p>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-2">
                          {analysis?.styleTags.map(tag => (
                            <span key={tag} className="px-2 py-1 rounded bg-white/5 text-[9px] uppercase border border-white/10">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {state === "WORLD_BUILDING" && world && (
            <motion.div
              key="world"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <button onClick={reset} className="flex items-center gap-2 text-white/40 hover:text-white transition-colors uppercase tracking-widest text-xs">
                  <ArrowLeft className="w-4 h-4" /> 返回
                </button>
                <h2 className="text-2xl font-serif italic glow-text">世界观构建</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass-card p-8 space-y-4">
                  <h4 className="text-xs uppercase tracking-[0.2em] text-orange-500 font-bold flex items-center gap-2">
                    <Compass className="w-4 h-4" /> 核心规则
                  </h4>
                  <p className="text-sm leading-relaxed opacity-80">{world.coreRules}</p>
                </div>

                <div className="glass-card p-8 space-y-4">
                  <h4 className="text-xs uppercase tracking-[0.2em] text-orange-500 font-bold flex items-center gap-2">
                    <Globe className="w-4 h-4" /> 地理概貌
                  </h4>
                  <p className="text-sm leading-relaxed opacity-80">{world.mapDescription}</p>
                </div>

                <div className="glass-card p-8 space-y-4 md:col-span-2">
                  <h4 className="text-xs uppercase tracking-[0.2em] text-orange-500 font-bold">种族与文明</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {world.races.map((race, i) => (
                      <div key={i} className="space-y-1">
                        <p className="font-medium text-white/90">{race.name}</p>
                        <p className="text-xs text-white/50 leading-relaxed">{race.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-card p-8 space-y-4 md:col-span-2">
                  <h4 className="text-xs uppercase tracking-[0.2em] text-orange-500 font-bold">文化与信仰</h4>
                  <p className="text-sm leading-relaxed opacity-80">{world.culture}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-red-400 text-xs text-center mt-8 uppercase tracking-widest"
          >
            {error}
          </motion.p>
        )}
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 w-full p-8 flex justify-between items-center text-[10px] uppercase tracking-[0.3em] text-white/20 z-50">
        <div>DREAM MIRROR AI // VER 1.0</div>
        <div className="flex gap-8">
          <a href="#" className="hover:text-white transition-colors">隐私政策</a>
          <a href="#" className="hover:text-white transition-colors">使用条款</a>
        </div>
      </footer>
    </div>
  );
}

