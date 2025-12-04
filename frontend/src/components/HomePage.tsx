import { useNavigate } from 'react-router-dom';

export default function HomePage() {
  const navigate = useNavigate();

  const handleStartGame = () => {
    const roomId = Date.now();
    navigate(`/chat/${roomId}`);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4">
      <h1 className="text-5xl font-bold text-gray-800 mb-16">
        AI 脑筋急转弯
      </h1>
      <button
        onClick={handleStartGame}
        className="px-32 py-6 text-2xl font-medium text-gray-700 bg-white border-4 border-gray-800 rounded-full hover:bg-gray-50 transition-colors"
      >
        开始游戏
      </button>
    </div>
  );
}
