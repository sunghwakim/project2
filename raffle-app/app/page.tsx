"use client";

import { useState, useEffect } from "react";
import confetti from "canvas-confetti";

export default function Home() {
  const [participants, setParticipants] = useState<any[]>([]);
  const [prizes, setPrizes] = useState<string[]>([]);
  const [winners, setWinners] = useState<any[]>([]);
  
  const [currentPrizeIndex, setCurrentPrizeIndex] = useState(0);
  const [currentWinner, setCurrentWinner] = useState<any>(null);
  const [isClient, setIsClient] = useState(false); // 화면 깜빡임 방지용

  // 로딩 시 데이터 불러오기
  useEffect(() => {
    setIsClient(true);
    const savedParticipants = localStorage.getItem("participants");
    const savedPrizes = localStorage.getItem("prizes");
    const savedWinners = localStorage.getItem("winners");

    if (savedParticipants) setParticipants(JSON.parse(savedParticipants));
    if (savedPrizes) setPrizes(JSON.parse(savedPrizes));
    if (savedWinners) setWinners(JSON.parse(savedWinners));
  }, []);

  // 추첨 함수
  const drawOne = () => {
    const winnerIds = new Set(winners.map((w) => w.id));
    const candidates = participants.filter((p) => !winnerIds.has(p.id));

    if (candidates.length === 0) {
      alert("더 이상 추첨할 사람이 없습니다!");
      return;
    }

    const randomIndex = Math.floor(Math.random() * candidates.length);
    const winner = candidates[randomIndex];

    setCurrentWinner(winner);
    const newWinnerList = [...winners, { ...winner, prize: prizes[currentPrizeIndex] }];
    setWinners(newWinnerList);
    localStorage.setItem("winners", JSON.stringify(newWinnerList));

    confetti({ particleCount: 200, spread: 100, origin: { y: 0.6 } });
  };

  const nextPrize = () => {
    setCurrentWinner(null);
    setCurrentPrizeIndex((prev) => prev + 1);
  };

  // 0. 로딩 중일 때 (빈 화면)
  if (!isClient) return <div className="min-h-screen bg-gray-900"></div>;

  // 1. [대기 화면] 설정된 데이터가 없을 때 -> "마케팅피플 경품추첨"
  if (participants.length === 0 || prizes.length === 0) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-8 relative overflow-hidden">
        {/* 배경 효과 */}
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gray-800 via-gray-900 to-black opacity-80"></div>
        
        <div className="relative z-10 text-center animate-fade-in-up">
          <p className="text-yellow-400 font-bold text-xl mb-4 tracking-widest uppercase">Coming Soon</p>
          <h1 className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 mb-8 drop-shadow-2xl">
            마케팅피플<br />경품추첨
          </h1>
          <p className="text-gray-400 text-lg animate-pulse">잠시 후 행사가 시작됩니다...</p>
        </div>
      </div>
    );
  }

  // 2. [종료 화면] 모든 상품 추첨 끝났을 때
  if (currentPrizeIndex >= prizes.length) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-8 text-center">
        <h1 className="text-5xl font-bold text-yellow-400 mb-8">🎉 모든 추첨이 끝났습니다! 🎉</h1>
        <div className="bg-gray-800 p-8 rounded-xl border border-gray-700 w-full max-w-2xl shadow-2xl">
          <h2 className="text-2xl font-bold mb-6">🏆 명예의 전당</h2>
          <div className="space-y-4 max-h-96 overflow-y-auto custom-scrollbar">
            {winners.map((w, i) => (
              <div key={i} className="flex justify-between items-center bg-gray-700 p-4 rounded-lg hover:bg-gray-600 transition">
                <span className="text-yellow-400 font-bold text-lg">{w.prize}</span>
                <div className="text-right">
                  <span className="text-sm text-gray-400 mr-2">{w.id}번</span>
                  <span className="text-2xl font-bold">{w.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 3. [게임 화면] 정상 진행 중
  return (
    <main className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4 font-sans relative overflow-hidden">
      {/* 배경 장식 */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 pointer-events-none">
        <div className="absolute top-10 left-10 w-32 h-32 bg-blue-500 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-40 h-40 bg-purple-500 rounded-full blur-3xl animate-pulse delay-75"></div>
      </div>

      <div className="mb-12 text-center z-10">
        <p className="text-gray-400 text-xl font-bold mb-2">🎁 이번 추첨 상품 ({currentPrizeIndex + 1}/{prizes.length})</p>
        <h1 className="text-6xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-600 drop-shadow-lg transition-all duration-500 transform hover:scale-105 cursor-default">
          {prizes[currentPrizeIndex]}
        </h1>
      </div>

      <div className="w-full max-w-xl min-h-[300px] flex items-center justify-center z-10">
        {!currentWinner ? (
          <button
            onClick={drawOne}
            className="group relative inline-flex items-center justify-center px-10 py-6 text-3xl font-bold text-white transition-all duration-200 bg-red-600 font-pj rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-600 hover:bg-red-700 transform hover:scale-105 shadow-[0_0_40px_rgba(220,38,38,0.5)]"
          >
            추첨 시작! 🎰
          </button>
        ) : (
          <div className="text-center w-full animate-zoom-in">
            <div className="bg-white text-black p-10 rounded-2xl shadow-2xl border-4 border-yellow-400 transform rotate-1 mb-8">
              <p className="text-gray-500 font-bold text-xl mb-2">No. {currentWinner.id}</p>
              <p className="text-6xl md:text-7xl font-black text-blue-900 mb-2">{currentWinner.name}</p>
              <p className="text-purple-600 font-bold text-2xl">축하합니다! 🎉</p>
            </div>
            
            <button
              onClick={nextPrize}
              className="px-8 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-full font-bold text-lg transition flex items-center justify-center mx-auto gap-2 border border-gray-600"
            >
              다음 상품으로 넘어가기 ➡️
            </button>
          </div>
        )}
      </div>
    </main>
  );
}