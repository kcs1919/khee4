import React, { useState } from 'react';
import { Play, RotateCcw, Award } from 'lucide-react';
import { QuizScreen } from './components/QuizScreen';
import { ResultScreen } from './components/ResultScreen';
import { QUIZ_DATA } from './constants';
import { GameState } from './types';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('start');
  const [score, setScore] = useState(0);
  const [incorrectIndices, setIncorrectIndices] = useState<number[]>([]);

  const startGame = () => {
    setScore(0);
    setIncorrectIndices([]);
    setGameState('playing');
  };

  const finishGame = (finalScore: number, wrongAnswers: number[]) => {
    setScore(finalScore);
    setIncorrectIndices(wrongAnswers);
    setGameState('result');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-indigo-50 to-purple-50">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 min-h-[600px] flex flex-col">
        {/* Header */}
        <header className="bg-indigo-600 p-4 text-white text-center shadow-md z-10">
          <h1 className="text-xl font-bold flex items-center justify-center gap-2">
            <span className="text-2xl">🇹🇭</span> 태국어 'Khee' 완전 정복
          </h1>
        </header>

        {/* Content Area */}
        <main className="flex-1 flex flex-col relative">
          {gameState === 'start' && (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-8 animate-fade-in">
              <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center text-4xl mb-4">
                🐘
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">준비 되셨나요?</h2>
                <p className="text-slate-600 leading-relaxed">
                  태국어 접두사 <span className="font-thai font-semibold text-indigo-600">'ขี้-' (키-)</span>로 시작하는
                  <br />
                  재미있는 성격/특징 단어 17개를 맞춰보세요!
                </p>
              </div>
              
              <div className="bg-orange-50 border border-orange-100 p-4 rounded-lg text-sm text-orange-800 w-full">
                💡 팁: 'ขี้'는 원래 '배설물'이라는 뜻이지만, 
                성격을 나타내는 말 앞에 붙으면 '...쟁이'나 '...꾼' 같은 뜻이 됩니다.
              </div>

              <button
                onClick={startGame}
                className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all duration-200 bg-indigo-600 rounded-full hover:bg-indigo-700 hover:shadow-lg hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600"
              >
                <Play className="w-5 h-5 mr-2 fill-current" />
                퀴즈 시작하기
              </button>
            </div>
          )}

          {gameState === 'playing' && (
            <QuizScreen onFinish={finishGame} />
          )}

          {gameState === 'result' && (
            <ResultScreen 
              score={score} 
              total={QUIZ_DATA.length} 
              incorrectIndices={incorrectIndices}
              onRestart={startGame} 
            />
          )}
        </main>
        
        {/* Footer */}
        <footer className="p-4 text-center text-xs text-slate-400 border-t border-slate-100">
          Powered by React & Gemini AI
        </footer>
      </div>
    </div>
  );
}