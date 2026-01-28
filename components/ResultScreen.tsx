import React from 'react';
import { RotateCcw, Award, CheckCircle, XCircle } from 'lucide-react';
import { QUIZ_DATA } from '../constants';

interface ResultScreenProps {
  score: number;
  total: number;
  incorrectIndices: number[];
  onRestart: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({ score, total, incorrectIndices, onRestart }) => {
  const percentage = Math.round((score / total) * 100);
  
  let message = "";
  let emoji = "";
  
  if (percentage === 100) {
    message = "완벽해요! 태국어 마스터!";
    emoji = "🏆";
  } else if (percentage >= 80) {
    message = "정말 잘했어요! 훌륭합니다.";
    emoji = "👏";
  } else if (percentage >= 50) {
    message = "잘했어요! 조금만 더 노력해봐요.";
    emoji = "💪";
  } else {
    message = "괜찮아요, 다시 도전해보세요!";
    emoji = "🌱";
  }

  return (
    <div className="flex-1 flex flex-col p-6 w-full overflow-y-auto">
      <div className="text-center mb-8 animate-fade-in">
        <div className="text-6xl mb-4">{emoji}</div>
        <h2 className="text-3xl font-bold text-slate-800 mb-2">퀴즈 종료!</h2>
        <p className="text-slate-500">{message}</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-6 flex flex-col items-center">
        <span className="text-sm text-slate-400 font-bold uppercase tracking-wider mb-1">Total Score</span>
        <div className="text-5xl font-black text-indigo-600 mb-2">
          {score} <span className="text-2xl text-slate-300">/ {total}</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-3 mt-2">
          <div 
            className={`h-3 rounded-full transition-all duration-1000 ${percentage >= 80 ? 'bg-green-500' : percentage >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
      </div>

      {/* Review Section */}
      <div className="flex-1 mb-8">
        <h3 className="font-bold text-slate-700 mb-4 flex items-center">
          <span className="w-1 h-6 bg-red-400 rounded-full mr-2"></span>
          오답 노트 ({incorrectIndices.length})
        </h3>
        
        {incorrectIndices.length === 0 ? (
           <div className="text-center p-8 bg-green-50 rounded-xl border border-green-100 text-green-700">
             틀린 문제가 없습니다! 완벽합니다. 🎉
           </div>
        ) : (
          <div className="space-y-3">
            {incorrectIndices.map(idx => {
              const question = QUIZ_DATA[idx];
              return (
                <div key={idx} className="bg-white p-4 rounded-xl border border-red-100 shadow-sm flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-red-50 text-red-500 flex items-center justify-center shrink-0 mt-1 font-bold">
                    {idx + 1}
                  </div>
                  <div>
                    <div className="flex items-baseline gap-2 mb-1">
                      <h4 className="font-thai text-xl font-bold text-slate-800">{question.thai}</h4>
                      <span className="text-xs text-slate-400">{question.pronunciation}</span>
                    </div>
                    <p className="text-indigo-600 font-medium text-sm">
                      정답: {question.options[question.correctIndex]}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <button
        onClick={onRestart}
        className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold text-lg hover:bg-slate-800 transition-colors shadow-lg flex items-center justify-center gap-2"
      >
        <RotateCcw className="w-5 h-5" />
        다시 도전하기
      </button>
    </div>
  );
};