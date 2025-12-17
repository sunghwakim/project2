"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";

export default function AdminPage() {
  const router = useRouter();
  const [participants, setParticipants] = useState<any[]>([]);
  const [prizes, setPrizes] = useState("");

  // 저장된 데이터 불러오기
  useEffect(() => {
    const savedPrizes = localStorage.getItem("prizes");
    const savedParticipants = localStorage.getItem("participants");
    if (savedPrizes) setPrizes(JSON.parse(savedPrizes).join("\n"));
    if (savedParticipants) setParticipants(JSON.parse(savedParticipants));
  }, []);

  // 1. 엑셀 파일 읽기
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const arrayBuffer = evt.target?.result;
      const workbook = XLSX.read(arrayBuffer, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];

      const parsedData = [];
      for (let i = 1; i < jsonData.length; i++) {
        const row = jsonData[i];
        if (row[0] !== undefined) {
          parsedData.push({ 
            id: row[0], 
            name: row[1] ? String(row[1]) : "이름 미확인" 
          });
        }
      }
      setParticipants(parsedData);
      alert(`${parsedData.length}명의 명단을 불러왔습니다.`);
    };
    reader.readAsArrayBuffer(file);
  };

  // 2. 설정 저장하기
  const saveSettings = () => {
    const prizeList = prizes.split("\n").filter((p) => p.trim() !== "");
    
    if (participants.length === 0) {
      alert("엑셀 명단을 먼저 업로드해주세요!");
      return;
    }
    if (prizeList.length === 0) {
      alert("상품을 최소 1개 이상 입력해주세요!");
      return;
    }

    localStorage.setItem("participants", JSON.stringify(participants));
    localStorage.setItem("prizes", JSON.stringify(prizeList));
    localStorage.setItem("winners", JSON.stringify([])); // 당첨 기록 초기화

    alert("설정이 저장되었습니다! 메인 화면으로 이동합니다.");
    router.push("/");
  };

  // 3. 🚨 초기화(리셋) 함수
  const resetSettings = () => {
    if (confirm("🚨 경고: 모든 명단과 상품 설정이 삭제됩니다!\n정말 초기화하시겠습니까?")) {
      localStorage.removeItem("participants");
      localStorage.removeItem("prizes");
      localStorage.removeItem("winners");
      
      setParticipants([]);
      setPrizes("");
      
      alert("모든 설정이 초기화되었습니다.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8 flex flex-col items-center">
      <div className="w-full max-w-2xl flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-yellow-400">⚙️ 관리자 설정 페이지</h1>
        
        {/* 리셋 버튼 (우측 상단) */}
        <button 
          onClick={resetSettings}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-bold text-sm border border-red-500 transition"
        >
          🗑️ 설정 모두 지우기
        </button>
      </div>

      <div className="w-full max-w-2xl space-y-8">
        
        {/* 1. 엑셀 업로드 */}
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
          <label className="block text-xl font-bold mb-4">1. 명단 엑셀 업로드</label>
          <input type="file" accept=".xlsx, .xls" onChange={handleFileUpload} className="block w-full text-gray-400 mb-2" />
          <p className="text-green-400">현재 대기 인원: {participants.length}명</p>
        </div>

        {/* 2. 상품 입력 */}
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
          <label className="block text-xl font-bold mb-4">2. 상품 목록 입력 (줄바꿈으로 구분)</label>
          <textarea
            value={prizes}
            onChange={(e) => setPrizes(e.target.value)}
            placeholder="예시:&#13;&#10;1등 아이패드&#13;&#10;2등 에어팟&#13;&#10;3등 스타벅스 쿠폰"
            className="w-full h-40 p-4 bg-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* 3. 저장 버튼 */}
        <button
          onClick={saveSettings}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl text-xl shadow-lg transition"
        >
          설정 저장하고 추첨하러 가기 🚀
        </button>

      </div>
    </div>
  );
}