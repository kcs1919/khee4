import React, { useState, useEffect, useRef } from 'react';
import { Volume2, ArrowRight, CheckCircle, XCircle, Sparkles, Loader2 } from 'lucide-react';
import { QUIZ_DATA } from '../constants';
import { explainThaiWord, generateThaiSpeech } from '../services/geminiService';
import { ExplanationResponse } from '../types';
import { base64ToBytes, decodePcmAudio } from '../utils/audio';

interface QuizScreenProps {
  onFinish: (score: number, wrongAnswers: number[]) => void;
}

export const QuizScreen: React.FC<QuizScreenProps> = ({ onFinish }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [score, setScore] = useState(0);
  const [wrongAnswers, setWrongAnswers] = useState<number[]>([]);
  
  // Audio State
  const [audioLoading, setAudioLoading] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  
  // AI State
  const [aiExplanation, setAiExplanation] = useState<ExplanationResponse | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [showAi, setShowAi] = useState(false);

  const currentQuestion = QUIZ_DATA[currentIndex];
  const isLastQuestion = currentIndex === QUIZ_DATA.length - 1;

  // Reset state for new question
  useEffect(() => {
    setSelectedOption(null);
    setIsConfirmed(false);
    setAiExplanation(null);
    setShowAi(false);
    setLoadingAi(false);
    setAudioLoading(false);
  }, [currentIndex]);

  const handleOptionClick = (index: number) => {
    if (isConfirmed) return;
    setSelectedOption(index);
  };

  const handleConfirm = () => {
    if (selectedOption === null) return;
    
    setIsConfirmed(true);
    const isCorrect = selectedOption === currentQuestion.correctIndex;
    
    if (isCorrect) {
      setScore(prev => prev + 1);
    } else {
      setWrongAnswers(prev => [...prev, currentIndex]);
    }
  };

  const handleNext = () => {
    if (isLastQuestion) {
      onFinish(score, wrongAnswers);
    } else {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const playAudio = async () => {
    if (audioLoading) return;
    setAudioLoading(true);

    try {
      // Initialize AudioContext if not exists
      // Do NOT force a sampleRate here. Let the browser decide (usually 44.1k or 48k).
      // Forcing it causes errors on iOS and some Android WebViews.
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      // Try Gemini TTS first
      const base64Audio = await generateThaiSpeech(currentQuestion.thai);
      
      if (base64Audio) {
        const bytes = base64ToBytes(base64Audio);
        // Explicitly pass 24000Hz as this is Gemini 2.5 TTS output rate.
        // The AudioContext (running at system rate) will resample this buffer correctly.
        const buffer = decodePcmAudio(bytes, ctx, 24000);
        
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
      } else {
        throw new Error("No audio data from Gemini");
      }
    } catch (error) {
      console.warn("Gemini TTS failed, falling back to browser TTS", error);
      // Fallback to browser TTS
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(currentQuestion.thai);
        utterance.lang = 'th-TH';
        utterance.rate = 0.8;
        window.speechSynthesis.speak(utterance);
      } else {
        // Fallback message if everything fails
        console.error("Audio playback not supported");
      }
    } finally {
      setAudioLoading(false);
    }
  };

  const handleAskAI = async () => {
    if (aiExplanation) {
      setShowAi(true);
      return;
    }

    setLoadingAi(true);
    setShowAi(true);
    
    // Fallback if API key is missing or fails
    const result = await explainThaiWord(
      currentQuestion.thai, 
      currentQuestion.options[currentQuestion.correctIndex]
    );

    if (result) {
      setAiExplanation(result);
    } else {
      setAiExplanation({
        example: "죄송합니다. AI 설명을 불러올 수 없습니다. (API 키 확인 필요)",
        nuance: "네트워크 연결이나 API 설정을 확인해주세요."
      });
    }
    setLoadingAi(false);
  };

  return (
    <div className="flex-1 flex flex-col p-6 w-full max-w-md mx-auto">
      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
        <div 
          className="bg-indigo-600 h-2 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${((currentIndex + 1) / QUIZ_DATA.length) * 100}%` }}
        ></div>
      </div>

      <div className="flex justify-between items-center text-sm text-slate-500 mb-8">
        <span className="font-semibold">문제 {currentIndex + 1}</span>
        <span>{QUIZ_DATA.length} 중</span>
      </div>

      {/* Question Card */}
      <div className="text-center mb-8">
        <h2 className="text-5xl font-thai font-bold text-slate-800 mb-4 tracking-wide">
          {currentQuestion.thai}
        </h2>
        
        <button 
          onClick={playAudio}
          disabled={audioLoading}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full hover:bg-indigo-100 transition-colors text-sm font-medium disabled:opacity-70 disabled:cursor-wait"
        >
          {audioLoading ? <Loader2 size={18} className="animate-spin" /> : <Volume2 size={18} />}
          {audioLoading ? '로딩 중...' : '발음 듣기'}
        </button>
      </div>

      {/* Options */}
      <div className="flex-1 space-y-3">
        {currentQuestion.options.map((option, index) => {
          let btnClass = "w-full p-4 rounded-xl border-2 text-left transition-all duration-200 flex justify-between items-center ";
          
          if (isConfirmed) {
            if (index === currentQuestion.correctIndex) {
              btnClass += "border-green-500 bg-green-50 text-green-700 font-bold";
            } else if (index === selectedOption) {
              btnClass += "border-red-500 bg-red-50 text-red-700";
            } else {
              btnClass += "border-slate-100 text-slate-400 opacity-60";
            }
          } else {
            if (selectedOption === index) {
              btnClass += "border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm";
            } else {
              btnClass += "border-slate-200 hover:border-indigo-300 hover:bg-slate-50 text-slate-700";
            }
          }

          return (
            <button
              key={index}
              onClick={() => handleOptionClick(index)}
              disabled={isConfirmed}
              className={btnClass}
            >
              <span className="text-base">{option}</span>
              {isConfirmed && index === currentQuestion.correctIndex && (
                <CheckCircle className="text-green-600 w-5 h-5" />
              )}
              {isConfirmed && index === selectedOption && index !== currentQuestion.correctIndex && (
                <XCircle className="text-red-500 w-5 h-5" />
              )}
            </button>
          );
        })}
      </div>

      {/* Action Area */}
      <div className="mt-8 min-h-[120px]">
        {!isConfirmed ? (
          <button
            onClick={handleConfirm}
            disabled={selectedOption === null}
            className={`w-full py-3.5 rounded-xl font-bold text-lg transition-all duration-200 ${
              selectedOption !== null
                ? 'bg-indigo-600 text-white shadow-lg hover:bg-indigo-700 hover:-translate-y-0.5'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            정답 확인
          </button>
        ) : (
          <div className="space-y-3 animate-fade-in-up">
            <div className={`text-center font-bold text-lg ${selectedOption === currentQuestion.correctIndex ? 'text-green-600' : 'text-red-500'}`}>
              {selectedOption === currentQuestion.correctIndex ? '정답입니다! 🎉' : '아쉽네요, 다시 기억해봐요! 💪'}
            </div>
            
            <div className="flex gap-3">
               <button
                onClick={handleAskAI}
                disabled={loadingAi && showAi}
                className="flex-1 py-3 px-4 rounded-xl font-bold text-indigo-600 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 transition-colors flex items-center justify-center gap-2"
              >
                {loadingAi ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                {showAi ? "AI 설명 다시보기" : "AI 설명 보기"}
              </button>

              <button
                onClick={handleNext}
                className="flex-1 py-3 px-4 rounded-xl font-bold text-white bg-slate-800 hover:bg-slate-900 transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                다음 문제 <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* AI Explanation Card */}
        {showAi && (
           <div className="mt-4 bg-white border border-indigo-100 rounded-xl p-4 shadow-sm animate-fade-in text-sm">
             {loadingAi ? (
                <div className="flex items-center justify-center text-slate-500 py-2">
                  <Loader2 className="w-4 h-4 animate-spin mr-2" /> Gemini가 열심히 생각중입니다...
                </div>
             ) : (
               <>
                 <h4 className="font-bold text-indigo-900 flex items-center gap-2 mb-2">
                   <Sparkles className="w-4 h-4 text-indigo-500" />
                   Gemini 쌤의 팁:
                 </h4>
                 <p className="text-slate-700 mb-2 leading-relaxed"><span className="font-semibold text-slate-900">뉘앙스:</span> {aiExplanation?.nuance}</p>
                 <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <p className="font-thai text-indigo-700 font-medium">{aiExplanation?.example.split('\n')[0]}</p>
                    <p className="text-slate-500 text-xs mt-1">{aiExplanation?.example.split('\n')[1] || aiExplanation?.example}</p>
                 </div>
               </>
             )}
           </div>
        )}
      </div>
    </div>
  );
};